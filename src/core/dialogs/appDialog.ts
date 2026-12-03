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
  id: number;
  options: AppDialogOptions;
  layer: symbol;
  closing: boolean;
  discarded?: boolean;
  action?: AppDialogAction;
  onActionError?: (error: unknown) => void;
}

type DialogLayerPhase = 'root' | 'presenting' | 'presented' | 'dismissing';

const acknowledgement: readonly AppDialogAction[] = [{ label: '我知道了' }];
const layers = new Map<symbol, DialogLayerPhase>();
const listeners = new Set<() => void>();
const pending: AppDialogOptions[] = [];
let active: ActiveDialog | null = null;
let scheduled = false;
let nextDialogId = 0;
let generation = 0;

export function dialogActions(options: AppDialogOptions) {
  return options.actions?.length ? options.actions : acknowledgement;
}

function publish() {
  for (const listener of listeners) listener();
}

function getPresentingLayer() {
  let root: symbol | undefined;
  for (const [layer, phase] of Array.from(layers).reverse()) {
    if (phase !== 'root') {
      // UIKit cannot present from a view controller that is still entering or leaving.
      return phase === 'presented' ? layer : undefined;
    }
    root ??= layer;
  }
  return root;
}

function scheduleNext() {
  if (scheduled || active || !pending.length || !getPresentingLayer()) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const layer = getPresentingLayer();
    if (!layer || active || !pending.length) return;
    const options = pending.shift()!;
    active = { id: ++nextDialogId, options, layer, closing: false };
    publish();
  });
}

export function registerRootDialogLayer(layer: symbol) {
  layers.set(layer, 'root');
  scheduleNext();
  return () => removeDialogLayer(layer);
}

export function updateNativeDialogLayer(layer: symbol, phase: Exclude<DialogLayerPhase, 'root'>) {
  const previousPhase = layers.get(layer);
  if (phase === 'presenting') {
    layers.delete(layer);
  } else if (!previousPhase || (phase === 'presented' && previousPhase !== 'presenting')) {
    return;
  }
  layers.set(layer, phase);
  scheduleNext();
}

export function finishNativeDialogLayerDismiss(layer: symbol) {
  if (layers.get(layer) === 'dismissing') removeDialogLayer(layer);
}

export function removeDialogLayer(layer: symbol) {
  if (!layers.delete(layer)) return;
  if (active?.layer === layer) {
    if (active.closing) {
      finishAppDialogClose(active.id);
    } else {
      pending.unshift(active.options);
      active = null;
      publish();
    }
  }
  scheduleNext();
}

export function subscribeToAppDialogs(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getActiveAppDialog() {
  return active;
}

export function requestAppDialogClose(
  id: number,
  action?: AppDialogAction,
  onActionError?: (error: unknown) => void,
) {
  if (active?.id !== id || active.closing) return;
  if (!action && active.options.dismissible === false) return;
  active = { ...active, closing: true, action, onActionError };
  publish();
}

export function finishAppDialogClose(id: number) {
  if (active?.id !== id || !active.closing) return;
  const { action, onActionError } = active;
  const onPress = action?.onPress;
  active = null;
  if (onPress) {
    const actionGeneration = generation;
    requestAnimationFrame(async () => {
      if (actionGeneration !== generation) return;
      try {
        await onPress();
      } catch (error) {
        if (actionGeneration === generation) onActionError?.(error);
      }
    });
  }
  publish();
  scheduleNext();
}

/** Discard app prompts and their queued callbacks when the host identity changes. */
export function clearAppDialogs() {
  generation += 1;
  pending.length = 0;
  if (!active) return;
  active = { ...active, closing: true, discarded: true, action: undefined, onActionError: undefined };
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
