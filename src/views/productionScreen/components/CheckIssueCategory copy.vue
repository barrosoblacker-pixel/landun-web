<template>
  <!-- 检查问题柱状图 -->
  <div class="echarts-box">
    <div id="myEchartsBar" style="width: 100%; height: 100%; z-index: 10"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch, defineProps } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  checkTimeRange: {
    type: Array,
    default: () => [],
    required: false,
  },
  selectProjectId: {
    type: String || Number,
    default: null,
    required: false,
  },
  selectSectionId: {
    type: String || Number,
    default: null,
    required: false,
  },
});

const getFakeBarData = (checkTimeRange) => {
  const hasSelectedDate = Array.isArray(checkTimeRange) && checkTimeRange.length === 2 && checkTimeRange[0] && checkTimeRange[1];

  if (hasSelectedDate) {
    console.log('当前选择的检查日期范围：', checkTimeRange[0], '至', checkTimeRange[1]);
    return {
      xAxisData: ['2025-06', '2025-07', '2025-08', '2025-09', '2025-10'],
      seriesData: [
        {
          name: '待下发',
          data: [
            { value: 12, orgCode: '指挥部' },
            { value: 18, orgCode: 'SG02标' },
            { value: 15, orgCode: '指挥部' },
            { value: 9, orgCode: 'SG02标' },
            { value: 7, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#FFAA2A' },
        },
        {
          name: '整改中',
          data: [
            { value: 20, orgCode: '指挥部' },
            { value: 16, orgCode: 'SG02标' },
            { value: 22, orgCode: '指挥部' },
            { value: 14, orgCode: 'SG02标' },
            { value: 18, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#2974FF' },
        },
        {
          name: '待复查',
          data: [
            { value: 14, orgCode: '指挥部' },
            { value: 8, orgCode: 'SG02标' },
            { value: 16, orgCode: '指挥部' },
            { value: 11, orgCode: 'SG02标' },
            { value: 13, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#15DDEB' },
        },
      ],
    };
  } else {
    return {
      xAxisData: ['2025-01', '2025-02', '2025-03', '2025-04', '2025-05'],
      seriesData: [
        {
          name: '待下发',
          data: [
            { value: 5, orgCode: '指挥部' },
            { value: 10, orgCode: 'SG02标' },
            { value: 8, orgCode: '指挥部' },
            { value: 2, orgCode: 'SG02标' },
            { value: 1, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#FFAA2A' },
        },
        {
          name: '整改中',
          data: [
            { value: 10, orgCode: '指挥部' },
            { value: 10, orgCode: 'SG02标' },
            { value: 10, orgCode: '指挥部' },
            { value: 10, orgCode: 'SG02标' },
            { value: 10, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#2974FF' },
        },
        {
          name: '待复查',
          data: [
            { value: 7, orgCode: '指挥部' },
            { value: 3, orgCode: 'SG02标' },
            { value: 10, orgCode: '指挥部' },
            { value: 8, orgCode: 'SG02标' },
            { value: 6, orgCode: '指挥部' },
          ],
          itemStyle: { color: '#15DDEB' },
        },
      ],
    };
  }
};

let chartInstance = null;

const initChart = () => {
  chartInstance = echarts.init(document.getElementById('myEchartsBar'));
};

const updateChart = (data) => {
  const option = {
    legend: {
      orient: 'horizontal',
      x: 'center',
      y: 'top',
      itemHeight: 10,
      itemWidth: 10,
      data: data.seriesData.map((item) => item.name),
      textStyle: { color: '#FFFFFF' },
    },
    tooltip: {
      trigger: 'item',
      axisPointer: { type: 'shadow' },
      padding: 0,
      borderWidth: 0,
      formatter: (params) => {
        const currentMonthIndex = data.xAxisData.indexOf(params.name);
        const sameOrgData = data.seriesData.map((series) => ({
          name: series.name,
          value: series.data[currentMonthIndex].value,
        }));
        let content = `
          <div style="
            background: #D4EDFF;
            border: 1px solid #E5E5E5;
            border-radius: 4px;
            padding: 8px 12px;
            font-size: 14px;
            color: #333333;
            box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.2);
          ">
            <div style="font-weight: bold; margin-bottom: 4px;">${params.data.orgCode}</div>
        `;
        sameOrgData.forEach((item) => {
          content += `<div>${item.name}: ${item.value}</div>`;
        });
        content += `</div>`;
        return content;
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '30px',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.xAxisData,
      axisLine: { lineStyle: { color: '#FFFFFF' } },
      axisLabel: { color: '#FFFFFF' },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#FFFFFF' } },
      axisLabel: { color: '#FFFFFF' },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
    },
    series: data.seriesData.map((item) => ({
      type: 'bar',
      name: item.name,
      data: item.data,
      itemStyle: item.itemStyle,
      barWidth: '20%',
    })),
  };
  // 新增第二个参数 true：清空原有配置和数据，避免新旧数据残留导致渲染异常
  chartInstance.setOption(option, true);
};

// 3. 优化加载数据方法，支持传入日期范围参数
const loadChartData = (checkTimeRange = props.checkTimeRange) => {
  const fakeData = getFakeBarData(checkTimeRange);
  updateChart(fakeData);
};

const handleResize = () => {
  chartInstance?.resize();
};

watch(
  [() => props.checkTimeRange, () => props.selectProjectId, () => props.selectSectionId],
  ([newTimeRange, projectId, sectionId]) => {
    console.log('000000', newTimeRange, projectId, sectionId);
  },
  { immediate: true, deep: true }
);

// 4. 核心：监听 checkTimeRange 变化，自动更新柱状图
// watch(
//   () => props.checkTimeRange, // 监听父组件传递的日期范围道具
//   (newTimeRange, oldTimeRange) => {
//     console.log('检查日期范围变化：', oldTimeRange, '→', newTimeRange);
//     loadChartData(newTimeRange);
//   },
//   {
//     deep: true, // 深度监听（数组是引用类型，内部元素变化需要深度监听才能捕获）
//     immediate: false, // 非立即执行（组件挂载时已通过 loadChartData 加载默认数据）
//   }
// );

// 生命周期钩子（保持原有逻辑，新增默认数据加载）
onMounted(() => {
  initChart();
  loadChartData(); // 挂载时加载默认数据
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  chartInstance?.dispose();
  window.removeEventListener('resize', handleResize);
});
</script>
