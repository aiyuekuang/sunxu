import { Ionicons } from '@expo/vector-icons';
import type React from 'react';
import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Platform, useWindowDimensions } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { runActionSafely } from '../utils/run-action';
import { ActionMenu } from './ActionMenu';
import { ActionButton } from './ActionButton';
import { IconActionButton } from './IconActionButton';
import { ListCard, type ListCardActionTone, type ListCardProps } from './ListCard';
import { SwipeableRow, type SwipeAction } from './SwipeableRow';

export interface ListRecordAction {
  /** Stable, unique within the record. */
  id: string;
  label: string;
  /** Higher values appear first. Equal values retain declaration order. */
  priority: number;
  icon: keyof typeof Ionicons.glyphMap;
  /** Compact visible label for inline or swipe presentation. The full label remains the accessible name. */
  shortLabel?: string;
  /** Earliest allowed location. Defaults to visible. */
  minPlacement?: 'visible' | 'swipe' | 'overflow';
  tone?: ListCardActionTone;
  disabled?: boolean;
  loading?: boolean;
  onPress: () => void | Promise<void>;
}

export interface ListActionLimits {
  /** Visible actions, from 0 to 3. Defaults to 3. */
  visible?: number;
  /** Actions revealed by swiping. Defaults to 2. */
  swipe?: number;
}

/** Allocate by priority without mutating the caller's actions. */
export function distributeListActions(actions: readonly ListRecordAction[], limits: ListActionLimits = {}) {
  const count = (value: number | undefined, fallback: number) =>
    value === undefined || !Number.isFinite(value) ? fallback : Math.max(0, Math.floor(value));
  const visibleCount = Math.min(3, count(limits.visible, 3));
  const swipeCount = count(limits.swipe, 2);
  const sorted = actions.map((action, index) => ({ action, index }))
    .sort((a, b) => {
      const priority = (value: number) => Number.isFinite(value) ? value : 0;
      return priority(b.action.priority) - priority(a.action.priority) || a.index - b.index;
    })
    .map(({ action }) => action);
  const placement: Record<'visible' | 'swipe' | 'overflow', ListRecordAction[]> = {
    visible: [], swipe: [], overflow: [],
  };
  for (const action of sorted) {
    if ((!action.minPlacement || action.minPlacement === 'visible') && placement.visible.length < visibleCount) {
      placement.visible.push(action);
    } else if (action.minPlacement !== 'overflow' && placement.swipe.length < swipeCount) {
      placement.swipe.push(action);
    } else {
      placement.overflow.push(action);
    }
  }
  return placement;
}

// Share one native subscription across list rows.
let screenReaderEnabled = false;
let screenReaderSubscription: ReturnType<typeof AccessibilityInfo.addEventListener> | undefined;
const screenReaderListeners = new Set<() => void>();
const updateScreenReader = (enabled: boolean) => {
  if (screenReaderEnabled === enabled) return;
  screenReaderEnabled = enabled;
  screenReaderListeners.forEach((listener) => listener());
};
const subscribeScreenReader = (listener: () => void) => {
  if (Platform.OS === 'web') return () => {};
  screenReaderListeners.add(listener);
  if (!screenReaderSubscription) {
    screenReaderSubscription = AccessibilityInfo.addEventListener('screenReaderChanged', updateScreenReader);
    const subscription = screenReaderSubscription;
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (screenReaderSubscription === subscription) updateScreenReader(enabled);
    }).catch(() => {});
  }
  return () => {
    screenReaderListeners.delete(listener);
    if (!screenReaderListeners.size) {
      screenReaderSubscription?.remove();
      screenReaderSubscription = undefined;
    }
  };
};
const getScreenReaderSnapshot = () => Platform.OS === 'web' || screenReaderEnabled;
const getServerScreenReaderSnapshot = () => false;

export interface ListActionCardProps extends Omit<ListCardProps, 'trailingAction'> {
  actions: readonly ListRecordAction[];
  /** Receives failures from visible, swipe and overflow actions. */
  onActionError?: (error: unknown, action: ListRecordAction) => void | Promise<void>;
  actionLimits?: ListActionLimits;
  overflowTitle?: string;
  /** Place a single short action beside the content when space permits. */
  singleActionDisplay?: 'icon' | 'text' | 'footer';
}

