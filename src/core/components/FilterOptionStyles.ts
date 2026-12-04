import { Platform, StyleSheet } from 'react-native';
import { MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Radius, Spacing } from '../theme/tokens';

export const filterOptionGap = Spacing.sm;
export const filterOptionTouchTarget = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

export const filterOptionStyles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: filterOptionGap,
  },
  chip: {
    minHeight: Math.max(MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID) - 8,
    minWidth: filterOptionTouchTarget,
    borderRadius: Radius.sm,
  },
});
