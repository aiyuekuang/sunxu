import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { ActionButton } from './ActionButton';
import { AppText as Text } from './AppText';
import { FontSize, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  /** 紧凑模式，用于内嵌在卡片/表单中的子列表 */
  compact?: boolean;
  /** A text-only result inside an existing section. Overrides compact when provided. */
  variant?: 'default' | 'compact' | 'inline';
  tone?: 'neutral' | 'error';
  /** 操作按钮（如"重试"） */
  action?: {
    label: string;
    onPress: () => void;
    accessibilityLabel?: string;
    disabled?: boolean;
    loading?: boolean;
    testID?: string;
  };
}

export function EmptyState({
  icon,
  title,
  description,
  compact,
  variant = compact ? 'compact' : 'default',
  tone = 'neutral',
  action,
}: EmptyStateProps) {
  const { colors } = useTheme();

  const inline = variant === 'inline';
  const compactLayout = variant === 'compact';
  const isError = tone === 'error';
  const glyph = icon ?? (isError ? 'alert-circle-outline' : 'folder-open-outline');

  return (
    <View style={inline ? styles.inlineContainer : compactLayout ? styles.compactContainer : styles.container}>
      {inline ? null : (
        <Ionicons
          name={glyph}
          size={compactLayout ? 28 : 36}
          color={isError ? colors.error : colors.textTertiary}
          accessible={false}
        />
      )}
      <Text
        style={[
          inline ? styles.inlineTitle : compactLayout ? styles.compactTitle : styles.title,
          { color: isError ? colors.error : colors.textMuted },
        ]}
        accessibilityRole={isError ? 'alert' : undefined}
        accessibilityLiveRegion="polite"
      >
        {title}
      </Text>
      {description ? (
        <Text style={[
          inline ? styles.inlineDescription : compactLayout ? styles.compactDesc : styles.desc,
          { color: compactLayout ? colors.textTertiary : colors.textMuted },
        ]}>
          {description}
        </Text>
      ) : null}
      {action && (
        <ActionButton
          variant={inline ? 'text' : 'primary'}
          size={variant === 'default' ? 'md' : 'sm'}
          style={inline ? styles.inlineAction : styles.action}
          onPress={action.onPress}
          accessibilityLabel={action.accessibilityLabel}
          disabled={action.disabled}
          loading={action.loading}
          testID={action.testID}
        >
          {action.label}
        </ActionButton>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: Spacing['2xl'],
    gap: 4,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 4,
  },
  desc: {
    fontSize: FontSize.xs,
    textAlign: 'center',
    lineHeight: 18,
  },
  action: { marginTop: Spacing.sm },
  compactContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    gap: 2,
  },
  compactTitle: {
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginTop: 2,
  },
  compactDesc: {
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  inlineContainer: { gap: Spacing.xs, paddingVertical: Spacing.xs },
  inlineTitle: { fontSize: FontSize.sm },
  inlineDescription: { fontSize: FontSize.xs },
  inlineAction: { alignSelf: 'flex-start' },
});
