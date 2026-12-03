import { useLayoutEffect, useState, type ReactNode } from 'react';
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

function DialogPresentation({ dialog }: DialogPresentationProps) {
  const { id, options, closing, discarded } = dialog;
  const { colors } = useTheme();
  const actions = dialogActions(options);
  const [shouldPresent] = useState(!closing);
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    if (!shouldPresent) finishAppDialogClose(id);
  }, [id, shouldPresent]);

  if (!shouldPresent) return null;

  const handleActionError = (error: unknown) => {
    toast.error(error instanceof Error ? error.message : '操作失败');
  };

  return (
    <DialogPresentationContext.Provider value={null}>
      <CenteredModal
        // Finish a native presentation before dismissing it to retain its onDismiss event.
        visible={!closing || !shown}
        onShow={() => setShown(true)}
        onClose={() => requestAppDialogClose(id)}
        onDismiss={() => finishAppDialogClose(id)}
        title={discarded ? '' : options.title}
        closeDisabled={closing || options.dismissible === false}
        showCloseButton={!discarded && options.dismissible !== false}
        footer={discarded ? null : (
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
                onPress={() => requestAppDialogClose(id, action, handleActionError)}
                disabled={closing}
              >
                {action.label}
              </ActionButton>
            ))}
          </View>
        )}
      >
        {!discarded && options.message ? (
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
      <DialogLayer />
    </DialogPresentationContext.Provider>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
  stack: { gap: Spacing.sm },
  equal: { flexGrow: 1, flexBasis: Spacing['4xl'] * 2 },
});
