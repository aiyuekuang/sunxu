import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Spacing } from '../theme/tokens';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';
import { EmptyState } from './EmptyState';
import { InlineLoading } from './LoadingView';
import { SearchBar } from './SearchBar';

export interface FilterOptionAvailability {
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function useFilterScope(scopeKey: string | null | undefined) {
  const scope = useMemo(() => ({ scopeKey }), [scopeKey]);
  const currentScope = useRef<typeof scope | null>(scope);
  useLayoutEffect(() => {
    currentScope.current = scope;
    return () => {
      currentScope.current = null;
    };
  }, [scope]);
  const isCurrentScope = useCallback(() => currentScope.current === scope, [scope]);
  return { scope, isCurrentScope };
}

export function canSearchFilterOptions(searchable: boolean | undefined, optionCount: number): boolean {
  return searchable ?? optionCount > 10;
}

export function matchesFilterOption(query: string, ...fields: string[]): boolean {
  return fields.some((field) => field.toLowerCase().includes(query));
}

const FILTER_OPTION_PAGE_SIZE = 24;

export function useFilterOptionPage() {
  const [limit, setLimit] = useState(FILTER_OPTION_PAGE_SIZE);
  return {
    limit,
    showMore: () => setLimit((current) => current + FILTER_OPTION_PAGE_SIZE),
    reset: () => setLimit(FILTER_OPTION_PAGE_SIZE),
  };
}

export function getVisibleFilterOptions<Option>(
  options: readonly Option[],
  limit: number,
  isSelected: (option: Option) => boolean,
): readonly Option[] {
  if (options.length <= limit) return options;

  const visible = options.slice(0, limit);
  if (!visible.some(isSelected)) {
    const selected = options.find(isSelected);
    if (selected !== undefined) visible[visible.length - 1] = selected;
  }
  return visible;
}

export function FilterOptionShowMore({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <ActionButton variant="text" size="sm" onPress={onPress} accessibilityLabel={`显示更多${label}选项`}>
      显示更多
    </ActionButton>
  );
}

export function FilterOptionSearch({ label, value, onChangeText }: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
}) {
  const searchLabel = `搜索${label}`;
  return (
    <SearchBar
      value={value}
      onChangeText={onChangeText}
      placeholder={searchLabel}
      accessibilityLabel={`${searchLabel}名称或编号`}
      autoCorrect={false}
      autoCapitalize="none"
    />
  );
}

export function FilterOptionFeedback({ state, emptyText }: {
  state?: FilterOptionAvailability;
  emptyText?: string;
}) {
  if (state?.loading) {
    return (
      <View style={styles.loading} accessibilityRole="progressbar" accessibilityLabel="正在加载选项">
        <InlineLoading />
        <AppText>正在加载选项</AppText>
      </View>
    );
  }
  if (state?.error) {
    return (
      <EmptyState
        variant="inline"
        tone="error"
        title={state.error}
        action={state.onRetry ? { label: '重试', onPress: state.onRetry } : undefined}
      />
    );
  }
  return emptyText ? <EmptyState variant="inline" title={emptyText} /> : null;
}

const styles = StyleSheet.create({
  loading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.sm },
});
