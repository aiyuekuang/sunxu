import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import { BottomSheet } from './BottomSheet';
import type { FilterRendererContext } from './FilterBar';
import {
  canSearchFilterOptions,
  FilterOptionSearch,
  FilterOptionShowMore,
  getVisibleFilterOptions,
  matchesFilterOption,
  useFilterOptionPage,
  useFilterScope,
} from './FilterOptionSupport';
import { FilterQuickControl } from './FilterQuickControl';
import { FullScreenModal } from './FullScreenModal';
import { GroupedChipSelectField, type GroupedChipSelectOptionGroup } from './GroupedChipSelectField';

export interface QuickMultiSelectFilterProps {
  filter: FilterRendererContext;
  groups: readonly GroupedChipSelectOptionGroup[];
  accessibilityLabel: string;
  /** Defaults to the single value key declared for the filter. */
  valueKey?: string;
  /** Close an active draft when the host's candidate scope changes. */
  scopeKey?: string | null;
  emptyText?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  searchable?: boolean;
}

export function encodeMultiSelectFilterValue(value: string[]): string | undefined {
  return value.length > 0 ? JSON.stringify(value) : undefined;
}

export function decodeMultiSelectFilterValue(value: string | undefined): string[] {
  if (value === undefined) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.every((id): id is string => typeof id === 'string')
      ? parsed
      : [];
  } catch {
    return [];
  }
}

