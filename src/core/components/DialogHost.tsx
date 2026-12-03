import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  dialogActions,
  finishAppDialogClose,
  requestAppDialogClose,
} from '../dialogs/appDialog';
import { DialogLayer, DialogPresentationContext, type DialogPresentationProps } from '../dialogs/DialogLayer';
import { Spacing, Typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toast } from '../toast';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';
import { CenteredModal } from './CenteredModal';

function DialogPresentation({ layer, dialog }: DialogPresentationProps) {
  const { options, closing } = dialog;
  const { colors } = useTheme();
  const actions = dialogActions(options);
  const wasVisible = useRef(false);

  useEffect(() => {
    if (!closing) {
      wasVisible.current = true;
    } else if (!wasVisible.current) {
      // The request was cleared before a native modal was presented.
      finishAppDialogClose(layer);
    }
  }, [closing, layer]);

  const handleDismiss = () => {
    requestAnimationFrame(async () => {
      try {
        await finishAppDialogClose(layer)?.();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '操作失败');
      }
    });
  };

  return (
    <DialogPresentationContext.Provider value={null}>
      <CenteredModal
        visible={!closing}
        onClose={() => requestAppDialogClose(layer)}
        onDismiss={handleDismiss}
        title={options.title}
        closeDisabled={options.dismissible === false}
        showCloseButton={options.dismissible !== false}
        footer={(
          <View style={actions.length === 2 ? styles.row : styles.stack}>
            {actions.map((action) => (
              <ActionButton
                key={action.label}
                style={actions.length === 2 ? styles.equal : undefined}
                variant={
                  action.role === 'destructive'
                    ? 'danger'
                    : action.role === 'cancel' ? 'secondary' : 'primary'
                }
                onPress={() => requestAppDialogClose(layer, action)}
                disabled={closing}
              >
                {action.label}
              </ActionButton>
            ))}
          </View>
        )}
      >
        {options.message ? (
          <AppText style={[Typography.body, { color: colors.text }]}>
            {options.message}
          </AppText>
        ) : null}
      </CenteredModal>
    </DialogPresentationContext.Provider>
  );
}

/** @sunxu-component shared */
export function DialogHost({ children }: { children?: ReactNode }) {
  return (
    <DialogPresentationContext.Provider value={DialogPresentation}>
      {children}
      <DialogLayer root />
    </DialogPresentationContext.Provider>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  stack: { gap: Spacing.sm },
  equal: { flexGrow: 1, flexBasis: Spacing['4xl'] * 2 },
});
