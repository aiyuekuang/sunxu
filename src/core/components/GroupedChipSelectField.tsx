import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FontSize, Radius, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { AppText } from './AppText';
import { ChipSelectField, type ChipOption, type ChipSelectFieldProps } from './ChipSelectField';
import { FilterOptionFeedback } from './FilterOptionSupport';
import { FormLabel } from './FormLabel';
import { SelectableChip } from './SelectableChip';

export interface GroupedChipSelectOptionGroup {
  key: string;
  label: string;
  options: ChipOption[];
}

export interface GroupedChipSelectFieldProps {
  label?: string;
  groups: readonly GroupedChipSelectOptionGroup[];
  value: string[];
  onChange: (value: string[]) => void;
  loading?: boolean;
  error?: string | null;
  /** Field validation message. Does not hide the available choices. */
  validationError?: string;
  required?: boolean;
  onRetry?: () => void;
  emptyText?: string;
  disabled?: boolean;
  /** Presentation of the selectable options inside each group. */
  presentation?: ChipSelectFieldProps['presentation'];
  /** 只显示当前分组的选项，切换分组保留已选值。 */
  compact?: boolean;
}

/** Controlled multiple choice across labeled groups in a form or sheet body. */
export function GroupedChipSelectField({
  label,
  groups,
  value,
  onChange,
  loading = false,
  error,
  validationError,
  required,
  onRetry,
  emptyText = '暂无可选项',
  disabled,
  presentation,
  compact = false,
}: GroupedChipSelectFieldProps) {
  const { colors } = useTheme();
  const [activeGroupKey, setActiveGroupKey] = useState<string>();
  const selected = useMemo(() => new Set(value), [value]);
  const activeGroup = groups.find((group) => group.key === activeGroupKey) ?? groups[0];

  useEffect(() => {
    if (compact && activeGroup?.key !== activeGroupKey) {
      setActiveGroupKey(activeGroup?.key);
    }
  }, [activeGroup, activeGroupKey, compact]);

  return (
    <View style={styles.container}>
      {label ? (
        <View style={styles.header}>
          <FormLabel label={label} required={required} />
          {value.length > 0 && (
            <AppText style={[styles.summary, { color: colors.primary }]}>
              已选 {value.length} 项
            </AppText>
          )}
        </View>
      ) : null}
      <FilterOptionFeedback
        state={{ loading, error, onRetry }}
        emptyText={groups.length === 0 ? emptyText : undefined}
      />
      {!loading && !error && compact && activeGroup && (
        <>
          <View style={styles.categoryRow}>
            {groups.map((group) => {
              const count = group.options.filter((option) => selected.has(option.value)).length;
              const categoryLabel = count > 0 ? `${group.label} ${count}` : group.label;
              return (
                <SelectableChip
                  key={group.key}
                  label={categoryLabel}
                  selected={activeGroup.key === group.key}
                  disabled={disabled}
                  accessibilityRole="radio"
                  accessibilityLabel={count > 0 ? `${group.label}，已选 ${count} 项` : group.label}
                  onPress={() => setActiveGroupKey(group.key)}
                />
              );
            })}
          </View>
          <View style={[styles.activeOptions, { backgroundColor: colors.surfaceSecondary }]}>
            <ChipSelectField
              multiple
              presentation={presentation}
              options={activeGroup.options}
              overflow="wrap"
              accessibilityLabel={label ?? activeGroup.label}
              value={value}
              onChange={onChange}
              disabled={disabled}
            />
          </View>
        </>
      )}
      {!loading && !error && !compact && groups.map((group) => (
        <ChipSelectField
          key={group.key}
          label={group.label}
          multiple
          presentation={presentation}
          options={group.options}
          overflow="wrap"
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      ))}
      {validationError ? (
        <AppText accessibilityRole="alert" accessibilityLiveRegion="polite"
          style={{ color: colors.error }}>{validationError}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  summary: { fontSize: FontSize.sm },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  activeOptions: { padding: Spacing.sm, borderRadius: Radius.md },
});
