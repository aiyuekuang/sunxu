import { StyleSheet } from 'react-native';
import { MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Radius, Spacing } from '../theme/tokens';

export const filterOptionGap = Spacing.sm;

export const filterOptionStyles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: filterOptionGap,
  },
  chip: {
    minHeight: Math.max(MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID) - 8,
    borderRadius: Radius.sm,
  },
});
