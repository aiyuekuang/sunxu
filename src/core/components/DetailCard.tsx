import { Ionicons } from '@expo/vector-icons';
import type React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { AppText as Text } from './AppText';
import { FontSize, IconSize, Radius, Shadow, Spacing } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { Icon, type IconName } from './Icon';

export interface DetailCardProps {
  title?: string;
  children?: React.ReactNode;
  /** Ordered, typed rows for repeated detail fields. Additional content may follow. */
  rows?: readonly DetailInfoRow[];
  /** 卡片外层布局样式；style 仍只作用于内容卡片。 */
  containerStyle?: ViewStyle;
  style?: ViewStyle;
  /** 不显示内边距（用于自定义内部布局） */
  noPadding?: boolean;
  /** 标题右侧自定义内容 */
  right?: React.ReactNode;
}

export function DetailCard({
  title,
  children,
  rows,
  containerStyle,
  style,
  noPadding,
  right,
}: DetailCardProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {title || right ? (
        <View style={styles.titleRow}>
          {title ? (
            <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
          ) : (
            <View />
          )}
          {right}
        </View>
      ) : null}
      <View
        style={[
          styles.card,
          Shadow.sm,
          { backgroundColor: colors.surface },
          noPadding ? null : styles.cardPadding,
          style,
        ]}
      >
        {rows?.map((row, index) => (
          <InfoRow key={row.id} {...row.props}
            last={index === rows.length - 1 && children == null} />
        ))}
        {children}
      </View>
    </View>
  );
}

export interface InfoRowProps {
  label: string;
  icon?: IconName;
  value?: string | number | null;
  /** Defaults to two lines. Pass 0 for full-length descriptions or addresses. */
  valueNumberOfLines?: number;
  /** Allow copying a read-only value. */
  valueSelectable?: boolean;
  /** 是否为最后一行（不显示底部分隔线） */
  last?: boolean;
  /** 右侧自定义渲染 */
  right?: React.ReactNode;
  /** 点击回调，有值时显示右侧箭头图标 */
  onPress?: () => void;
}

/** A stable row identity and the public properties of its display component. */
export interface DetailInfoRow {
  id: string;
  props: Omit<InfoRowProps, 'last'>;
}

export function InfoRow({
  label, icon, value, valueNumberOfLines = 2, valueSelectable, last, right, onPress,
}: InfoRowProps) {
  const { colors } = useTheme();
  const borderStyle = last
    ? null
    : { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border };

  const content = (
    <>
      <View style={styles.rowLabelGroup}>
        {icon ? <Icon name={icon} size={IconSize.sm} /> : null}
        <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      </View>
      {right ?? (
        <View style={styles.rowRight}>
          <Text
            style={[styles.rowValue, { color: onPress ? colors.primary : colors.text }]}
            numberOfLines={valueNumberOfLines}
            selectable={valueSelectable && !onPress}
          >
            {value ?? '-'}
          </Text>
          {onPress && <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />}
        </View>
      )}
    </>
  );

  const primaryRow = onPress ? (
    <Pressable style={[styles.row, borderStyle]} onPress={onPress}>
      {content}
    </Pressable>
  ) : (
    <View style={[styles.row, borderStyle]}>{content}</View>
  );

  return primaryRow;
}

export interface StatusTagProps {
  label: string;
  color: string;
  bg: string;
}

export function StatusTag({ label, color, bg }: StatusTagProps) {
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
    marginLeft: Spacing.xs,
    marginRight: Spacing.xs,
  },
  title: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  card: {
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  cardPadding: {
    padding: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 1,
    gap: Spacing.md,
  },
  rowLabel: {
    fontSize: FontSize.base,
    flexShrink: 1,
  },
  rowLabelGroup: {
    maxWidth: '45%',
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    minWidth: 0,
    gap: 2,
  },
  rowValue: {
    fontSize: FontSize.base,
    fontWeight: '500',
    textAlign: 'right',
    flexShrink: 1,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  tagText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
