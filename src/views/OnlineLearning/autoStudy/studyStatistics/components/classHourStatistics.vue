<template>
  <div class="w-full h-full">
    <div class="px-[16px] pt-[10px] flex justify-between items-center">
      <div>学习趋势</div>
      <div>
        <el-date-picker
          format="YYYY-MM"
          value-format="YYYY-MM"
          @change="updateDate"
          :clearable="false"
          v-model="chooseDate"
          type="month"
          placeholder="日期" />
      </div>
    </div>
    <div class="chart-container px-[16px] w-full h-[calc(100%-60px)]" ref="chartRef" v-loading="chartsLoading"></div>
  </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import { getStudyTimeChartApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import dayjs from 'dayjs';
const { orgList, projectId } = storeToRefs(useSectionStore());
const chartData = ref([]); // 图标数据
const dateArr = ref([]); //日期
const personalNumArr = ref([]); // 学习人数
const chartsLoading = ref(false); // 图表加载状态
const chartRef = ref(null);
let chart = null;
// 选择的日期 默认当前月
const chooseDate = ref(null);
function initComponentData() {
  let orgIds = orgList.value.map((i) => i.id);
  chartsLoading.value = true;
  getStudyTimeChartApi({ orgIds, projectId: projectId.value, searchDate: chooseDate.value })
    .then((res) => {
      chartData.value = res.data || [];
      dateArr.value = chartData.value.map((item) => item.date);
      personalNumArr.value = chartData.value.map((item) => item.count);
      initChart();
    })
    .finally(() => {
      chartsLoading.value = false;
    });
}
//日期更新
function updateDate() {
  initComponentData();
}
const initChart = () => {
  if (!chartRef.value) return;
  if (chart) chart.dispose(); // 销毁之前的图表实例
  chart = echarts.init(chartRef.value);
  const option = {
    tooltip: {
      trigger: 'axis',
    },
    title: {
      text: '人数',
      left: 20,
      textStyle: {
        // color: '#333',
        fontSize: 12,
        fontWeight: 'bold',
      },
    },
    grid: {
      top: 40,
      left: 20,
      right: 20,
      bottom: 0,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: dateArr.value.length > 0 ? dateArr.value : [],
      boundaryGap: true,
      axisLabel: { color: '#666', align: 'center' },
    },
    yAxis: {
      type: 'value',
      // min: 0,
      // max: 10,
      axisLabel: { color: '#666' },
    },
    series: [
      {
        name: '人数',
        type: 'line',
        data: personalNumArr.value.length > 0 ? personalNumArr.value : [],
        smooth: true,
        symbol: 'circle',
        // symbol: 'none',
        itemStyle: {
          color: '#00d2cd',
        },
        lineStyle: {
          color: '#00d2cd',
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
  chooseDate.value = dayjs().format('YYYY-MM'); //默认当月
  initComponentData();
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
defineExpose({
  initComponentData,
});
</script>
<style scoped>
.chart-container {
  background: #fff;
  border-radius: 8px;
  /* padding: 16px; */
}
</style>
