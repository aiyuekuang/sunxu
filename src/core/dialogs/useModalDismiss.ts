import { useEffect, useLayoutEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** Run after the native Modal is dismissed. Android has no native onDismiss event. */
export function useModalDismiss(visible: boolean, onDismiss?: () => void) {
  const wasVisible = useRef(visible);
  const latestOnDismiss = useRef(onDismiss);

  useLayoutEffect(() => {
    latestOnDismiss.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const justClosed = wasVisible.current && !visible;
    wasVisible.current = visible;
    if (Platform.OS === 'ios' || !justClosed) return;
    const frame = requestAnimationFrame(() => latestOnDismiss.current?.());
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  return Platform.OS === 'ios' ? onDismiss : undefined;
}
