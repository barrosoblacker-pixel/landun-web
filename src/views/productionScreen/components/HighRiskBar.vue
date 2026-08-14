<template>
  <div class="echarts-box" style="width: 100%; height: 400px">
    <!-- 饼图容器 -->
    <div id="myEchartsPie" style="width: 100%; height: 100%; z-index: 10"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch, defineProps } from 'vue';
import * as echarts from 'echarts';
import { higherRiskPie } from '@/data/screen/screen';
import dayjs from 'dayjs';

const props = defineProps({
  currentMonth: {
    type: String,
    required: false,
  },
  barData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
  orgCode: {
    type: String,
    required: false,
  },
});

// 2. 图表实例
let chartInstance = null;

const initChart = () => {
  const chartDom = document.getElementById('myEchartsPie');
  if (chartDom) {
    chartInstance = echarts.init(chartDom);
  }
};

const updateChart = (data) => {
  // 1. 校验图表实例和接口数据有效性
  if (!chartInstance) return;

  // 将二维数组扁平化为一维数组
  const flatData = data.flat();

  // 风险配置映射表
  const riskConfigMap = [
    {
      backendName: 'LOW',
      name: '较小风险',
      pieName: '低安全风险',
      color: 'rgb(37, 150, 255)',
    },
    {
      backendName: 'COMMON',
      name: '一般风险',
      pieName: '一般安全风险',
      color: '#FFD743',
    },
    {
      backendName: 'MORE',
      name: '较大风险',
      pieName: '较大安全风险',
      color: 'rgb(255, 140, 78)',
    },
    {
      backendName: 'IMPORTANT',
      name: '重大风险',
      pieName: '重大安全风险',
      color: '#ff4d4f',
    },
  ];

  let total = 0;
  const pieData = riskConfigMap.map((config) => {
    // 过滤出当前风险等级的所有条目
    const filteredItems = flatData.filter((item) => item.name === config.backendName);

    // 计算当前风险等级的总数量
    const num = filteredItems.reduce((sum, item) => sum + Number(item.num || 0), 0);

    // 累加计算总数
    total += num;

    // 返回饼图所需数据格式
    return {
      value: num,
      name: config.pieName,
      itemStyle: { color: config.color },
      orgCode: props.orgCode || filteredItems[0]?.orgCode || '',
    };
  });

  const option = {
    graphic: {
      elements: [
        {
          type: 'text',
          left: 'center',
          top: 'center',
          style: {
            text: `${total}`,
            fontSize: 25,
            fontWeight: 'bold',
            fill: '#FFFFFF',
            textAlign: 'center',
          },
        },
        {
          type: 'text',
          left: 'center',
          bottom: '80',
          style: {
            text: '总数',
            fontSize: 14,
            fill: 'rgba(255, 255, 255, 0.5)',
            textAlign: 'center',
          },
        },
      ],
    },
    tooltip: {
      trigger: 'item',
      axisPointer: {
        type: 'shadow',
      },
      padding: 0,
      borderWidth: 0,
      formatter: (params) => {
        return `
      <div style="
      background: #D4EDFF;
      border: 1px solid #E5E5E5;
      border-radius: 4px;
      padding: 8px 12px;
      font-size: 14px;
      color: #333333;
      box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.2);
      max-width: 10rem; 
      ">
        <div style="
      font-weight: bold; 
      word-wrap: break-word;
      word-break: break-all; 
      white-space: normal;  
    "></div>
        <div>${params.data.name}: ${params.data.value}条</div>
      </div>
    `;
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['54%', '80%'],
        minAngle: 6,
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: pieData,
      },
    ],
  };

  chartInstance.setOption(option, true);
};

const loadChartData = async (currentMonth = props.currentMonth) => {
  // 兜底：当前月份为空时，避免dayjs报错
  if (!currentMonth) {
    updateChart([]);
    return;
  }

  const checkDateStartTime = dayjs(currentMonth).format('YYYY-MM-DD HH:mm:ss');
  const apiParams = {
    ...props.barData,
    startTime: checkDateStartTime,
  };

  try {
    const { data } = await higherRiskPie(apiParams);
    updateChart(data);
  } catch (error) {
    console.error('饼图组件调用 higherRiskPie 接口失败：', error);
    updateChart([]);
  }
};

const handleResize = () => {
  chartInstance?.resize();
};

watch(
  [() => props.currentMonth, () => props.barData],
  () => {
    loadChartData();
  },
  { deep: true }
);

onMounted(() => {
  initChart();
  loadChartData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  chartInstance?.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.echarts-box {
  width: 100%;
  height: 400px; /* 明确高度，确保饼图正常渲染 */
  box-sizing: border-box;
  padding: 10px;
}
</style>
