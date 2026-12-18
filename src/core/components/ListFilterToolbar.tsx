import { Platform, StyleSheet, View } from 'react-native';
import {
  IconSize,
  MIN_TOUCH_TARGET,
  MIN_TOUCH_TARGET_ANDROID,
  Spacing,
} from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { ActionButton } from './ActionButton';
import { FilterBar, type FilterBarProps, type FilterRendererRegistry } from './FilterBar';
import { IconActionButton } from './IconActionButton';
import { SearchBar, type SearchBarProps } from './SearchBar';
import { SectionCard } from './SectionCard';
import { StatusTabs, type StatusTabsProps } from './StatusTabs';

const SEARCH_ACTION_SIZE = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

export interface ListFilterToolbarProps<
  Registry extends FilterRendererRegistry = Record<never, never>,
  StatusKey extends string = string,
> {
  /** `fullWidth` joins the toolbar to the page header. Defaults to `card`. */
  layout?: 'card' | 'fullWidth';
  /** The host owns the current keyword and search timing. */
  search: Omit<SearchBarProps, 'rightAccessory'>;
  /** The host supplies the current sort label and opens the sort sheet. */
  sort?: {
    label: string;
    onPress: () => void;
    active?: boolean;
  };
  /** Enter list selection from the toolbar. Omit when no bulk actions are available. */
  bulkSelection?: {
    onEnter: () => void;
    disabled?: boolean;
  };
  /** The toolbar owns search actions; FilterBar owns quick and advanced conditions. */
  filter: FilterBarProps<Registry> & {
    hideAdvancedButton?: never;
    renderHeader?: never;
    quickRowDivider?: never;
    quickRowAction?: never;
    leadingControl?: never;
    onResetAll?: never;
  };
  /** Optional result segments distinct from the quick and advanced filter fields. */
  statusTabs?: StatusTabsProps<StatusKey>;
}

/** Compact list toolbar with search actions preceding the quick filters and result segments. */
export function ListFilterToolbar<
  Registry extends FilterRendererRegistry = Record<never, never>,
  StatusKey extends string = string,
>({
  layout = 'card',
  search,
  sort,
  bulkSelection,
  filter,
  statusTabs,
}: ListFilterToolbarProps<Registry, StatusKey>) {
  const { colors, isDark } = useTheme();
  const fullWidth = layout === 'fullWidth';
  const Surface = fullWidth ? View : SectionCard;
  const hasQuickRow = Boolean(
    filter.filters?.some((item) => item.placement === 'quick') ||
    filter.quickFilters?.length || filter.leadingExtra || filter.extra,
  );
  const bulkEntry = bulkSelection ? (
    <ActionButton variant="text" size="sm" disabled={bulkSelection.disabled} onPress={bulkSelection.onEnter}>
      批量操作
    </ActionButton>
  ) : undefined;

  return (
    <Surface
      style={fullWidth
        ? [styles.fullWidth, { backgroundColor: colors.surface, borderBottomColor: colors.border }]
        : [styles.card, { backgroundColor: colors.background }]}
    >
      <FilterBar<Registry>
        {...filter}
        leadingControl={undefined}
        onResetAll={undefined}
        quickRowDivider={!fullWidth}
        quickRowAction={hasQuickRow ? bulkEntry : undefined}
        renderHeader={(advancedAction) => {
          const searchBar = (
            <SearchBar
              {...search}
              variant={search.variant ?? (fullWidth && isDark ? 'surface' : undefined)}
              rightAccessory={sort || advancedAction ? (
                <View style={styles.searchActions}>
                  {sort && (
                    <IconActionButton
                      icon="sort"
                      size={SEARCH_ACTION_SIZE}
                      iconSize={IconSize.sm}
                      tone={sort.active ? 'primary' : 'neutral'}
                      accessibilityLabel={`排序方式，当前${sort.label}`}
                      onPress={sort.onPress}
                    />
                  )}
                  {advancedAction?.button}
                </View>
              ) : undefined}
            />
          );
          const header = !hasQuickRow && bulkEntry ? (
            <View style={styles.searchRow}>
              <View style={styles.searchField}>{searchBar}</View>
              {bulkEntry}
            </View>
          ) : searchBar;
          return fullWidth ? <View style={styles.rowInset}>{header}</View> : header;
        }}
      />
      {statusTabs && (
        <View style={[styles.statusRow, fullWidth && statusTabs.scrollable && styles.rowInset]}>
          <StatusTabs<StatusKey>
            density="compact"
            variant={fullWidth ? 'segment' : undefined}
            {...statusTabs}
          />
        </View>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: Spacing.md,
  },
  fullWidth: {
    alignSelf: 'stretch',
    paddingVertical: Spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowInset: {
    paddingHorizontal: Spacing.sm,
  },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  searchField: {
    flex: 1,
    minWidth: 0,
  },
  statusRow: {
    marginTop: Spacing.xs,
  },
});
