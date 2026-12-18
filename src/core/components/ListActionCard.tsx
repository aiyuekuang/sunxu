import { Ionicons } from '@expo/vector-icons';
import type React from 'react';
import { useState } from 'react';
import { useTheme } from '../theme/useTheme';
import { ActionMenu } from './ActionMenu';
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
  shortLabel?: string;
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
  return {
    visible: sorted.slice(0, visibleCount),
    swipe: sorted.slice(visibleCount, visibleCount + swipeCount),
    overflow: sorted.slice(visibleCount + swipeCount),
  };
}

export interface ListActionCardProps extends Omit<ListCardProps, 'trailingAction'> {
  actions: readonly ListRecordAction[];
  actionLimits?: ListActionLimits;
  overflowTitle?: string;
}

/**
 * Record actions are shown in priority order, then revealed by swipe, then in
 * an overflow menu. The host owns availability and business effects. Provide
 * a non-gesture route to swipe actions in the record detail.
 */
export function ListActionCard({ actions, actionLimits, overflowTitle, children, ...cardProps }: ListActionCardProps) {
  const { colors } = useTheme();
  const { visible, swipe, overflow } = distributeListActions(actions, actionLimits);
  const toneColor = (tone?: ListCardActionTone) => {
    switch (tone) {
      case 'neutral': return colors.textSecondary;
      case 'success': return colors.success;
      case 'warning': return colors.warning;
      case 'danger': return colors.error;
      default: return colors.primary;
    }
  };
  const swipeActions: SwipeAction[] = swipe.map((action) => ({
    id: action.id,
    label: action.shortLabel ?? action.label,
    icon: action.icon,
    color: toneColor(action.tone),
    disabled: action.disabled,
    loading: action.loading,
    onPress: () => { void action.onPress(); },
  }));
  const inline = visible.length === 1 && overflow.length === 0 ? visible[0] : undefined;
  const trailingAction = inline ? (
    <IconActionButton
      icon={({ size, color }) => <Ionicons name={inline.icon} size={size} color={color} accessible={false} />}
      tone={inline.tone === 'danger' ? 'danger' : inline.tone === 'success' ? 'success' : inline.tone === 'warning' ? 'warning' : inline.tone === 'neutral' ? 'neutral' : 'primary'}
      accessibilityLabel={inline.label}
      disabled={inline.disabled}
      loading={inline.loading}
      onPress={() => { void inline.onPress(); }}
    />
  ) : overflow.length ? (
    <ActionMenu title={overflowTitle ?? '更多操作'} actions={overflow.map((action) => ({
      id: action.id,
      label: action.label,
      disabled: action.disabled || action.loading,
      destructive: action.tone === 'danger',
      onPress: action.onPress,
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
              onPress={() => { void action.onPress(); }}>
              {action.label}
            </ListCard.Action>
          ))}
        </ListCard.Actions>
      ) : null}
    </ListCard>
  );
  return swipeActions.length ? <SwipeableRow rightActions={swipeActions}>{card}</SwipeableRow> : card;
}
