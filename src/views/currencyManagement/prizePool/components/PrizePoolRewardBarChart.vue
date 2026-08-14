<template>
  <div class="h-[290px] border border-solid border-[#d8d8d8] rounded-[12px] px-18px py-14px box-border flex flex-col bg-white">
    <div class="relative flex items-center justify-center h-[32px] flex-shrink-0">
      <div class="text-16px font-700">奖励支出统计</div>
      <el-date-picker
        :clearable="false"
        style="width: 240px"
        v-model="dateRange"
        type="daterange"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        class="reward-date-picker absolute right-0"
        @change="handleDateChange" />
    </div>

    <div ref="chartRef" class="w-full flex-1 min-h-0"></div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import * as echarts from 'echarts';
import dayjs from 'dayjs';

const props = defineProps({
  categories: {
    type: Array,
    default: () => [],
  },
  hazardReportData: {
    type: Array,
    default: () => [29, 29, 20, 19, 29, 29, 29, 29, 29, 29],
  },
  onlineLearningData: {
    type: Array,
    default: () => [36, 36, 35, 36, 36, 36, 36, 36, 36, 36],
  },
});

const emit = defineEmits(['dateChange']);

const chartRef = ref(null);
const getRecentDateRange = () => {
  const endDate = dayjs();
  const startDate = endDate.subtract(9, 'day');
  return [startDate.format('YYYY-MM-DD'), endDate.format('YYYY-MM-DD')];
};

const dateRange = ref(getRecentDateRange());
let chartInstance = null;
let resizeObserver = null;

const generateDateLabels = (range) => {
  const [start, end] = range || [];
  if (!start || !end) return [];

  const startDate = dayjs(start);
  const endDate = dayjs(end);
  const dayCount = endDate.diff(startDate, 'day') + 1;

  if (!startDate.isValid() || !endDate.isValid() || dayCount <= 0) return [];

  return Array.from({ length: dayCount }, (_, index) => startDate.add(index, 'day').format('MM-DD'));
};

const displayCategories = computed(() => {
  // 未传入接口日期分类时，默认使用日期选择器的近 10 天生成 X 轴。
  return props.categories.length > 0 ? props.categories : generateDateLabels(dateRange.value);
});

const chartSeriesData = computed(() => ({
  // 统一把外部传入值转成数字，避免接口返回字符串时柱状图比例异常。
  hazardReport: props.hazardReportData.map((item) => Number(item) || 0),
  onlineLearning: props.onlineLearningData.map((item) => Number(item) || 0),
}));

// 按 1、2、2.5、5、10 这类常见刻度向上取整，让 y 轴间隔保持易读。
const getNiceInterval = (value) => {
  if (value <= 0) return 10;

  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;

  if (normalized <= 1) return magnitude;
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 2.5) return 2.5 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  return 10 * magnitude;
};

const yAxisConfig = computed(() => {
  const maxDataValue = Math.max(0, ...chartSeriesData.value.hazardReport, ...chartSeriesData.value.onlineLearning);
  // 保留原始 40 的低值兜底，同时在数据变大时动态抬高坐标轴上限。
  const yAxisMaxBase = Math.max(maxDataValue, 40);
  const interval = getNiceInterval(yAxisMaxBase / 4);

  return {
    max: Math.ceil(yAxisMaxBase / interval) * interval,
    interval,
  };
});

const getChartOption = () => ({
  color: ['#ff6699', '#ffc266'],
  tooltip: {
    trigger: 'axis',
    triggerOn: 'mousemove|click',
    confine: true,
    appendToBody: true,
    axisPointer: {
      type: 'shadow',
      shadowStyle: {
        color: 'rgba(0, 0, 0, 0.04)',
      },
    },
    backgroundColor: '#fff',
    borderColor: '#ebeef5',
    borderWidth: 1,
    textStyle: {
      color: '#555',
      fontSize: 13,
    },
    extraCssText: 'box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12); border-radius: 6px; padding: 10px 12px;',
    formatter: (params) => {
      // 鼠标放到任意一根柱子上时，展示同一日期下两类支出的值。
      const list = Array.isArray(params) ? params : [params];
      const onlineLearning = list.find((item) => item.seriesName === '在线学习')?.value ?? 0;
      const hazardReport = list.find((item) => item.seriesName === '隐患内部报告')?.value ?? 0;
      return `在线学习： ${onlineLearning}<br/>隐患内部报告： ${hazardReport}`;
    },
  },
  grid: {
    left: 36,
    right: 16,
    top: 26,
    bottom: 30,
  },
  xAxis: {
    type: 'category',
    data: displayCategories.value,
    axisTick: {
      show: false,
    },
    axisLine: {
      lineStyle: {
        color: '#dcdfe6',
      },
    },
    axisLabel: {
      color: '#666',
      fontSize: 12,
    },
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: yAxisConfig.value.max,
    interval: yAxisConfig.value.interval,
    axisLabel: {
      color: '#666',
      fontSize: 12,
    },
    splitLine: {
      lineStyle: {
        color: '#e5e5e5',
        type: 'dashed',
      },
    },
  },
  series: [
    {
      name: '隐患内部报告',
      type: 'bar',
      barWidth: 14,
      barGap: '45%',
      data: chartSeriesData.value.hazardReport,
      // emphasis: {
      //   focus: 'series',
      // },
    },
    {
      name: '在线学习',
      type: 'bar',
      barWidth: 14,
      data: chartSeriesData.value.onlineLearning,
      // emphasis: {
      //   focus: 'series',
      // },
    },
  ],
});

const renderChart = () => {
  if (!chartRef.value) return;

  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }

  chartInstance.setOption(getChartOption(), true);
};

const bindResize = () => {
  if (!chartRef.value) return;

  // 右侧图表宽度随页面内容区变化，监听容器尺寸后同步刷新 ECharts。
  resizeObserver = new ResizeObserver(() => {
    chartInstance?.resize();
  });
  resizeObserver.observe(chartRef.value);
};

const handleDateChange = (value) => {
  // 只负责把日期条件抛给父级，后续父级拿到日期后可调用接口刷新图表数据。
  emit('dateChange', value);
  renderChart();
};

onMounted(async () => {
  await nextTick();
  renderChart();
  bindResize();
});

watch(
  () => [displayCategories.value, props.hazardReportData, props.onlineLearningData],
  () => {
    renderChart();
  },
  { deep: true }
);

onUnmounted(() => {
  resizeObserver?.disconnect();
  chartInstance?.dispose();
});
</script>

<style lang="scss" scoped>
// :deep(.reward-date-picker.el-date-editor--daterange) {
//   width: 180px;
//   min-width: 180px;
// }

// :deep(.reward-date-picker .el-range-input) {
//   width: 48px;
//   font-size: 12px;
// }

// :deep(.reward-date-picker .el-range-separator) {
//   flex: 0 0 12px;
//   min-width: 12px;
//   padding: 0;
// }

// :deep(.reward-date-picker .el-range__icon) {
//   margin-left: -2px;
//   margin-right: 2px;
// }
</style>
