import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';
import type { FilterConfig } from './FilterBar';
import { canSearchFilterOptions, FilterOptionFeedback, FilterOptionSearch, matchesFilterOption } from './FilterOptionSupport';
import { FullScreenModal } from './FullScreenModal';

interface FilterQuickOptionsProps {
  filter: FilterConfig;
  value?: string;
  onSelect: (value: string | undefined) => void;
  onClose: () => void;
}

interface FilterOptionPickerBodyProps {
  filter: Pick<FilterConfig, 'label' | 'options' | 'searchable' | 'optionState'>;
  value?: string;
  onSelect: (value: string | undefined) => void;
  includeAllOption?: boolean;
  clearUnavailable?: boolean;
}

export function FilterQuickOptionRow({ label, fieldLabel, checked, onPress }: {
  label: string;
  fieldLabel: string;
  checked: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.option, { borderBottomColor: colors.border }]}
      accessibilityRole="radio"
      accessibilityLabel={`${fieldLabel}：${label}`}
      accessibilityState={{ checked }}
      aria-checked={checked}
      onPress={onPress}
    >
      <AppText style={[styles.optionLabel, { color: checked ? colors.primary : colors.text }]}>{label}</AppText>
      {checked && <Ionicons name="checkmark" size={18} color={colors.primary} accessible={false} />}
    </TouchableOpacity>
  );
}

export function FilterQuickOptions({ filter, value, onSelect, onClose }: FilterQuickOptionsProps) {
  return (
    <FullScreenModal visible title={filter.label} onClose={onClose} bodyMode="fill" avoidKeyboard>
      <FilterOptionPickerBody
        filter={filter}
        value={value}
        onSelect={onSelect}
        includeAllOption={filter.includeAllOption !== false}
      />
    </FullScreenModal>
  );
}

export function FilterOptionPickerBody({
  filter,
  value,
  onSelect,
  includeAllOption = false,
  clearUnavailable = includeAllOption,
}: FilterOptionPickerBodyProps) {
  const [searchText, setSearchText] = useState('');
  const searchable = canSearchFilterOptions(filter.searchable, filter.options.length);
  const query = searchText.trim().toLowerCase();
  const visibleOptions = useMemo(() => query
    ? filter.options.filter((option) => matchesFilterOption(query, option.label, option.value))
    : filter.options, [filter.options, query]);
  const optionState = filter.optionState;
  const selectedUnavailable = Boolean(value && !optionState?.loading && !optionState?.error
    && !filter.options.some((option) => option.value === value));
  const showStatus = optionState?.loading || Boolean(optionState?.error) || (clearUnavailable && selectedUnavailable);

  return (
    <View style={styles.content}>
      {(searchable || showStatus) && (
        <View style={styles.searchArea}>
          {searchable && (
            <FilterOptionSearch label={filter.label} value={searchText} onChangeText={setSearchText} />
          )}
          <FilterOptionFeedback state={optionState} />
          {clearUnavailable && selectedUnavailable && (
            <ActionButton variant="text" size="sm" onPress={() => onSelect(undefined)}>
              清除失效选项
            </ActionButton>
          )}
        </View>
      )}
      <FlatList
        style={styles.list}
        data={visibleOptions}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(option) => option.value}
        ListHeaderComponent={includeAllOption && !query ? (
          <FilterQuickOptionRow
            label="全部"
            fieldLabel={filter.label}
            checked={!value}
            onPress={() => onSelect(undefined)}
          />
        ) : null}
        ListEmptyComponent={!optionState?.loading && !optionState?.error ? (
          <FilterOptionFeedback emptyText={query ? '没有匹配的选项' : '暂无可选项'} />
        ) : null}
        renderItem={({ item }) => (
          <FilterQuickOptionRow
            label={item.label}
            fieldLabel={filter.label}
            checked={value === item.value}
            onPress={() => onSelect(item.value)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, minHeight: 0, gap: Spacing.sm },
  searchArea: { paddingHorizontal: Spacing.md, paddingTop: Spacing.sm, gap: Spacing.sm },
  list: { flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLabel: { flexShrink: 1, fontSize: FontSize.sm },
});
