import { IconSize } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { Icon, type IconName } from './Icon';

const glyphs = {
  radio: { selected: 'radiobox-marked', unselected: 'radiobox-blank' },
  checkbox: { selected: 'checkbox-marked', unselected: 'checkbox-blank-outline' },
} satisfies Record<string, { selected: IconName; unselected: IconName }>;

export interface SelectionIndicatorProps {
  kind: keyof typeof glyphs;
  selected: boolean;
  disabled?: boolean;
  size?: number;
}

/** Decorative indicator. The parent owns interaction and accessible selection state. */
export function SelectionIndicator({
  kind,
  selected,
  disabled,
  size = IconSize.md,
}: SelectionIndicatorProps) {
  const { colors } = useTheme();
  return (
    <Icon
      name={glyphs[kind][selected ? 'selected' : 'unselected']}
      size={size}
      color={disabled ? colors.textMuted : selected ? colors.primary : colors.textTertiary}
    />
  );
}
