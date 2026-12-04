import { useState } from 'react';
import { PixelRatio, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useScaledFontSize } from '../theme/font-scale';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import type { FilterOption } from './FilterBar';
import {
  canSearchFilterOptions,
  FilterOptionFeedback,
  FilterOptionSearch,
  FilterOptionShowMore,
  getVisibleFilterOptions,
  matchesFilterOption,
  useFilterOptionPage,
  type FilterOptionAvailability,
} from './FilterOptionSupport';
import { filterOptionGap, filterOptionStyles } from './FilterOptionStyles';
import { SelectableChip } from './SelectableChip';

const minimumTouchSize = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

interface FilterOptionGroupProps {
  label: string;
  options: readonly FilterOption[];
  value?: string;
  onSelect: (value: string | undefined) => void;
  collapsedRows?: number;
  optionState?: FilterOptionAvailability;
  searchable?: boolean;
}

export function FilterOptionGroup({
  label,
  options,
  value,
  onSelect,
  collapsedRows,
  optionState,
  searchable,
}: FilterOptionGroupProps) {
  const [width, setWidth] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [searchText, setSearchText] = useState('');
  const page = useFilterOptionPage();
  const { fontScale: systemFontScale } = useWindowDimensions();
  const labelFontSize = useScaledFontSize(FontSize.xs);
  const showSearch = canSearchFilterOptions(searchable, options.length);
  const query = showSearch ? searchText.trim().toLowerCase() : '';
  const matchingOptions = query
    ? options.filter((option) => matchesFilterOption(query, option.label, option.value))
    : options;
  const missingSelection = value && !optionState?.loading && !optionState?.error
    && !options.some((option) => option.value === value);
  const optionTools = (
    <>
      {showSearch && (
        <FilterOptionSearch
          label={label}
          value={searchText}
          onChangeText={(text) => {
            setSearchText(text);
            page.reset();
          }}
        />
      )}
      <FilterOptionFeedback
        state={optionState}
        emptyText={matchingOptions.length === 0 ? (query ? '没有匹配的选项' : '暂无可选项') : undefined}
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
      style={[filterOptionStyles.chip, cellWidth === undefined ? undefined : { width: cellWidth }]}
      size="sm"
      onPress={() => onSelect(option.value)}
    />
  );

  if (collapsedRows === undefined) {
    const visibleOptions = getVisibleFilterOptions(matchingOptions, page.limit, (option) => option.value === value);
    return (
      <View style={styles.content}>
        {optionTools}
        {visibleOptions.length > 0 && (
          <View style={filterOptionStyles.group}>{visibleOptions.map((option) => renderOption(option))}</View>
        )}
        {matchingOptions.length > page.limit && (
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
    minimumTouchSize,
    Math.ceil(widestLabel * labelFontSize * systemFontScale) + Spacing.lg,
  );
  const columns = Math.max(1, Math.floor((width + filterOptionGap) / (minimumCellWidth + filterOptionGap)));
  const scale = PixelRatio.get();
  const cellWidth = Math.floor((width - (columns - 1) * filterOptionGap) * scale / columns) / scale;
  const rowLimit = Number.isFinite(collapsedRows) ? Math.max(1, Math.floor(collapsedRows)) : 1;
  const capacity = columns * rowLimit;
  const hasOverflow = matchingOptions.length > capacity;
  let visibleOptions = matchingOptions;
  if (hasOverflow && !expanded) {
    const preview = matchingOptions.slice(0, capacity - 1);
    const selectedIndex = matchingOptions.findIndex((option) => option.value === value);
    if (selectedIndex >= preview.length) {
      if (preview.length > 0) preview[preview.length - 1] = matchingOptions[selectedIndex];
      else preview.push(matchingOptions[selectedIndex]);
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
            {hasOverflow && (
              <View style={[styles.actionCell, { width: cellWidth }]}>
                <ActionButton
                  variant="outlined"
                  size="sm"
                  expanded={expanded}
                  onPress={() => setExpanded((current) => !current)}
                  accessibilityLabel={expanded ? `收起${label}选项` : `展开${label}选项`}
                  style={filterOptionStyles.chip}
                  contentStyle={styles.actionContent}
                >
                  {expanded ? '收起' : '展开'}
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
  actionCell: {
    minHeight: minimumTouchSize,
    justifyContent: 'center',
  },
  actionContent: {
    paddingHorizontal: Spacing.sm,
  },
});
