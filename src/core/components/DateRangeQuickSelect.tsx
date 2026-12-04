import dayjs, { type Dayjs } from 'dayjs';
import { View } from 'react-native';
import { filterOptionStyles } from './FilterOptionStyles';
import { SelectableChip } from './SelectableChip';

export type DateRangeValue = [startDate: string, endDate: string];

export interface DateRangePreset {
  key: string;
  label: string;
  getRange: (referenceDay?: Dayjs) => DateRangeValue;
}

export const defaultDateRangePresets = [
  { key: 'today', label: '今天', getRange: (day = dayjs()) => range(day, day) },
  {
    key: 'yesterday',
    label: '昨天',
    getRange: (day = dayjs()) => {
      const yesterday = day.subtract(1, 'day');
      return range(yesterday, yesterday);
    },
  },
  {
    key: 'this-week',
    label: '本周',
    getRange: (day = dayjs()) => {
      const start = mondayOf(day);
      return range(start, start.add(6, 'day'));
    },
  },
  {
    key: 'last-week',
    label: '上周',
    getRange: (day = dayjs()) => {
      const start = mondayOf(day.subtract(7, 'day'));
      return range(start, start.add(6, 'day'));
    },
  },
  {
    key: 'last-7-days',
    label: '近7天',
    getRange: (day = dayjs()) => range(day.subtract(6, 'day'), day),
  },
  {
    key: 'last-30-days',
    label: '近30天',
    getRange: (day = dayjs()) => range(day.subtract(29, 'day'), day),
  },
  {
    key: 'this-month',
    label: '本月',
    getRange: (day = dayjs()) => range(day.startOf('month'), day.endOf('month')),
  },
  {
    key: 'last-month',
    label: '上月',
    getRange: (day = dayjs()) => {
      const start = day.subtract(1, 'month').startOf('month');
      return range(start, start.endOf('month'));
    },
  },
  {
    key: 'this-year',
    label: '本年度',
    getRange: (day = dayjs()) => range(day.startOf('year'), day),
  },
] as const satisfies readonly DateRangePreset[];

export interface DateRangeQuickSelectProps {
  onSelect: (value: DateRangeValue, presetKey: string) => void;
  /** 当前区间，用于高亮命中的快捷选项 */
  value?: [string | undefined, string | undefined];
  /** Defaults to the shared calendar periods. An empty list hides the shortcuts. */
  presets?: readonly DateRangePreset[];
  /** `undefined` matches by dates; `null` represents a manually entered range. */
  selectedPresetKey?: string | null;
  disabled?: boolean;
}

/** Apply a common date period to a start/end date pair. */
export function DateRangeQuickSelect({
  onSelect,
  value,
  presets = defaultDateRangePresets,
  selectedPresetKey,
  disabled = false,
}: DateRangeQuickSelectProps) {
  if (presets.length === 0) return null;

  return (
    <View style={filterOptionStyles.group} accessibilityLabel="日期范围快捷选择">
      {presets.map((preset) => {
        const [start, end] = preset.getRange();
        const isSelected = selectedPresetKey === undefined
          ? value?.[0] === start && value[1] === end
          : selectedPresetKey === preset.key;
        return (
          <SelectableChip
            key={preset.key}
            label={preset.label}
            selected={isSelected}
            accessibilityLabel={`选择${preset.label}`}
            disabled={disabled}
            onPress={() => onSelect([start, end], preset.key)}
            size="sm"
            style={filterOptionStyles.chip}
          />
        );
      })}
    </View>
  );
}

function range(start: Dayjs, end: Dayjs): DateRangeValue {
  return [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')];
}

function mondayOf(date: Dayjs): Dayjs {
  const offset = (date.day() + 6) % 7;
  return date.subtract(offset, 'day').startOf('day');
}
