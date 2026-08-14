<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { abnormalAccountEcharts } from '@/data/abnormalLogin/abnormalLogin.js';

const echartsList = ref([]); // 用于存储 echarts 数据
const keysArray = ref([]); // 用于存储账号类型
const numsArray = ref([]); // 用于存储账号数量
const chartsLoading = ref(false); // 图表加载状态
const chartRef = ref(null);
let chart = null;

function echartsData() {
  chartsLoading.value = true;
  abnormalAccountEcharts()
    .then((res) => {
      echartsList.value = res.data || [];
      keysArray.value = echartsList.value.map((item) => item.key);
      numsArray.value = echartsList.value.map((item) => item.num);
      initChart();
    })
    .finally(() => {
      chartsLoading.value = false;
    });
}
watch(
  [keysArray, numsArray],
  () => {
    if (chart) {
      chart.setOption({
        xAxis: { data: keysArray.value },
        series: [{ data: numsArray.value }],
      });
    } else {
      initChart(); // 如果图表未初始化则创建
    }
  },
  { deep: true }
);

const initChart = () => {
  if (!chartRef.value) return;
  if (chart) chart.dispose(); // 销毁之前的图表实例
  chart = echarts.init(chartRef.value);
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const data = params[0];
        return `异常账号：${data.value}`;
      },
    },
    title: {
      text: '近30日异常账号趋势',
      left: 20,
      textStyle: {
        color: '#333',
        fontSize: 12,
        fontWeight: 'bold',
      },
    },
    grid: {
      top: 40,
      left: 20,
      right: 20,
      bottom: 30,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: keysArray.value.length > 0 ? keysArray.value : [],
      boundaryGap: false,
      axisLabel: { color: '#666', align: 'center' },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 30,
      axisLabel: { color: '#666' },
    },
    series: [
      {
        name: '异常账号',
        type: 'line',
        data: numsArray.value.length > 0 ? numsArray.value : [],
        smooth: true,
        symbol: 'circle',
        // symbol: 'none',
        itemStyle: {
          color: '#ff00ff',
        },
        lineStyle: {
          color: '#ff00ff',
          width: 2,
        },
        emphasis: {
          focus: 'series',
        },
      },
    ],
    // dataZoom: [
    //   {
    //     type: 'inside', // 只保留内置型 dataZoom
    //     xAxisIndex: 0,
    //     start: 0,
    //     end: 50, // 初始显示前50%的数据
    //     zoomOnMouseWheel: true, // 允许鼠标滚轮缩放
    //     moveOnMouseMove: true, // 允许鼠标拖动
    //     preventDefaultMouseMove: true, // 防止默认行为
    //   },
    // ],
  };

  chart.setOption(option);
};

const handleResize = () => {
  chart?.resize();
};

onMounted(() => {
  echartsData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (chartRef.value) {
    const myChart = echarts.getInstanceByDom(chartRef.value);
    if (myChart) {
      myChart.dispose();
    }
  }
  window.removeEventListener('resize', handleResize);
  if (chart) {
    chart.dispose();
    chart = null;
  }
});
</script>
<template>
  <div class="chart-container w-full" ref="chartRef" style="height: 300px" v-loading="chartsLoading"></div>
</template>
<style scoped>
.chart-container {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}
</style>
