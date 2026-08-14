<template>
  <!-- 环形图组件 -->
  <div ref="chartRef" class="w-full h-full"></div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted, computed } from 'vue';
import * as echarts from 'echarts';

// 定义组件属性（适配父组件传入的数据格式）
const props = defineProps({
  // 父组件传入的原始数据 [{ name, num, date, percentage, status, orgCode }]
  rawData: {
    type: Array,
    required: true,
    default: () => [],
  },
  // 数值字段（如：num/percentage）
  valueKey: {
    type: String,
    default: 'num',
  },
  // 图表标题
  title: {
    type: String,
    default: '事项程度',
  },
  // 自定义颜色映射（键为分组值，值为颜色）
  colorMap: {
    type: Object,
    default: () => ({
      紧急且重要: '#F25669',
      重要但不紧急: '#F79455',
      紧急但不重要: '#FBC568',
      既不紧急也不重要: '#389EF8',
    }),
  },
  // 环形半径
  ringRadius: {
    type: Array,
    default: () => ['40%', '60%'],
  },
});

const chartRef = ref(null);
let myChart = null;

// ========== 新增：固定分类顺序（和colorMap对应） ==========
const FIXED_CATEGORIES = ['紧急且重要', '重要但不紧急', '紧急但不重要', '既不紧急也不重要'];
// 提取固定颜色列表（按分类顺序）
const FIXED_COLORS = FIXED_CATEGORIES.map((name) => props.colorMap[name]);

// 计算属性：将原始数据转换为ECharts所需格式
const chartData = computed(() => {
  if (!props.rawData.length) return [];

  // 1. 按指定字段分组统计
  const groupMap = {};
  props.rawData.forEach((item) => {
    const groupKey = item.name || '未知';
    const value = Number(item[props.valueKey]) || 0;

    if (!groupMap[groupKey]) {
      groupMap[groupKey] = 0;
    }
    groupMap[groupKey] += value;
  });

  // ========== 修改：按固定顺序生成数据（核心！） ==========
  // 不再用Object.entries，而是按固定分类顺序遍历
  return FIXED_CATEGORIES.map((name) => ({
    name,
    value: groupMap[name] || 0, // 0值也保留
    // 保留原有color映射，但优先级低于全局color
    itemStyle: {
      color: props.colorMap[name],
    },
  }));
});

// 计算总数（用于中间文本）
const total = computed(() => {
  return chartData.value.reduce((sum, item) => sum + item.value, 0);
});
// 图例数据（仅包含有值项）
const legendData = computed(() => chartData.value.map((item) => item.name));
// 初始化图表
const initChart = () => {
  if (!chartRef.value) return;

  // 销毁已有实例
  if (myChart) {
    myChart.dispose();
  }

  myChart = echarts.init(chartRef.value);

  const option = {
    // ========== 新增：全局固定颜色列表（关键！） ==========
    color: FIXED_COLORS,
    title: {
      text: props.title,
      left: '1px',
      top: 0,
      textStyle: { fontSize: 16 },
    },
    tooltip: {
      trigger: 'item',
      formatter: ' <br/>{b}: {c} ({d}%)',
      // ========== 新增：过滤0值项的tooltip ==========
      filter: (params) => params.data.value > 0,
    },
    legend: {
      orient: 'horizontal',
      bottom: 20,
      // ========== 修改：图例用固定分类，而非动态数据 ==========
      data: legendData.value,
    },
    series: [
      {
        name: props.title,
        type: 'pie',
        radius: props.ringRadius,
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 0,
          borderColor: '#fff',
          borderWidth: 2,
        },
        // label: {
        //   show: true,
        //   position: 'outside',
        //   formatter: '{b}: {c}',
        //   // ========== 新增：0值项隐藏标签 ==========
        //   color: (params) => (params.data.value > 0 ? '#333' : 'transparent'),
        // },
        emphasis: {
          label: {
            show: true,
            fontSize: 12,
            fontWeight: 'bold',
          },
        },
        // labelLine: {
        //   show: true,
        //   // ========== 新增：0值项隐藏引导线 ==========
        //   lineStyle: {
        //     color: (params) => (params.data.value > 0 ? '#ccc' : 'transparent'),
        //   },
        // },
        data: chartData.value,
      },
      // 中间文本层（无修改）
      {
        type: 'pie',
        radius: ['0%', props.ringRadius[0]],
        silent: true,
        itemStyle: { color: 'none' },
        label: {
          show: true,
          position: 'center',
          formatter: `${total.value}\n总数`,
          fontSize: 20,
          fontWeight: 'bold',
          color: '#333',
        },
        data: [{ value: total.value, name: '' }],
      },
    ],
  };

  myChart.setOption(option);
};

// 监听数据变化，重新渲染图表
watch(
  () => [props.rawData, props.valueKey, props.title],
  () => initChart(),
  { deep: true }
);

// 初始化图表
onMounted(() => {
  initChart();
  window.addEventListener('resize', handleResize);
});

// 窗口大小变化时重绘
const handleResize = () => {
  if (myChart) myChart.resize();
};

// 组件销毁时清理资源
onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
});
</script>
