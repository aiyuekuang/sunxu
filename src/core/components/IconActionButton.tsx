import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useLayoutEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  type AccessibilityState,
  type StyleProp,
  type ViewStyle,
  type GestureResponderEvent,
} from 'react-native';
import { HIT_SLOP, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export type IconActionTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
export type IconActionVariant = 'plain' | 'tinted' | 'filled';
export type IconActionButtonIconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export interface IconActionButtonProps {
  icon: IconActionButtonIconName | ((appearance: { size: number; color: string }) => React.ReactNode);
  onPress: (event: GestureResponderEvent) => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  accessibilityState?: AccessibilityState;
  title?: string;
  tone?: IconActionTone;
  variant?: IconActionVariant;
  /** Layout box size in dp; hitSlop expands the target to the platform minimum. */
  size?: number;
  iconSize?: number;
  disabled?: boolean;
  /** Keeps an unavailable Web toolbar command focusable; activation remains blocked. */
  ariaDisabled?: boolean;
  /** Persistent toggle state; maps to aria-pressed on web. */
  pressed?: boolean;
  /** Optional web tab order override, used by roving-focus toolbars. */
  tabIndex?: 0 | -1;
  selected?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Icon-only action with a transparent visual surface by default and an accessible target. */
export function IconActionButton({
  icon,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  title,
  tone = 'neutral',
  variant = 'plain',
  size = MIN_TOUCH_TARGET,
  iconSize = 20,
  disabled = false,
  ariaDisabled = false,
  pressed,
  tabIndex,
  selected,
  loading = false,
  style,
  testID,
}: IconActionButtonProps) {
  const { colors } = useTheme();
  const buttonRef = useRef<any>(null);
  const unavailable = disabled || loading;
  const unavailableForInteraction = unavailable || ariaDisabled;
  const keepFocusable = Platform.OS === 'web' && ariaDisabled && !unavailable;
  const minimumTouchTarget = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;
  const hitSlop = Math.max(HIT_SLOP.top, (minimumTouchTarget - size) / 2);
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    const button = buttonRef.current as HTMLElement | null;
    if (!button) return;
    button.title = title ?? accessibilityLabel;
    if (unavailableForInteraction) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
  }, [accessibilityLabel, title, unavailableForInteraction]);
  const color =
    tone === 'primary'
      ? colors.primary
      : tone === 'success'
        ? colors.success
        : tone === 'warning'
          ? colors.warning
          : tone === 'danger'
            ? colors.error
            : colors.textSecondary;
  const fill =
    variant === 'filled'
      ? color
      : variant === 'tinted'
        ? `${color}18`
        : 'transparent';
  const iconColor = variant === 'filled' ? '#FFFFFF' : color;

  return (
    <Pressable
      ref={buttonRef}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        ...accessibilityState,
        disabled: unavailableForInteraction,
        selected: pressed ?? selected ?? accessibilityState?.selected ?? false,
        busy: loading || accessibilityState?.busy || false,
      }}
      tabIndex={tabIndex}
      aria-pressed={pressed}
      aria-disabled={Platform.OS === 'web' ? unavailableForInteraction : undefined}
      disabled={unavailableForInteraction && !keepFocusable}
      onPress={(event) => {
        if (unavailableForInteraction) return;
        onPress(event);
      }}
      testID={testID}
      hitSlop={hitSlop}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: fill, opacity: unavailableForInteraction ? 0.45 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : typeof icon === 'function' ? (
        icon({ size: iconSize, color: iconColor })
      ) : (
        <MaterialCommunityIcons name={icon} size={iconSize} color={iconColor} accessible={false} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
