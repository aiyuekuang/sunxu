import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import { BottomSheet } from './BottomSheet';
import type { FilterRendererContext } from './FilterBar';
import { FilterQuickControl } from './FilterQuickControl';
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
}: QuickMultiSelectFilterProps) {
  const encodedValue = filter.values[valueKey];
  const value = useMemo(() => decodeMultiSelectFilterValue(encodedValue), [encodedValue]);
  const [draft, setDraft] = useState<{ scopeKey: string | null | undefined; value: string[] } | null>(null);
  const activeDraft = draft?.scopeKey === scopeKey ? draft : null;

  useEffect(() => {
    setDraft(null);
  }, [scopeKey]);

  const open = () => setDraft({ scopeKey, value });
  const close = () => setDraft(null);
  const changeDraft = (next: string[]) => {
    setDraft((current) => current && current.scopeKey === scopeKey ? { scopeKey, value: next } : current);
  };
  const apply = () => {
    if (!activeDraft) return;
    filter.setValues({ [valueKey]: encodeMultiSelectFilterValue(activeDraft.value) });
    close();
  };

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
      <BottomSheet
        visible={activeDraft !== null}
        title={accessibilityLabel}
        subtitle={activeDraft?.value.length ? `已选 ${activeDraft.value.length} 项` : undefined}
        onClose={close}
        footer={(
          <View style={styles.actions}>
            <ActionButton variant="text" style={styles.button} onPress={() => changeDraft([])}>重置</ActionButton>
            <ActionButton variant="outlined" style={styles.button} onPress={close}>取消</ActionButton>
            <ActionButton style={styles.button} onPress={apply}>应用</ActionButton>
          </View>
        )}
      >
        <GroupedChipSelectField
          groups={groups}
          presentation="filter"
          value={activeDraft?.value ?? []}
          onChange={changeDraft}
          emptyText={emptyText}
          loading={loading}
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  button: { flexGrow: 1 },
});
