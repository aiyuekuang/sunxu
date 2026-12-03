import { createContext, useCallback, useContext, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import type { ComponentType } from 'react';
import {
  finishNativeDialogLayerDismiss,
  getActiveAppDialog,
  registerRootDialogLayer,
  removeDialogLayer,
  subscribeToAppDialogs,
  updateNativeDialogLayer,
} from './appDialog';

export interface DialogPresentationProps {
  dialog: NonNullable<ReturnType<typeof getActiveAppDialog>>;
}

export const DialogPresentationContext = createContext<ComponentType<DialogPresentationProps> | null>(null);

/** The wrapper stays mounted through the native modal's dismissal event. */
export function useNativeDialogLayer(visible: boolean) {
  const hosted = useContext(DialogPresentationContext) !== null;
  const [layer] = useState(() => Symbol('Sunxu native dialog layer'));

  useLayoutEffect(() => {
    if (hosted) return () => removeDialogLayer(layer);
  }, [hosted, layer]);

  useLayoutEffect(() => {
    if (hosted) updateNativeDialogLayer(layer, visible ? 'presenting' : 'dismissing');
  }, [hosted, layer, visible]);

  const onLayerShow = useCallback(() => updateNativeDialogLayer(layer, 'presented'), [layer]);
  const onLayerDismiss = useCallback(() => finishNativeDialogLayerDismiss(layer), [layer]);
  return { layer, onLayerShow, onLayerDismiss };
}

export function DialogLayer({ layer: nativeLayer }: { layer?: symbol }) {
  const Presentation = useContext(DialogPresentationContext);
  const [rootLayer] = useState(() => Symbol('Sunxu root dialog layer'));
  const layer = nativeLayer ?? rootLayer;
  const dialog = useSyncExternalStore(subscribeToAppDialogs, getActiveAppDialog, getActiveAppDialog);

  useLayoutEffect(() => {
    if (Presentation && nativeLayer === undefined) return registerRootDialogLayer(rootLayer);
  }, [nativeLayer, Presentation, rootLayer]);

  return Presentation && dialog?.layer === layer
    ? <Presentation key={dialog.id} dialog={dialog} />
    : null;
}
