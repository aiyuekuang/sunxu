import { useState } from 'react';
import { PixelRatio, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useScaledFontSize } from '../theme/font-scale';
import { FontSize, Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import type { FilterOption } from './FilterBar';
import {
  FilterOptionFeedback,
  FilterOptionShowMore,
  getVisibleFilterOptions,
  useFilterOptionPage,
  type FilterOptionAvailability,
} from './FilterOptionSupport';
import { filterOptionGap, filterOptionStyles, filterOptionTouchTarget } from './FilterOptionStyles';
import { FilterQuickControl } from './FilterQuickControl';
import { SelectableChip } from './SelectableChip';

interface FilterOptionGroupProps {
  label: string;
  options: readonly FilterOption[];
  value?: string;
  onSelect: (value: string | undefined) => void;
  collapsedRows?: number;
  optionState?: FilterOptionAvailability;
  onOpenOptions?: () => void;
}

export function FilterOptionGroup({
  label,
  options,
  value,
  onSelect,
  collapsedRows,
  optionState,
  onOpenOptions,
}: FilterOptionGroupProps) {
  const [width, setWidth] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const page = useFilterOptionPage();
  const { fontScale: systemFontScale } = useWindowDimensions();
  const labelFontSize = useScaledFontSize(FontSize.xs);
  const selectedOption = options.find((option) => option.value === value);
  const missingSelection = value && !optionState?.loading && !optionState?.error && !selectedOption;
  const optionTools = (
    <>
      <FilterOptionFeedback
        state={optionState}
        emptyText={options.length === 0 ? '暂无可选项' : undefined}
      />
      {missingSelection && (
        <ActionButton
          variant="text"
          size="sm"
          onPress={() => onSelect(undefined)}
          accessibilityLabel={`清除${label}的失效选项`}
        >
          清除失效选项
        </ActionButton>
      )}
    </>
  );

  const renderOption = (option: FilterOption, cellWidth?: number, multiline = false) => (
    <SelectableChip
      key={option.value}
      label={option.label}
      selected={value === option.value}
      accessibilityRole="radio"
      accessibilityLabel={`${label}：${option.label}`}
      multiline={multiline}
      style={[
        filterOptionStyles.chip,
        cellWidth === undefined ? undefined : { width: cellWidth, minWidth: 0, alignSelf: 'flex-start' },
      ]}
      size="sm"
      onPress={() => onSelect(option.value)}
    />
  );

  if (collapsedRows === undefined) {
    if (onOpenOptions) {
      return (
        <View style={styles.content}>
          {optionTools}
          <View style={styles.trigger}>
            <FilterQuickControl
              label={selectedOption?.label ?? '选择'}
              active={Boolean(value)}
              onPress={onOpenOptions}
              accessibilityLabel={selectedOption ? `${label}：${selectedOption.label}` : `选择${label}`}
            />
          </View>
        </View>
      );
    }
    const visibleOptions = getVisibleFilterOptions(options, page.limit, (option) => option.value === value);
    return (
      <View style={styles.content}>
        {optionTools}
        {visibleOptions.length > 0 && (
          <View style={filterOptionStyles.group}>{visibleOptions.map((option) => renderOption(option))}</View>
        )}
        {options.length > page.limit && (
          <FilterOptionShowMore label={label} onPress={page.showMore} />
        )}
      </View>
    );
  }

  // Size for the longest visible label, including the disclosure control's two characters.
  const widestLabel = options.reduce((widest, { label: optionLabel }) => {
    const characters = Array.from(optionLabel).length;
    const ems = /^\d+$/u.test(optionLabel) ? characters * 0.65 : characters;
    return Math.max(widest, ems);
  }, 2);
  const minimumCellWidth = Math.max(
    filterOptionTouchTarget,
    Math.ceil(widestLabel * labelFontSize * systemFontScale) + Spacing.lg,
  );
  const columns = Math.max(1, Math.floor((width + filterOptionGap) / (minimumCellWidth + filterOptionGap)));
  const scale = PixelRatio.get();
  const cellWidth = Math.floor((width - (columns - 1) * filterOptionGap) * scale / columns) / scale;
  const rowLimit = Number.isFinite(collapsedRows) ? Math.max(1, Math.floor(collapsedRows)) : 1;
  const capacity = columns * rowLimit;
  const hasOverflow = options.length > capacity;
  const showDisclosure = hasOverflow || Boolean(onOpenOptions);
  let visibleOptions = options;
  if (showDisclosure && (!expanded || onOpenOptions)) {
    const preview = options.slice(0, capacity - 1);
    const selectedIndex = options.findIndex((option) => option.value === value);
    if (preview.length > 0 && selectedIndex >= preview.length) {
      preview[preview.length - 1] = options[selectedIndex];
    }
    visibleOptions = preview;
  }

  return (
    <View style={styles.content}>
      {optionTools}
      <View
        style={filterOptionStyles.group}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      >
        {cellWidth > 0 && (
          <>
            {visibleOptions.map((option) => renderOption(option, cellWidth, cellWidth < minimumCellWidth))}
            {showDisclosure && (
              <View style={[styles.actionCell, { width: cellWidth }]}>
                <ActionButton
                  variant="outlined"
                  size="sm"
                  expanded={onOpenOptions ? undefined : expanded}
                  onPress={onOpenOptions ?? (() => setExpanded((current) => !current))}
                  accessibilityLabel={expanded && !onOpenOptions ? `收起${label}选项` : `展开${label}选项`}
                  style={[filterOptionStyles.chip, styles.gridAction]}
                  contentStyle={styles.actionContent}
                >
                  {expanded && !onOpenOptions ? '收起' : '展开'}
                </ActionButton>
              </View>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: Spacing.sm },
  trigger: { alignSelf: 'flex-start' },
  actionCell: {
    minHeight: filterOptionTouchTarget,
    justifyContent: 'center',
  },
  gridAction: { minWidth: 0 },
  actionContent: {
    paddingHorizontal: Spacing.sm,
  },
});
