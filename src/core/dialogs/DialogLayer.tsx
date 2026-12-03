import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import type { ComponentType } from 'react';
import { getActiveAppDialog, registerDialogLayer, subscribeToAppDialogs } from './appDialog';

export interface DialogPresentationProps {
  layer: symbol;
  dialog: NonNullable<ReturnType<typeof getActiveAppDialog>>;
}

export const DialogPresentationContext = createContext<ComponentType<DialogPresentationProps> | null>(null);

/** The native modal layer supplies the current presenting view controller on iOS. */
export function DialogLayer({ root = false }: { root?: boolean }) {
  const Presentation = useContext(DialogPresentationContext);
  const [layer] = useState(() => Symbol('Sunxu dialog layer'));
  const dialog = useSyncExternalStore(subscribeToAppDialogs, getActiveAppDialog, getActiveAppDialog);

  useLayoutEffect(() => {
    if (Presentation) return registerDialogLayer(layer, root);
  }, [layer, Presentation, root]);

  return Presentation && dialog?.layer === layer
    ? <Presentation layer={layer} dialog={dialog} />
    : null;
}
