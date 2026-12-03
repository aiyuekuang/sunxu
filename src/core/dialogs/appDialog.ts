import { Alert } from 'react-native';

export interface AppDialogAction {
  label: string;
  role?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

export interface AppDialogOptions {
  title: string;
  message?: string;
  actions?: readonly AppDialogAction[];
  /** Disable backdrop, system back and the header close button. */
  dismissible?: boolean;
}

interface ActiveDialog {
  options: AppDialogOptions;
  layer: symbol;
  closing: boolean;
  action?: AppDialogAction;
}

const acknowledgement: readonly AppDialogAction[] = [{ label: '我知道了' }];
const layers = new Map<symbol, boolean>();
const listeners = new Set<() => void>();
const pending: AppDialogOptions[] = [];
let active: ActiveDialog | null = null;
let scheduled = false;

export function dialogActions(options: AppDialogOptions) {
  return options.actions?.length ? options.actions : acknowledgement;
}

function publish() {
  for (const listener of listeners) listener();
}

function scheduleNext() {
  if (scheduled || active || !pending.length || !layers.size) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const registered = Array.from(layers.entries()).reverse();
    const layer = (registered.find(([, root]) => !root) ?? registered[0])?.[0];
    if (!layer || active || !pending.length) return;
    const options = pending.shift()!;
    active = { options, layer, closing: false };
    publish();
  });
}

export function registerDialogLayer(layer: symbol, root: boolean) {
  layers.set(layer, root);
  scheduleNext();
  return () => {
    layers.delete(layer);
    if (active?.layer === layer) {
      if (!active.closing) pending.unshift(active.options);
      active = null;
      publish();
    }
    scheduleNext();
  };
}

export function subscribeToAppDialogs(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getActiveAppDialog() {
  return active;
}

export function requestAppDialogClose(layer: symbol, action?: AppDialogAction) {
  if (active?.layer !== layer || active.closing) return;
  if (!action && active.options.dismissible === false) return;
  active = { ...active, closing: true, action };
  publish();
}

export function finishAppDialogClose(layer: symbol) {
  if (active?.layer !== layer || !active.closing) return undefined;
  const callback = active.action?.onPress;
  active = null;
  publish();
  scheduleNext();
  return callback;
}

/** Discard app prompts and their queued callbacks when the host identity changes. */
export function clearAppDialogs() {
  pending.length = 0;
  if (!active) return;
  active = { ...active, closing: true, action: undefined };
  publish();
}

export function tryShowAppDialog(options: AppDialogOptions) {
  if (!layers.size) return false;
  pending.push(options);
  scheduleNext();
  return true;
}

/** Open an app prompt. Mount DialogHost around the app tree to use Sunxu presentation. */
export function showAppDialog(options: AppDialogOptions) {
  if (tryShowAppDialog(options)) return;
  Alert.alert(
    options.title,
    options.message,
    dialogActions(options).map(({ label, role, onPress }) => ({
      text: label,
      style: role,
      onPress,
    })),
    { cancelable: options.dismissible !== false },
  );
}
