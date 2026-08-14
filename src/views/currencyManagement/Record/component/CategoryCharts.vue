<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text pl-2">交易趋势</div>
      <div class="btn">
        <el-button size="small" type="primary" :plain="!isHide" @click="toggleView('hide')">近30日</el-button>
        <el-button size="small" type="primary" :plain="!isYearSelected" @click="toggleView('view')">年</el-button>
        <el-select class="mx-[10px] w-[120px]" size="small" v-model="selectedDataType" placeholder="请选择" @change="onDataTypeChange">
          <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </div>
    </div>
    <!-- Echarts 容器 -->
    <div v-loading="echartsLoading" id="categoryEcharts" style="width: 98%; height: 350px; position: absolute; top: 22px"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';
import dayjs from 'dayjs';
import { getBackendTransactionTrends } from '@/data/FundManagement/fundManagement';
import { useLoading } from '@/composables/useLoading';
const { loading: echartsLoading, wrapLoading: wrapEchartsLoading } = useLoading();
let chartInstance = null;
const selectedDataType = ref(dayjs().year());
const dataTypes = ref([]);

const isHide = ref(true);
const isMonthSelected = ref(false);
const isQuarterSelected = ref(false);
const isYearSelected = ref(false);
const queryValue = ref(0);

// 初始化图表
function initChart() {
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(document.getElementById('categoryEcharts'));
  // updateChart();
}

// payOut: '提现',
// payIn: '充值',
// trans: '划转',
// reward: '奖励发放',
// recordTime：时间

// 更新图表数据
function updateChart(row) {
  const option = {
    legend: {
      orient: 'horizontal',
      x: 'center',
      y: 'top',
      itemHeight: 0,
    },
    grid: {
      left: '1%',
      right: '3%',
      bottom: '10%',
      containLabel: true,
    },
    xAxis: {
      // type: 'category',
      boundaryGap: false,
      data: row.recordTime,
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '提现',
        type: 'line',
        data: row.payOut,
        smooth: true,
        itemStyle: {
          color: '#FF8401',
          borderColor: '#FF8401', // 可选：设置圆点边框颜色，和线条色统一
          borderWidth: 2, // 可选：调整圆点边框粗细
        },
      },
      {
        name: '充值',
        type: 'line',
        stack: 'Total',
        data: row.payIn,
        smooth: true,
        itemStyle: {
          color: '#32CFD4',
          borderColor: '#32CFD4', // 可选：设置圆点边框颜色，和线条色统一
          borderWidth: 2, // 可选：调整圆点边框粗细
        },
      },
      {
        name: '账户划转',
        type: 'line',
        stack: 'Total',
        data: row.trans,
        smooth: true,
        itemStyle: {
          color: '#E554E5',
          borderColor: '#E554E5', // 可选：设置圆点边框颜色，和线条色统一
          borderWidth: 2, // 可选：调整圆点边框粗细
        },
      },
    ],
    tooltip: {
      trigger: 'axis',
      formatter: function (params) {
        let html = `<div style="text-align: center;">`;
        params.forEach((item) => {
          // 将圆点样式改为横杠样式，通过调整宽高、border-radius实现
          html += `<div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 16px; height: 2px; background: ${item.color}; margin-right: 5px;"></span>
            <span>${item.seriesName}: ${item.value}</span>
          </div>`;
        });
        html += `</div>`;
        return html;
      },
    },
  };
  chartInstance?.setOption(option);
}

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  // 生成包含当前年及过去9年的选项（共10年）
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    options.push({
      label: String(year), // 显示文本
      value: year, // 值为年份数字（如2022、2023等）
    });
  }
  dataTypes.value = options;
};

// 当选择的数据类型改变时调用此方法
function onDataTypeChange(value) {
  selectedDataType.value = value ?? '';
  isHide.value = false;
  isMonthSelected.value = false;
  isQuarterSelected.value = false;
  isYearSelected.value = true;
  queryValue.value = 3;
  getTransactionRecordChart();
}

// 添加 resize 监听器
function addResizeListener() {
  window.addEventListener('resize', handleResize);
}

function removeResizeListener() {
  window.removeEventListener('resize', handleResize);
}

function handleResize() {
  if (chartInstance) {
    chartInstance.resize();
  }
}

const toggleView = async (viewType) => {
  if (viewType === 'hide') {
    isHide.value = true;
    isMonthSelected.value = false;
    isQuarterSelected.value = false;
    isYearSelected.value = false;
    selectedDataType.value = '';
    queryValue.value = 0;
    getTransactionRecordChart();
  } else if (viewType === 'month') {
    selectedDataType.value = '';
    isQuarterSelected.value = false;
    isMonthSelected.value = true;
    isYearSelected.value = true;
    isHide.value = false;
    queryValue.value = 1;
  } else if (viewType === 'quarter') {
    isMonthSelected.value = false;
    isQuarterSelected.value = true;
    isYearSelected.value = true;
    isHide.value = false;
    selectedDataType.value = '';
    queryValue.value = 2;
  } else if (viewType === 'view') {
    isHide.value = false;
    isMonthSelected.value = false;
    isQuarterSelected.value = false;
    isYearSelected.value = true;
    selectedDataType.value = '';
    queryValue.value = 3;
  }
};

// 获取交易趋势图
const getTransactionRecordChart = async () => {
  wrapEchartsLoading(async () => {
    const year = selectedDataType.value ? selectedDataType.value : 0;
    const { data } = await getBackendTransactionTrends(year);
    updateChart(data.data);
  });
};

onMounted(() => {
  initChart();
  generateYearOptions();
  getTransactionRecordChart();
  addResizeListener();
  setTimeout(() => {
    const resizeOb = new ResizeObserver((entries) => {
      for (const entry of entries) {
        echarts?.getInstanceByDom(entry.target)?.resize();
      }
    });
    // 获取 DOM 元素，避免非 null 断言
    const targetDom = document.getElementById('categoryEcharts');
    if (targetDom && resizeOb) {
      resizeOb.observe(targetDom);
    }
  });
});

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
  }
  removeResizeListener(); // 组件卸载时移除 resize 监听器
});
</script>

<style scoped lang="scss">
.echarts-box {
  position: relative;
  padding: 10px;
  &-select {
    display: flex;
    justify-content: space-between;
  }
  .text {
    font-size: 14px;
    font-weight: 400;
  }
  .btn {
    z-index: 2;
    display: flex;
    justify-content: flex-end;
  }
  :deep(.el-loading-mask) {
    // border: solid;
    width: 100%;
    height: 346px;
    position: absolute;
    top: -22px;
  }
}
</style>
