<template>
  <div class="h-[290px] border border-solid border-[#d8d8d8] rounded-[12px] px-10px py-18px box-border flex flex-col bg-white">
    <div class="text-16px font-700 text-center leading-[24px]">支出占比</div>
    <div ref="chartRef" class="w-full flex-1 min-h-0"></div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  data: {
    type: Array,
    default: () => [
      {
        name: '隐患内部报告',
        value: 70,
      },
      {
        name: '在线学习',
        value: 30,
      },
    ],
  },
});

const chartRef = ref(null);
let chartInstance = null;
let resizeObserver = null;

const chartData = computed(() => {
  // 过滤异常数据，避免 ECharts 接收到 undefined/null 后出现比例计算异常。
  return props.data
    .filter((item) => item && item.name)
    .map((item) => ({
      name: item.name,
      value: Number(item.value) || 0,
    }));
});

const getChartOption = () => ({
  color: ['#ff6699', '#ffc266'],
  tooltip: {
    trigger: 'item',
    formatter: '{b}：{d}%',
  },
  series: [
    {
      name: '支出占比',
      type: 'pie',
      radius: ['38%', '58%'],
      center: ['50%', '55%'],
      avoidLabelOverlap: true,
      data: chartData.value,
      // 使用贴边 label 给左右文字预留空间，避免窄卡片内被 ECharts 截成省略号。
      label: {
        show: true,
        position: 'outside',
        alignTo: 'edge',
        edgeDistance: 24,
        bleedMargin: 0,
        color: '#555',
        fontSize: 13,
        overflow: 'none',
        formatter: '{b}： {d}%',
      },
      labelLine: {
        show: true,
        length: 18,
        length2: 34,
        lineStyle: {
          color: '#d9d9d9',
        },
      },
      itemStyle: {
        borderWidth: 0,
      },
      emphasis: {
        scale: false,
      },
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

  // 组件宽度会随父级三栏布局变化，ResizeObserver 用来保持图表尺寸同步。
  resizeObserver = new ResizeObserver(() => {
    chartInstance?.resize();
  });
  resizeObserver.observe(chartRef.value);
};

onMounted(async () => {
  await nextTick();
  renderChart();
  bindResize();
});

watch(
  chartData,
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
