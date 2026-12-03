import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { FontSize, MIN_TOUCH_TARGET_ANDROID, Radius, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { useScaledFontSize } from '../theme/font-scale';
import { AppText } from './AppText';
import { useBottomSheetTextInput } from './BottomSheetContext';
import { IconActionButton } from './IconActionButton';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** 长占位文案按输入区宽度缩小字号并保持单行；默认 false。 */
  placeholderAutoFit?: boolean;
  autoFocus?: boolean;
  /** 编码/序列号等搜索关闭输入纠正（透传给内部输入框） */
  autoCorrect?: boolean;
  /** 序列号等场景需要关闭自动大写（透传给内部输入框） */
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  onSubmitEditing?: () => void;
  rightAccessory?: ReactNode;
  variant?: 'subtle' | 'surface';
  accessibilityLabel?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = '搜索...',
  placeholderAutoFit = false,
  autoFocus,
  autoCorrect,
  autoCapitalize,
  onSubmitEditing,
  rightAccessory,
  variant = 'subtle',
  accessibilityLabel = '搜索',
}: SearchBarProps) {
  const { colors } = useTheme();
  const inputFontSize = useScaledFontSize(FontSize.base);
  const [focused, setFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;
  const { InputComponent, inputKey, inputProps } = useBottomSheetTextInput({
    value,
    onChangeText,
  });

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  };

  const backgroundColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      variant === 'surface' ? colors.surface : colors.surfaceSecondary,
      colors.primarySurface,
    ],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        variant === 'surface' && {
          borderRadius: Radius.md,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        { backgroundColor },
      ]}
    >
      <Ionicons
        name="search-outline"
        size={18}
        color={focused ? colors.primary : colors.textMuted}
        style={styles.icon}
      />
      <View style={styles.inputWrapper}>
        <InputComponent
          key={inputKey}
          style={[
            styles.input,
            { color: colors.text, fontSize: inputFontSize, minHeight: MIN_TOUCH_TARGET_ANDROID },
          ]}
          {...inputProps}
          placeholder={placeholder}
          placeholderTextColor={placeholderAutoFit ? 'transparent' : colors.textMuted}
          // Android may measure long placeholder text across multiple lines inside this fixed-height row.
          numberOfLines={1}
          autoFocus={autoFocus}
          autoCorrect={autoCorrect}
          autoCapitalize={autoCapitalize}
          returnKeyType="search"
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={accessibilityLabel}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
        {placeholderAutoFit && value.length === 0 && placeholder.length > 0 && (
          <View pointerEvents="none" style={styles.placeholderLayer}>
            <AppText
              accessible={false}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
              numberOfLines={1}
              style={[styles.placeholder, { color: colors.textMuted }]}
            >
              {placeholder}
            </AppText>
          </View>
        )}
      </View>
      {value.length > 0 && (
        <IconActionButton
          icon="close-circle"
          size={MIN_TOUCH_TARGET_ANDROID}
          iconSize={18}
          onPress={() => onChangeText('')}
          accessibilityLabel="清除搜索"
          tone={focused ? 'primary' : 'neutral'}
        />
      )}
      {rightAccessory}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    minHeight: MIN_TOUCH_TARGET_ANDROID,
    gap: 6,
  },
  icon: {
    flexShrink: 0,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    minWidth: 0,
    padding: 0,
  },
  placeholderLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
  },
  placeholder: {
    fontSize: FontSize.base,
    flexShrink: 1,
    minWidth: 0,
  },
});
