import { Platform, StyleSheet, View } from 'react-native';
import {
  IconSize,
  MIN_TOUCH_TARGET,
  MIN_TOUCH_TARGET_ANDROID,
  Spacing,
} from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { FilterActionButton } from './FilterActionButton';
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
  /** The host owns the current keyword and search timing. */
  search: Omit<SearchBarProps, 'rightAccessory'>;
  /** The host supplies the current sort label and opens the sort sheet. */
  sort?: {
    label: string;
    onPress: () => void;
    active?: boolean;
  };
  /** The toolbar owns search actions; FilterBar owns quick and advanced conditions. */
  filter: FilterBarProps<Registry> & { hideAdvancedButton?: never; renderHeader?: never };
  /** Optional result segments distinct from the quick and advanced filter fields. */
  statusTabs?: StatusTabsProps<StatusKey>;
}

/** Compact list toolbar with search actions preceding the quick filters and result segments. */
export function ListFilterToolbar<
  Registry extends FilterRendererRegistry = Record<never, never>,
  StatusKey extends string = string,
>({
  search,
  sort,
  filter,
  statusTabs,
}: ListFilterToolbarProps<Registry, StatusKey>) {
  const { colors } = useTheme();

  return (
    <SectionCard style={[styles.surface, { backgroundColor: colors.background }]}>
      <FilterBar<Registry>
        {...filter}
        renderHeader={(advancedAction) => (
          <SearchBar
            {...search}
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
                {advancedAction && (
                  <FilterActionButton
                    iconOnly
                    size="compact"
                    appearance="plain"
                    count={advancedAction.count}
                    onPress={advancedAction.onPress}
                    accessibilityLabel={advancedAction.count > 0
                      ? `高级筛选，${advancedAction.count}项已选`
                      : '打开高级筛选'}
                  />
                )}
              </View>
            ) : undefined}
          />
        )}
      />
      {statusTabs && (
        <View style={styles.statusRow}>
          <StatusTabs<StatusKey> density="compact" {...statusTabs} />
        </View>
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  surface: {
    paddingHorizontal: Spacing.md,
  },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  statusRow: {
    marginTop: Spacing.xs,
  },
});