/**
 * Record actions are shown in priority order, then revealed by swipe, then in
 * an overflow menu. The host owns availability and business effects. Provide
 * a non-gesture route to swipe actions in the record detail.
 */
export function ListActionCard({ actions, actionLimits, overflowTitle, onActionError, singleActionDisplay = 'footer', children, ...cardProps }: ListActionCardProps) {
  const { colors } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  // Keep the segmented row on one line as the available width or text size changes.
  const visibleLimit = Math.min(actionLimits?.visible ?? 3,
    width / fontScale < 300 ? 1 : width / fontScale < 360 ? 2 : 3);
  const allocation = distributeListActions(actions, { ...actionLimits, visible: visibleLimit });
  const selectionActive = Boolean(cardProps.selection);
  const visible = selectionActive ? [] : allocation.visible;
  const swipe = selectionActive ? [] : allocation.swipe;
  const overflow = selectionActive ? [] : allocation.overflow;
  const needsAlternative = useSyncExternalStore(
    subscribeScreenReader,
    getScreenReaderSnapshot, getServerScreenReaderSnapshot,
  );
  // Web and screen-reader users need a non-gesture route to every swipe action.
  const swipeItems = needsAlternative ? [] : swipe;
  const menuItems = needsAlternative ? [...swipe, ...overflow] : overflow;
  const toneColor = (tone?: ListCardActionTone) => {
    switch (tone) {
      case 'neutral': return colors.textSecondary;
      case 'success': return colors.success;
      case 'warning': return colors.warning;
      case 'danger': return colors.error;
      default: return colors.primary;
    }
  };
  const swipeActions: SwipeAction[] = swipeItems.map((action) => ({
    id: action.id,
    accessibilityLabel: action.label,
    label: action.shortLabel ?? action.label,
    icon: action.icon,
    color: toneColor(action.tone),
    disabled: action.disabled,
    loading: action.loading,
    onPress: () => { void runActionSafely(action, onActionError); },
  }));
  const inlineLabel = visible[0]?.shortLabel?.trim() || visible[0]?.label;
  const inline = visible.length === 1 && menuItems.length === 0 &&
    (singleActionDisplay === 'icon' || (singleActionDisplay === 'text' && Boolean(inlineLabel) && Array.from(inlineLabel ?? '').length <= 6))
    ? visible[0] : undefined;
  const trailingAction = inline && singleActionDisplay === 'text' ? (
    <ActionButton variant="text" size="sm" textColor={toneColor(inline.tone)}
      disabled={inline.disabled} loading={inline.loading} accessibilityLabel={inline.label}
      onPress={() => { void runActionSafely(inline, onActionError); }}>
      {inlineLabel}
    </ActionButton>
  ) : inline ? (
    <IconActionButton
      icon={({ size, color }) => <Ionicons name={inline.icon} size={size} color={color} accessible={false} />}
      tone={inline.tone === 'danger' ? 'danger' : inline.tone === 'success' ? 'success' : inline.tone === 'warning' ? 'warning' : inline.tone === 'neutral' ? 'neutral' : 'primary'}
      accessibilityLabel={inline.label}
      disabled={inline.disabled}
      loading={inline.loading}
      onPress={() => { void runActionSafely(inline, onActionError); }}
    />
  ) : menuItems.length ? (
    <ActionMenu title={overflowTitle ?? '更多操作'} actions={menuItems.map((action) => ({
      id: action.id,
      label: action.label,
      disabled: action.disabled || action.loading,
      destructive: action.tone === 'danger',
      onPress: () => runActionSafely(action, onActionError),
    }))} />
  ) : undefined;

  const card = (
    <ListCard {...cardProps} trailingAction={trailingAction}>
      {children}
      {!inline && visible.length > 0 ? (
        <ListCard.Actions>
          {visible.map((action) => (
            <ListCard.Action key={action.id} tone={action.tone} disabled={action.disabled}
              loading={action.loading} accessibilityLabel={action.label}
              onPress={() => { void runActionSafely(action, onActionError); }}>
              {action.shortLabel?.trim() || action.label}
            </ListCard.Action>
          ))}
        </ListCard.Actions>
      ) : null}
    </ListCard>
  );
  return swipeActions.length ? <SwipeableRow rightActions={swipeActions}>{card}</SwipeableRow> : card;
}
