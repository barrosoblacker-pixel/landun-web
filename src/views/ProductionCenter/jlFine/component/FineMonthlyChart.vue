<template>
  <section class="min-w-0 min-h-0 h-full bg-white rounded-12px p-16px flex flex-col">
    <div class="h-32px flex items-start justify-between">
      <div class="text-14px leading-22px font-600 text-[#1f2633]">月度罚款统计</div>
      <el-select v-model="currentYear" class="!w-120px" size="default" :clearable="false" @change="handleYearChange">
        <el-option v-for="year in years" :key="year" :label="year" :value="year" />
      </el-select>
    </div>
    <div ref="chartRef" class="min-h-0 flex-1 w-full"></div>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  year: {
    type: [String, Number],
    default: '2025',
  },
  years: {
    type: Array,
    default: () => ['2025'],
  },
  chartData: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['year-change']);

const chartRef = ref(null);
const currentYear = ref(String(props.year));
let chartInstance = null;
let resizeObserver = null;

const years = computed(() => props.years.map((item) => String(item)));
const monthList = computed(() => Array.from({ length: 12 }, (_, index) => `${currentYear.value}-${String(index + 1).padStart(2, '0')}`));
const normalizeMonth = (value) => {
  const month = String(value ?? '').match(/\d{4}-\d{2}/)?.[0];
  return monthList.value.includes(month) ? month : '';
};
// 接口可能返回同月多条或日期粒度数据，这里按月份聚合并补齐 12 个月，避免坐标轴被重复数据挤乱。
const normalizedChartData = computed(() => {
  const monthMap = new Map(
    monthList.value.map((yearMonth) => [
      yearMonth,
      {
        yearMonth,
        penaltyTotal: 0,
        penaltyOrgMap: new Map(),
      },
    ])
  );

  props.chartData.forEach((item) => {
    const yearMonth = normalizeMonth(item.yearMonth ?? item.penaltyDate ?? item.createTime);
    if (!yearMonth) return;

    const monthData = monthMap.get(yearMonth);
    const penaltyOrgList = item.penaltyOrgList ?? [];
    const orgTotal = penaltyOrgList.reduce((total, orgItem) => total + Number(orgItem.penaltyAmount ?? 0), 0);
    const penaltyTotal = Number(item.penaltyTotal ?? orgTotal);
    monthData.penaltyTotal += penaltyTotal;

    if (penaltyOrgList.length) {
      penaltyOrgList.forEach((orgItem) => {
        const orgCode = orgItem.orgCode || '未知标段';
        const currentAmount = monthData.penaltyOrgMap.get(orgCode) ?? 0;
        monthData.penaltyOrgMap.set(orgCode, currentAmount + Number(orgItem.penaltyAmount ?? 0));
      });
      return;
    }

    if (penaltyTotal > 0) {
      const currentAmount = monthData.penaltyOrgMap.get('合计') ?? 0;
      monthData.penaltyOrgMap.set('合计', currentAmount + penaltyTotal);
    }
  });

  return monthList.value.map((yearMonth) => {
    const monthData = monthMap.get(yearMonth);
    return {
      yearMonth,
      penaltyTotal: monthData.penaltyTotal,
      penaltyOrgList: Array.from(monthData.penaltyOrgMap, ([orgCode, penaltyAmount]) => ({ orgCode, penaltyAmount })),
    };
  });
});
const months = computed(() => normalizedChartData.value.map((item) => item.yearMonth));
// 标段号来自每个月的 penaltyOrgList，数量不固定，所以需要动态生成图例和 series。
const orgCodes = computed(() => {
  const codeSet = new Set();
  normalizedChartData.value.forEach((monthItem) => {
    monthItem.penaltyOrgList.forEach((orgItem) => codeSet.add(orgItem.orgCode));
  });
  return Array.from(codeSet);
});
const seriesColors = ['#27aef2', '#ff9b45', '#39c985', '#7b61ff', '#f06a6a', '#00bcd4'];
const maxPenaltyTotal = computed(() => Math.max(40, ...normalizedChartData.value.map((item) => item.penaltyTotal)));
const yAxisMax = computed(() => Math.ceil(maxPenaltyTotal.value / 10) * 10);
// 每个标段一个堆叠柱系列；某个月没有该标段时补 0，保证月份对齐。
const chartSeries = computed(() =>
  orgCodes.value.map((orgCode, index) => ({
    name: orgCode,
    type: 'bar',
    stack: 'fine',
    barWidth: 32,
    data: normalizedChartData.value.map((monthItem) => {
      const orgItem = monthItem.penaltyOrgList.find((item) => item.orgCode === orgCode);
      return orgItem?.penaltyAmount ?? 0;
    }),
    itemStyle: { color: seriesColors[index % seriesColors.length] },
  }))
);

const initChart = () => {
  if (!chartRef.value) return;
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }

  chartInstance.setOption(
    {
      color: seriesColors,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#fff',
        borderWidth: 0,
        padding: [12, 14],
        textStyle: { color: '#606775', fontSize: 12 },
        extraCssText: 'box-shadow: 0 4px 18px rgba(21, 34, 50, 0.12); border-radius: 10px;',
        formatter(params) {
          // tooltip 追加 penaltyTotal，便于核对当月所有标段罚款总和。
          const monthData = normalizedChartData.value[params?.[0]?.dataIndex] ?? {};
          const detailRows = params
            .filter((item) => Number(item.value) > 0)
            .map((item) => `${item.marker}${item.seriesName}：${item.value}元`)
            .join('<br/>');
          if (!detailRows) return `${monthData.yearMonth ?? ''}<br/>罚款总和：0元`;
          return `${monthData.yearMonth ?? ''}<br/>${detailRows}<br/>罚款总和：${monthData.penaltyTotal ?? 0}元`;
        },
      },
      legend: {
        data: orgCodes.value,
        top: 0,
        left: 'center',
        itemWidth: 6,
        itemHeight: 6,
        itemGap: 44,
        textStyle: { color: '#7a8290', fontSize: 12 },
      },
      grid: {
        top: 36,
        left: 16,
        right: 16,
        bottom: 6,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: months.value,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#d4d8df' } },
        axisLabel: { color: '#4f5662', fontSize: 12 },
      },
      yAxis: {
        type: 'value',
        name: '元',
        nameLocation: 'start',
        nameGap: 14,
        min: 0,
        max: yAxisMax.value,
        splitNumber: 4,
        axisLabel: { color: '#5f6672', fontSize: 12 },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: '#e8ebf0',
            type: 'dashed',
          },
        },
        nameTextStyle: { color: '#5f6672', fontSize: 12, align: 'left' },
      },
      series: chartSeries.value,
    },
    true
  );
};

const resizeChart = () => {
  chartInstance?.resize();
};

const handleYearChange = (year) => {
  emit('year-change', year);
};

watch(
  () => props.year,
  (year) => {
    currentYear.value = String(year);
  }
);

watch(
  () => props.chartData,
  () => {
    nextTick(() => initChart());
  },
  { deep: true }
);

onMounted(() => {
  nextTick(() => {
    initChart();
    // 卡片宽度会跟随页面布局变化，使用 ResizeObserver 保证图表自适应。
    resizeObserver = new ResizeObserver(resizeChart);
    resizeObserver.observe(chartRef.value);
    window.addEventListener('resize', resizeChart);
  });
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  window.removeEventListener('resize', resizeChart);
  chartInstance?.dispose();
  chartInstance = null;
});
</script>

<style lang="scss" scoped></style>
