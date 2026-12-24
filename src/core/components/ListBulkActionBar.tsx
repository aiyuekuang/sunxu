import { useRef, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { ActionButton, type ActionButtonIconName } from './ActionButton';
import { ActionMenu } from './ActionMenu';
import { AppText } from './AppText';
import { FontSize, MIN_TOUCH_TARGET, MIN_TOUCH_TARGET_ANDROID, Spacing, Typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { toast } from '../toast';

/** Host-owned selection. queryKey identifies the applied query, including its scope. */
export type ListBulkSelectionValue<Key> =
  | { mode: 'explicit'; keys: readonly Key[] }
  | { mode: 'all-matching'; queryKey: string; excludedKeys: readonly Key[] };

/** Transport contract. Filters are supplied and validated by the host and server. */
export type ListBulkRequestSelection<Filters> =
  | { mode: 'explicit'; ids: string[] }
  | { mode: 'all-matching'; filters: Filters; excludedIds: string[] };

/** Stable identity for the applied, unpaginated JSON query. */
export function createListBulkQueryKey(filters: unknown): string {
  const key = JSON.stringify(filters, (_name, value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
      : value);
  if (key === undefined) throw new Error('批量筛选条件必须可序列化');
  return key;
}

/** Convert UI state only when it still belongs to the applied query. */
export function toListBulkRequestSelection<Filters>(
  selection: ListBulkSelectionValue<string>,
  filters: Filters,
): ListBulkRequestSelection<Filters> {
  if (selection.mode === 'explicit') return { mode: 'explicit', ids: [...new Set(selection.keys)] };
  if (selection.queryKey !== createListBulkQueryKey(filters)) {
    throw new Error('筛选条件已变化，请重新选择');
  }
  return { mode: 'all-matching', filters, excludedIds: [...new Set(selection.excludedKeys)] };
}

/** In all-matching mode, key must belong to the identified query. */
export function isListBulkSelected<Key>(selection: ListBulkSelectionValue<Key>, key: Key): boolean {
  return selection.mode === 'explicit'
    ? selection.keys.includes(key)
    : !selection.excludedKeys.includes(key);
}

export function setListBulkItem<Key>(
  selection: ListBulkSelectionValue<Key>,
  key: Key,
  checked: boolean,
): ListBulkSelectionValue<Key> {
  return setListBulkPage(selection, [key], checked);
}

/** pageKeys must contain only selectable keys from the current query page. */
export function setListBulkPage<Key>(
  selection: ListBulkSelectionValue<Key>,
  pageKeys: readonly Key[],
  checked: boolean,
): ListBulkSelectionValue<Key> {
  const keys = new Set(selection.mode === 'explicit' ? selection.keys : selection.excludedKeys);
  const add = selection.mode === 'explicit' ? checked : !checked;
  for (const key of pageKeys) {
    if (add) keys.add(key);
    else keys.delete(key);
  }
  return selection.mode === 'explicit'
    ? { mode: 'explicit', keys: [...keys] }
    : { ...selection, excludedKeys: [...keys] };
}

export type ListBulkSelection =
  | {
      /** Explicit selection, optionally retained across pages by the host. */
      scope: 'page';
      selectedCount: number;
      selectableCount: number;
      /** Required when explicit selections can be retained across pages. */
      selectedOnPageCount?: number;
      /** Total selectable records in the current query; omit if unsupported or unknown. */
      matchingCount?: number;
    }
  | {
      /** The host represents all matching results, usually with a query token and exclusions. */
      scope: 'all-matching';
      selectedCount: number;
      matchingCount: number;
      selectedOnPageCount: number;
      selectableOnPageCount: number;
    };

export type ListBulkActionTone = 'primary' | 'neutral' | 'danger';

/** Data-only action definition. Business behavior and authorization stay with the host. */
export interface ListBulkActionDescriptor {
  id: string;
  label: string;
  icon?: ActionButtonIconName;
  tone?: ListBulkActionTone;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}

export interface ListBulkActionSet {
  /** The one action that stays visible. */
  primary?: ListBulkActionDescriptor;
  /** Lower-frequency actions shown in the shared overflow menu. */
  overflow?: readonly ListBulkActionDescriptor[];
}

export interface ListBulkActionBarProps {
  selection: ListBulkSelection;
  actions: ListBulkActionSet;
  /** Scope name for the displayed selection unit. Use “已加载” for an infinite list. */
  pageLabel?: string;
  /** Set the checked state for the current page; this does not change query scope. */
  onTogglePageSelection: (checked: boolean) => void;
  /** Optional host-supported transition from page IDs to all matching query results. */
  onSelectAllResults?: (matchingCount: number) => void;
  /** Select all matching results when their selectable count is not yet known. */
  onSelectAllMatching?: () => void;
  /** Exit selection mode and clear or otherwise reconcile host-owned selection state. */
  onExitSelection: () => void;
  onActionPress: (action: ListBulkActionDescriptor) => void | Promise<void>;
  onActionError?: (error: unknown, action: ListBulkActionDescriptor) => void | Promise<void>;
  /** Externally managed busy state, in addition to the bar's duplicate-submit guard. */
  busy?: boolean;
  testID?: string;
}

/**
 * @sunxu-component shared
 * Selection summary and list-level bulk actions for a ListScreenContainer.
 * The host owns selection IDs, permissions, API requests and result handling.
 */
export function ListBulkActionBar({
  selection,
  actions,
  pageLabel = '本页',
  onTogglePageSelection,
  onSelectAllResults,
  onSelectAllMatching,
  onExitSelection,
  onActionPress,
  onActionError,
  busy = false,
  testID,
}: ListBulkActionBarProps) {
  const { colors } = useTheme();
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const runningRef = useRef(false);
  const internalBusy = busyActionId !== null;
  const actionDescriptors = [actions.primary, ...(actions.overflow ?? [])].filter(
    (action): action is ListBulkActionDescriptor => Boolean(action),
  );
  const actionLoading = actionDescriptors.some((action) => action.loading);
  const unavailable = busy || internalBusy || actionLoading;
  const selectedCount = Math.max(0, selection.selectedCount);
  const selectableOnPage = Math.max(
    0,
    selection.scope === 'page' ? selection.selectableCount : selection.selectableOnPageCount,
  );
  const selectedOnPage = Math.min(
    selectableOnPage,
    Math.max(0, selection.scope === 'page'
      ? selection.selectedOnPageCount ?? selection.selectedCount
      : selection.selectedOnPageCount),
  );
  const pageChecked = selectableOnPage > 0 && selectedOnPage === selectableOnPage;
  const pageMixed = selectedOnPage > 0 && !pageChecked;
  const matchingCount = selection.matchingCount;
  const selectionLabel = selection.scope === 'page'
    ? selectedCount > selectedOnPage ? '含其他页' : pageLabel === '本页' ? '当前页' : pageLabel
    : `筛选结果 · 共 ${matchingCount} 项`;
  const canSelectAllResults =
    selection.scope === 'page' &&
    pageChecked &&
    (matchingCount === undefined ? Boolean(onSelectAllMatching) : matchingCount > selectableOnPage) &&
    Boolean(onSelectAllMatching || onSelectAllResults);

  const reportError = async (error: unknown, action: ListBulkActionDescriptor) => {
    if (!onActionError) {
      console.error(`[Sunxu] List bulk action "${action.id}" failed`, error);
      toast.error('操作未完成，请刷新核对后重试');
      return;
    }
    try {
      await onActionError(error, action);
    } catch (reportErrorValue) {
      console.error(`[Sunxu] List bulk action error handler failed for "${action.id}"`, reportErrorValue);
      toast.error('操作未完成，请刷新核对后重试');
    }
  };

  const runAction = async (action: ListBulkActionDescriptor) => {
    if (runningRef.current || unavailable || action.disabled || action.loading || selectedCount === 0) return;
    runningRef.current = true;
    setBusyActionId(action.id);
    try {
      await onActionPress(action);
    } catch (error) {
      await reportError(error, action);
    } finally {
      runningRef.current = false;
      setBusyActionId(null);
    }
  };

  const overflowActions = (actions.overflow ?? []).map((action) => ({
    id: action.id,
    label: action.label,
    icon: action.icon,
    disabled: unavailable || action.disabled || action.loading || selectedCount === 0,
    destructive: action.tone === 'danger',
    onPress: () => runAction(action),
  }));

  return (
    <View
      testID={testID}
      accessibilityLabel="列表批量操作"
      style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}
    >
      <View style={styles.layout}>
        <View style={styles.summaryRow}>
          <View style={styles.summary}>
            <AppText accessibilityLiveRegion="polite" style={[styles.count, { color: colors.text }]}>
              已选 {selectedCount} 项
            </AppText>
            <AppText style={[styles.scope, { color: colors.textSecondary }]}>{selectionLabel}</AppText>
            {busy || internalBusy ? (
              <AppText accessibilityLiveRegion="polite" style={[styles.busyLabel, { color: colors.textSecondary }]}>
                正在执行
              </AppText>
            ) : null}
          </View>
          <ActionButton
            variant="text"
            size="sm"
            textColor={colors.textSecondary}
            disabled={unavailable}
            accessibilityLabel="退出选择模式"
            testID={testID ? `${testID}-exit` : undefined}
            onPress={onExitSelection}
          >
            退出选择
          </ActionButton>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel={`选择${pageLabel} ${selectableOnPage} 项`}
            accessibilityHint={pageChecked ? `取消选择${pageLabel}记录` : `选择${pageLabel}可操作的记录`}
            accessibilityState={{ checked: pageMixed ? 'mixed' : pageChecked, disabled: unavailable || selectableOnPage === 0 }}
            aria-checked={pageMixed ? 'mixed' : pageChecked}
            aria-disabled={unavailable || selectableOnPage === 0}
            disabled={unavailable || selectableOnPage === 0}
            onPress={() => onTogglePageSelection(!pageChecked)}
            style={({ pressed }) => [
              styles.pageToggle,
              { opacity: unavailable || selectableOnPage === 0 ? 0.45 : pressed ? 0.72 : 1 },
            ]}
          >
            <MaterialCommunityIcons
              name={pageMixed ? 'minus-box-outline' : pageChecked ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={20}
              color={pageChecked || pageMixed ? colors.primary : colors.textTertiary}
              accessible={false}
            />
            <AppText style={[styles.pageToggleLabel, { color: colors.textSecondary }]}>{`全选${pageLabel}`}</AppText>
          </Pressable>

          <View style={styles.actions}>
            {actions.primary ? (
              <ActionButton
                variant={actions.primary.tone === 'danger' ? 'danger' : actions.primary.tone === 'neutral' ? 'secondary' : 'primary'}
                size="md"
                icon={actions.primary.icon}
                disabled={unavailable || actions.primary.disabled || selectedCount === 0}
                loading={actions.primary.loading || busyActionId === actions.primary.id}
                accessibilityLabel={actions.primary.accessibilityLabel ?? actions.primary.label}
                testID={testID ? `${testID}-primary-action` : undefined}
                onPress={() => void runAction(actions.primary!)}
              >
                {actions.primary.label}
              </ActionButton>
            ) : null}
            {overflowActions.length > 0 ? (
              <ActionMenu
                actions={overflowActions}
                triggerLabel="更多批量操作"
                triggerText="更多"
                disabled={unavailable || selectedCount === 0}
                title="更多批量操作"
                triggerStyle={styles.overflowTrigger}
                testID={testID ? `${testID}-overflow` : undefined}
              />
            ) : null}
          </View>
        </View>

        {canSelectAllResults ? (
          <ActionButton
            variant="text"
            size="sm"
            style={styles.expandScope}
            textColor={colors.primary}
            disabled={unavailable}
            accessibilityLabel={matchingCount === undefined ? '选择全部筛选结果' : `选择全部筛选结果，共 ${matchingCount} 项`}
            onPress={() => {
              if (onSelectAllMatching) onSelectAllMatching();
              else if (matchingCount !== undefined) onSelectAllResults?.(matchingCount);
            }}
          >
            {matchingCount === undefined ? '选择全部筛选结果' : `选择全部 ${matchingCount} 项`}
          </ActionButton>
        ) : null}
      </View>
    </View>
  );
}

const MIN_PAGE_TARGET = Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  layout: { gap: Spacing.xs },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    minHeight: Platform.OS === 'android' ? MIN_TOUCH_TARGET_ANDROID : MIN_TOUCH_TARGET,
  },
  summary: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.xs,
  },
  count: { ...Typography.bodyMedium },
  scope: { fontSize: FontSize.sm },
  busyLabel: { fontSize: FontSize.sm },
  controlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: Spacing.sm,
    rowGap: Spacing.xs,
  },
  pageToggle: {
    minHeight: MIN_PAGE_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    flexShrink: 1,
  },
  pageToggleLabel: { fontSize: FontSize.sm },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginLeft: 'auto',
    flexShrink: 0,
  },
  overflowTrigger: { minHeight: MIN_PAGE_TARGET, justifyContent: 'center' },
  expandScope: { alignSelf: 'flex-start', marginLeft: Spacing.xs },
});
