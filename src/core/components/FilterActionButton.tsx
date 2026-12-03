import { Ionicons } from '@expo/vector-icons';
import {
  Platform,
  type StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  type ViewStyle,
} from 'react-native';
import { AppText as Text } from './AppText';
import {
  ControlSize,
  FontSize,
  MIN_TOUCH_TARGET,
  MIN_TOUCH_TARGET_ANDROID,
  Radius,
  Spacing,
} from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const MIN_FILTER_TOUCH_TARGET =
  Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;
const FILTER_CONTROL_HIT_SLOP = Math.ceil(
  Math.max(0, MIN_FILTER_TOUCH_TARGET - ControlSize.control) / 2,
);

export interface FilterActionButtonProps {
  label?: string;
  count?: number;
  /** Emphasize a host-specific active filter state without implying an open panel. */
  active?: boolean;
  expanded?: boolean;
  /** 仅显示筛选图标；保留可访问名称和筛选数量提示。 */
  iconOnly?: boolean;
  /** 密集筛选条的呈现变体；透明触控区仍满足平台最小尺寸。 */
  size?: 'default' | 'compact';
  /** 视觉层级；plain 用于密集工具栏中的无背景入口，默认保留 surface 样式。 */
  appearance?: 'surface' | 'plain';
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** 统一的高级筛选入口，供 FilterBar 和业务筛选条共用。 */
export function FilterActionButton({
  label = '筛选',
  count = 0,
  active = false,
  expanded,
  iconOnly = false,
  size = 'default',
  appearance = 'surface',
  onPress,
  accessibilityLabel,
  style,
}: FilterActionButtonProps) {
  const { colors } = useTheme();
  const isActive = active || count > 0;
  const emphasized = iconOnly && (isActive || expanded);
  const isPlain = appearance === 'plain';
  const iconColor = isActive || expanded ? colors.primary : colors.textSecondary;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        iconOnly && styles.iconOnlyButton,
        iconOnly && size === 'compact' && styles.compactIconOnlyButton,
        {
          backgroundColor: isPlain
            ? 'transparent'
            : emphasized
              ? colors.primarySurface
              : colors.surfaceSecondary,
          borderColor: isPlain ? 'transparent' : emphasized ? colors.primary : colors.border,
        },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      hitSlop={
        iconOnly
          ? undefined
          : {
              top: FILTER_CONTROL_HIT_SLOP,
              right: 0,
              bottom: FILTER_CONTROL_HIT_SLOP,
              left: 0,
            }
      }
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ expanded, selected: isActive }}
      aria-expanded={expanded}
    >
      {!iconOnly ? (
        <Text
          style={[
            styles.label,
            {
              color: isActive ? colors.primary : colors.text,
              fontWeight: isActive ? '600' : '500',
            },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      ) : null}
      <View style={[styles.iconWrap, iconOnly && styles.iconOnlyIconWrap]}>
        <Ionicons
          name={expanded ? 'options' : 'options-outline'}
          size={iconOnly ? 20 : 14}
          color={iconOnly ? iconColor : isActive ? colors.primary : colors.textSecondary}
        />
        {count > 0 ? (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.textOnPrimary }]}>{count}</Text>
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    minHeight: ControlSize.control,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  iconOnlyButton: {
    minWidth: MIN_FILTER_TOUCH_TARGET,
    minHeight: MIN_FILTER_TOUCH_TARGET,
    borderRadius: Radius.full,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  compactIconOnlyButton: {
    minWidth: MIN_FILTER_TOUCH_TARGET,
    minHeight: MIN_FILTER_TOUCH_TARGET,
  },
  label: {
    fontSize: FontSize.xs,
  },
  iconWrap: {
    position: 'relative',
  },
  iconOnlyIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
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