/** Quick filter with grouped options and an explicit reset/apply boundary. */
export function QuickMultiSelectFilter({
  filter,
  groups,
  accessibilityLabel,
  valueKey = Object.keys(filter.values)[0],
  scopeKey,
  emptyText,
  loading,
  error,
  onRetry,
  searchable,
}: QuickMultiSelectFilterProps) {
  const encodedValue = filter.values[valueKey];
  const value = useMemo(() => decodeMultiSelectFilterValue(encodedValue), [encodedValue]);
  const { scope, isCurrentScope } = useFilterScope(scopeKey);
  const [draft, setDraft] = useState<{ scope: typeof scope; value: string[] } | null>(null);
  const [searchText, setSearchText] = useState('');
  const page = useFilterOptionPage();
  const activeDraft = draft?.scope === scope ? draft : null;
  const optionsByValue = useMemo(
    () => new Map(groups.flatMap((group) => group.options.map((option) => [option.value, option.label]))),
    [groups],
  );
  const searchAvailable = canSearchFilterOptions(searchable, optionsByValue.size);
  const needsFullScreen = searchAvailable || (searchable !== false && loading === true);
  const [useFullScreen, setUseFullScreen] = useState(needsFullScreen);
  const knownLabels = useRef<{ scope: typeof scope; labels: Map<string, string> }>({
    scope,
    labels: new Map(),
  });

  useLayoutEffect(() => {
    const previousLabels = knownLabels.current.scope === scope ? knownLabels.current.labels : new Map<string, string>();
    const labels = new Map<string, string>();
    for (const id of [...value, ...(activeDraft?.value ?? [])]) {
      const label = optionsByValue.get(id) ?? previousLabels.get(id);
      if (label) labels.set(id, label);
    }
    knownLabels.current = { scope, labels };
  }, [activeDraft, optionsByValue, scope, value]);

  const showSearch = useFullScreen && searchAvailable;
  const query = showSearch ? searchText.trim().toLowerCase() : '';
  const matchingGroups = useMemo(() => query
    ? groups.map((group) => ({
        ...group,
        options: group.options.filter((option) => matchesFilterOption(query, group.label, option.label, option.value)),
      })).filter((group) => group.options.length > 0)
    : groups, [groups, query]);
  const matchingOptions = useMemo(() => matchingGroups.flatMap((group) => group.options), [matchingGroups]);
  const pagedGroups = useMemo(() => {
    if (matchingOptions.length <= page.limit) return matchingGroups;
    const selected = new Set(activeDraft?.value);
    const visibleOptions = new Set(getVisibleFilterOptions(matchingOptions, page.limit, (option) =>
      selected.has(option.value)));
    return matchingGroups.map((group) => ({
      ...group,
      options: group.options.filter((option) => visibleOptions.has(option)),
    })).filter((group) => group.options.length > 0);
  }, [activeDraft?.value, matchingGroups, matchingOptions, page.limit]);
  const unavailable = activeDraft && !loading && !error
    ? activeDraft.value.filter((id) => !optionsByValue.has(id))
    : [];
  const unavailableGroups = unavailable.length ? [{
    key: 'unavailable',
    label: '已选失效项',
    options: unavailable.slice(0, page.limit).map((id) => ({
      value: id,
      label: (knownLabels.current.scope === scope ? knownLabels.current.labels.get(id) : undefined)
        ?? `编号 ${id.slice(-8)}`,
    })),
  }] : [];

  const open = () => {
    if (!isCurrentScope()) return;
    setSearchText('');
    page.reset();
    setUseFullScreen(needsFullScreen);
    setDraft({ scope, value });
  };
  const changeSearch = (text: string) => {
    if (!isCurrentScope()) return;
    setSearchText(text);
    page.reset();
  };
  const close = () => {
    if (!isCurrentScope()) return;
    if (useFullScreen) Keyboard.dismiss();
    setDraft(null);
  };
  const changeDraft = (next: string[]) => {
    if (!isCurrentScope()) return;
    setDraft((current) => current?.scope === scope ? { scope, value: next } : current);
  };
  const apply = () => {
    if (!isCurrentScope() || !activeDraft) return;
    filter.setValues({ [valueKey]: encodeMultiSelectFilterValue(activeDraft.value) });
    close();
  };

  const FilterModal = useFullScreen ? FullScreenModal : BottomSheet;

  return (
    <>
      <FilterQuickControl
        label={filter.label}
        active={value.length > 0}
        badgeCount={value.length}
        expanded={activeDraft !== null}
        onPress={open}
        accessibilityLabel={value.length > 0 ? `${accessibilityLabel}，已选 ${value.length} 项` : accessibilityLabel}
      />
      <FilterModal
        visible={activeDraft !== null}
        title={accessibilityLabel}
        subtitle={activeDraft?.value.length ? `已选 ${activeDraft.value.length} 项` : undefined}
        onClose={close}
        avoidKeyboard={useFullScreen}
        footer={(
          <View style={styles.actions}>
            <ActionButton variant="text" style={styles.button} onPress={() => changeDraft([])}>重置</ActionButton>
            <ActionButton variant="outlined" style={styles.button} onPress={close}>取消</ActionButton>
            <ActionButton style={styles.button} onPress={apply}>应用</ActionButton>
          </View>
        )}
      >
        <View style={styles.options}>
          {showSearch && (
            <FilterOptionSearch label={filter.label} value={searchText} onChangeText={changeSearch} />
          )}
          {unavailableGroups.length > 0 && (
            <GroupedChipSelectField
              groups={unavailableGroups}
              presentation="filter"
              value={activeDraft?.value ?? []}
              onChange={changeDraft}
            />
          )}
          <GroupedChipSelectField
            groups={pagedGroups}
            presentation="filter"
            value={activeDraft?.value ?? []}
            onChange={changeDraft}
            emptyText={query ? '没有匹配的选项' : emptyText}
            loading={loading}
            error={error}
            onRetry={onRetry ? () => { if (isCurrentScope()) onRetry(); } : undefined}
          />
          {!loading && !error && (matchingOptions.length > page.limit || unavailable.length > page.limit) && (
            <FilterOptionShowMore label={filter.label} onPress={page.showMore} />
          )}
        </View>
      </FilterModal>
    </>
  );
}

const styles = StyleSheet.create({
  options: { gap: Spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  button: { flexGrow: 1 },
});
