import { useState } from 'react';
import { PixelRatio, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useScaledFontSize } from '../theme/font-scale';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import type { FilterOption } from './FilterBar';
import { filterOptionGap, filterOptionStyles } from './FilterOptionStyles';
import { SelectableChip } from './SelectableChip';

const minimumTouchSize = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

interface FilterOptionGroupProps {
  label: string;
  options: readonly FilterOption[];
  value?: string;
  onSelect: (value: string) => void;
  collapsedRows?: number;
}

export function FilterOptionGroup({ label, options, value, onSelect, collapsedRows }: FilterOptionGroupProps) {
  const [width, setWidth] = useState(0);
  const [expanded, setExpanded] = useState<{ pinnedValue?: string }>();
  const { fontScale: systemFontScale } = useWindowDimensions();
  const labelFontSize = useScaledFontSize(FontSize.xs);

  const renderOption = (option: FilterOption, cellWidth?: number) => (
    <SelectableChip
      key={option.value}
      label={option.label}
      selected={value === option.value}
      accessibilityRole="radio"
      accessibilityLabel={`${label}：${option.label}`}
      style={[filterOptionStyles.chip, cellWidth === undefined ? undefined : { width: cellWidth }]}
      size="sm"
      onPress={() => onSelect(option.value)}
    />
  );

  if (collapsedRows === undefined) {
    return <View style={filterOptionStyles.group}>{options.map((option) => renderOption(option))}</View>;
  }

  // Size for the longest visible label, including the disclosure control's two characters.
  const widestLabel = options.reduce((widest, { label: optionLabel }) => {
    const characters = Array.from(optionLabel).length;
    const ems = /^\d+$/u.test(optionLabel) ? characters * 0.65 : characters;
    return Math.max(widest, ems);
  }, 2);
  const minimumCellWidth = Math.max(
    minimumTouchSize,
    Math.ceil(widestLabel * labelFontSize * systemFontScale) + Spacing.lg,
  );
  const columns = Math.max(1, Math.floor((width + filterOptionGap) / (minimumCellWidth + filterOptionGap)));
  const scale = PixelRatio.get();
  const cellWidth = Math.floor((width - (columns - 1) * filterOptionGap) * scale / columns) / scale;
  const capacity = columns * Math.max(1, Math.floor(collapsedRows));
  const hasOverflow = options.length > capacity;
  const preview = options.slice(0, hasOverflow ? capacity - 1 : options.length);
  const remaining = options.slice(preview.length);

  if (hasOverflow && preview.length > 0) {
    // Freeze the preview order while browsing so selecting a later item does not move it mid-tap.
    const pinnedValue = expanded ? expanded.pinnedValue : value;
    const hiddenSelectedIndex = remaining.findIndex((option) => option.value === pinnedValue);
    if (hiddenSelectedIndex >= 0) {
      const [selected] = remaining.splice(hiddenSelectedIndex, 1);
      const displaced = preview[preview.length - 1];
      preview[preview.length - 1] = selected;
      remaining.unshift(displaced);
    }
  }

  return (
    <View
      style={filterOptionStyles.group}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      {cellWidth > 0 && (
        <>
          {preview.map((option) => renderOption(option, cellWidth))}
          {hasOverflow && (
            <View style={[styles.actionCell, { width: cellWidth }]}>
              <ActionButton
                variant="outlined"
                size="sm"
                expanded={expanded !== undefined}
                onPress={() => setExpanded((current) => current ? undefined : { pinnedValue: value })}
                accessibilityLabel={expanded ? `收起${label}选项` : `展开${label}选项`}
                style={filterOptionStyles.chip}
                contentStyle={styles.actionContent}
              >
                {expanded ? '收起' : '展开'}
              </ActionButton>
            </View>
          )}
          {expanded && remaining.map((option) => renderOption(option, cellWidth))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actionCell: {
    minHeight: minimumTouchSize,
    justifyContent: 'center',
  },
  actionContent: {
    paddingHorizontal: Spacing.sm,
  },
});
