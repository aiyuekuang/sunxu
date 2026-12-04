import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText as Text } from './AppText';
import {
  ControlSize,
  FontSize,
  MIN_TOUCH_TARGET,
  MIN_TOUCH_TARGET_ANDROID,
  Spacing,
} from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const MIN_FILTER_TOUCH_TARGET =
  Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;
const FILTER_CONTROL_HIT_SLOP = Math.ceil(
  Math.max(0, MIN_FILTER_TOUCH_TARGET - ControlSize.control) / 2,
);

export interface FilterQuickControlProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  badgeCount?: number;
  onPress: () => void;
  accessibilityLabel?: string;
}

/** 快捷筛选行的统一无底色控件，统一视觉高度并通过 hitSlop 保留触控尺寸。 */
export function FilterQuickControl({
  label,
  active = false,
  disabled = false,
  expanded,
  badgeCount = 0,
  onPress,
  accessibilityLabel,
}: FilterQuickControlProps) {
  const { colors } = useTheme();
  const labelColor = disabled ? colors.textTertiary : active ? colors.primary : colors.text;

  return (
    <TouchableOpacity
      style={styles.control}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      hitSlop={{
        top: FILTER_CONTROL_HIT_SLOP,
        right: 0,
        bottom: FILTER_CONTROL_HIT_SLOP,
        left: 0,
      }}
      accessibilityRole="button"
      accessibilityState={{ disabled, expanded, selected: active }}
      accessibilityLabel={accessibilityLabel ?? label}
      aria-expanded={expanded}
    >
      <Text
        style={[
          styles.label,
          {
            color: labelColor,
            fontWeight: active ? '600' : '500',
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
      <View style={styles.trailing}>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={disabled ? colors.textTertiary : active ? colors.primary : colors.textSecondary}
        />
        {badgeCount > 0 ? (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.textOnPrimary }]}>{badgeCount}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minWidth: MIN_FILTER_TOUCH_TARGET,
    minHeight: ControlSize.control,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  label: {
    fontSize: FontSize.xs,
    flexShrink: 1,
  },
  trailing: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -7,
    right: -9,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
});
