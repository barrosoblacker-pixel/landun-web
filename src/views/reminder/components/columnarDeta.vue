<template>
  <!-- ECharts 容器，使用类名控制宽高 -->
  <div ref="chartRef" class="w-full h-full"></div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import * as echarts from 'echarts';

// 定义接收父组件传递的 props
const props = defineProps({
  // 原始数据，必传项
  chartData: {
    type: Array,
    required: true,
    default: () => [],
  },
  // 可选：标题自定义
  chartTitle: {
    type: String,
    default: '',
  },
});

// 定义 ECharts 实例引用
const chartRef = ref(null);
let myChart = null;

// 颜色映射（组件内固定配置）
const colorMap = {
  紧急且重要: '#F25669',
  重要但不紧急: '#F79455',
  紧急但不重要: '#FBC568',
  既不紧急也不重要: '#389EF8',
};

// 初始化/更新图表的核心方法
const initChart = () => {
  // 容器不存在则返回
  if (!chartRef.value) return;

  // 初始化 ECharts 实例
  if (!myChart) {
    myChart = echarts.init(chartRef.value);
  }

  // 数据处理
  const xAxisData = props.chartData.map((item) => item.date);
  const legendData = props.chartData[0]?.statistics.map((item) => item.name) || [];
  const FIXED_CATEGORIES = ['紧急且重要', '重要但不紧急', '紧急但不重要', '即不紧急也不重要'];
  // 提取固定颜色列表（按分类顺序）
  const FIXED_COLORS = FIXED_CATEGORIES.map((name) => colorMap[name]);

  const seriesData = legendData.map((name) => {
    return {
      name: name,
      type: 'bar',
      data: props.chartData.map((item) => {
        const stat = item.statistics.find((stat) => stat.name === name);
        return stat ? Number(stat.num) : 0;
      }),
      itemStyle: { color: colorMap[name] },
    };
  });

  // ECharts 配置项
  const option = {
    color: FIXED_COLORS,
    title: {
      text: props.chartTitle,
      left: '10px', // 修正原代码 left: '1' 的错误
      top: 0,
      textStyle: { fontSize: 16 },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function (params) {
        let res = '';
        params.forEach((item) => {
          res += `${item.seriesName}：${item.value}<br/>`;
        });
        return res;
      },
    },
    legend: {
      data: legendData,
      top: 10,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: xAxisData,
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLabel: { formatter: '{value}' },
    },
    series: seriesData,
  };

  // 设置配置项
  myChart.setOption(option, true); // 第二个参数 true 表示重置配置
};

// 监听数据变化，更新图表
watch(
  () => props.chartData,
  () => {
    initChart();
  },
  { deep: true } // 深度监听数组/对象变化
);

// 组件挂载时初始化图表
onMounted(() => {
  initChart();
  // 窗口大小变化时自适应
  window.addEventListener('resize', handleResize);
});

// 组件卸载时销毁实例，防止内存泄漏
onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
});

// 自适应方法
const handleResize = () => {
  if (myChart) {
    myChart.resize();
  }
};
</script>

<style scoped></style>
