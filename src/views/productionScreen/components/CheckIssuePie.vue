<template>
  <!-- 检查问题柱状图 -->
  <div class="echarts-box">
    <div id="myEchartsBar" style="width: 100%; height: 100%; z-index: 10"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch, defineProps, ref } from 'vue';
import { checkProblemBar } from '@/data/screen/screen';
import * as echarts from 'echarts';
import dayjs from 'dayjs';

const props = defineProps({
  checkTimeRange: {
    type: Array,
    default: () => [],
    required: false,
  },
  selectProjectId: {
    type: [String, Number],
    default: null,
    required: false,
  },
  selectSectionId: {
    type: [String, Number],
    default: null,
    required: false,
  },
  selectSupervisionId: {
    type: [String, Number],
    default: null,
    required: false,
  },
  orgList: {
    type: Array,
    default: () => [],
    required: false,
  },
  pieData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
  orgCode: {
    type: String,
    required: false,
  },
});

const getColorByName = (name) => {
  switch (name) {
    case 'waitIssued': //待下发
      return '#FFAA2A';
    case 'rectification': //整改中
      return '#2974FF';
    case 'waitReview': //待复查
      return '#15DDEB';
    default:
      return '#999';
  }
};

let chartInstance = null;
//待复查
const updateChart = (chartData) => {
  if (!chartInstance) return;

  chartInstance.clear();
  if (!chartData || !Array.isArray(chartData) || chartData.length === 0) {
    chartInstance.setOption({
      graphic: {
        elements: [
          {
            type: 'text',
            left: 'center',
            top: 'center',
            style: {
              text: '暂无数据',
              fontSize: 16,
              fill: '#098cff',
              fontWeight: 'normal',
            },
          },
        ],
      },
      backgroundColor: 'transparent',
    });
    return;
  }

  const xAxisData = chartData.map((item) => dayjs(item.date).format('MM-DD'));

  // 5. 构建系列数据（对应待下发、整改中、待复查）
  const series = [
    {
      name: '待下发',
      type: 'bar',
      barWidth: '25%',
      itemStyle: {
        color: getColorByName('waitIssued'),
      },
      data: chartData.map((item) => ({
        value: item.waitIssued || 0,
        date: item.date, // 保留tooltip所需的组织编码
      })),
    },
    {
      name: '整改中',
      type: 'bar',
      barWidth: '25%',
      itemStyle: {
        color: getColorByName('rectification'),
      },
      data: chartData.map((item) => ({
        value: item.rectification || 0,
        date: item.date,
        orgCode: item.orgCode,
      })),
    },
    {
      name: '待复查',
      type: 'bar',
      barWidth: '25%',
      itemStyle: {
        color: getColorByName('waitReview'),
      },
      data: chartData.map((item) => ({
        value: item.waitReview || 0,
        date: item.date,
        orgCode: item.orgCode,
      })),
    },
  ];

  // 6. 配置ECharts option，渲染图表
  const option = {
    legend: {
      orient: 'horizontal',
      x: 'center',
      y: 'top',
      itemHeight: 10,
      itemWidth: 10,
      data: ['待下发', '整改中', '待复查'],
      textStyle: { color: 'rgba(255, 255, 255, 0.8)' },
    },
    tooltip: {
      trigger: 'item',
      axisPointer: { type: 'shadow' },
      padding: 0,
      borderWidth: 0,
      formatter: (params) => {
        const currentIndex = params.dataIndex;
        const sameOrgData = series.map((item) => ({
          name: item.name,
          value: item.data[currentIndex].value, // 直接用当前下标取对应系列的数据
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
          max-width: 10rem; 
        ">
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
      data: xAxisData,
      axisLine: { lineStyle: { color: '#FFFFFF' } },
    },
    yAxis: {
      type: 'value',
      axisLine: { lineStyle: { color: '#FFFFFF' } },
      axisLabel: { color: '#FFFFFF' },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } },
    },
    series: series,
    backgroundColor: 'transparent',
  };

  chartInstance.setOption(option, true);
};

const initChart = () => {
  const chartDom = document.getElementById('myEchartsBar');
  if (chartDom) {
    chartInstance = echarts.init(chartDom);
  }
};
let barDataMap = ref({});
// 3. 优化加载数据方法，支持传入日期范围参数
const loadChartData = async () => {
  const { checkTimeRange } = props;

  const checkDateStartTime = dayjs(checkTimeRange[0]).startOf('date').format('YYYY-MM-DD HH:mm:ss');
  const checkDateEndTime = dayjs(checkTimeRange[1]).endOf('date').format('YYYY-MM-DD HH:mm:ss');

  const apiParams = {
    ...props.pieData,
    startTime: checkDateStartTime,
    endTime: checkDateEndTime,
  };

  try {
    const { data } = await checkProblemBar(apiParams);
    barDataMap.value = groupByDate(data);
    let barData = aggregateData(data || []);
    updateChart(barData);
  } catch (error) {
    console.error('柱状图组件调用 checkProblemBar 接口失败：', error);
    updateChart([]);
  }
};

function aggregateData(data) {
  const resultMap = new Map();

  // 遍历外层数组（可能有多组）
  for (const group of data) {
    // 遍历每组中的对象
    for (const item of group) {
      const { date, waitIssued, rectification, waitReview, orgCode } = item;

      if (!resultMap.has(date)) {
        resultMap.set(date, {
          date,
          orgCode,
          waitIssued: 0,
          rectification: 0,
          waitReview: 0,
        });
      }

      const record = resultMap.get(date);
      record.waitIssued += waitIssued;
      record.rectification += rectification;
      record.waitReview += waitReview;
    }
  }

  // 转为数组返回
  return Array.from(resultMap.values());
}
function groupByDate(data) {
  const result = {};

  // 遍历外层数组（可能有多组）
  for (const group of data) {
    if (!Array.isArray(group)) continue; // 安全检查

    for (const item of group) {
      const { date } = item;

      if (!result[date]) {
        result[date] = [];
      }

      // 只读取原始对象，不修改；如果需要完全隔离，可进行浅拷贝
      // 这里假设对象是扁平的（无嵌套引用），使用展开运算符更安全
      result[date].push({ ...item });
    }
  }

  return result;
}
const handleResize = () => {
  chartInstance?.resize();
};

watch(
  [() => props.checkTimeRange, () => props.pieData],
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
