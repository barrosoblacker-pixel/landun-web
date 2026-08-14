import { watch, ref } from 'vue';
import type { Ref } from 'vue';

interface PeriodConfig {
  name: string;
  label: string;
  min: number;
  next: string | null;
}

// 时间周期配置
const PERIOD_CONFIG: PeriodConfig[] = [
  {
    name: 'thirtyDays',
    label: '30日',
    min: 0,
    next: 'sevenDays', // 下一个更小周期
  },
  {
    name: 'sevenDays',
    label: '7日',
    min: 0,
    next: 'daily',
  },
  {
    name: 'daily',
    label: '单日',
    min: 0,
    next: null,
  },
];

type MinMaxValues = Record<string, Ref<number>>;

export function useInputLimitFlow(limits: Record<string, Ref<number>>, enabledFlags: Record<string, Ref<boolean>>) {
  // 初始化min/max值
  const minValues = PERIOD_CONFIG.reduce<MinMaxValues>((acc, period) => {
    acc[period.name] = ref(period.min);
    return acc;
  }, {} as MinMaxValues);

  const maxValues = PERIOD_CONFIG.reduce<MinMaxValues>((acc, period) => {
    acc[period.name] = ref(Infinity);
    return acc;
  }, {} as MinMaxValues);

  // 合并监听数值和开关状态变化
  const stopWatcher = watch(
    [...Object.values(limits), ...Object.values(enabledFlags)],
    () => {
      PERIOD_CONFIG.forEach((period, index) => {
        const { name } = period;

        // 跳过未启用的项或值为undefined的项
        if (!enabledFlags[name].value || limits[name].value === undefined) {
          maxValues[name].value = Infinity;
          return;
        }

        // 设置max值（受上一个启用的更大周期限制）
        let maxLimit = Infinity;
        for (let i = index - 1; i >= 0; i--) {
          const prevPeriod = PERIOD_CONFIG[i];
          if (enabledFlags[prevPeriod.name].value && limits[prevPeriod.name].value !== undefined) {
            maxLimit = limits[prevPeriod.name].value;
            break;
          }
        }
        maxValues[name].value = maxLimit;

        // 设置min值（受下一个启用的更小周期限制）
        let minLimit = period.min;
        if (period.next && enabledFlags[period.next].value && limits[period.next].value !== undefined) {
          minLimit = Math.max(minLimit, limits[period.next].value);
        }
        minValues[name].value = minLimit;
      });
    },
    { immediate: true }
  );

  return {
    stop: stopWatcher,
    minValues,
    maxValues,
  };
}
