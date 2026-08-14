<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text pl-2">项目安全经费统计</div>
      <div class="btn">
        <el-select class="mx-[10px] w-[120px]" size="small" v-model="selectedDataType" placeholder="请选择" @change="onDataTypeChange">
          <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </div>
    </div>
    <!-- Echarts 容器 -->
    <div id="categoryEcharts" style="width: 100%; height: 350px; position: absolute; top: 15px; left: 0; right: 0" v-loading="loading"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';
import dayjs from 'dayjs';
import { queryBarChart } from '@/data/safetyFundList/safetyFundList';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
let chartInstance = null;
const selectedDataType = ref(null);
const dataTypes = ref([]);
const props = defineProps({
  barData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
});
// 初始化图表
function initChart() {
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(document.getElementById('categoryEcharts'));
}

// 更新图表数据
function updateChart(chartData) {
  // 1. 清空图表，准备重新渲染
  chartInstance.clear();

  // 2. 处理无数据情况（接口返回空数组或无效数据）
  if (!chartData || chartData.length === 0) {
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
              fill: '#999',
              fontWeight: 'normal',
            },
          },
        ],
      },
    });
    return;
  }

  const xAxisData = chartData.map((item) => {
    return `${item.date}月`;
  });

  // 3.2 处理系列数据（找出所有要展示的指标，比如投入金额、XX审批金额等）
  // 先从第一个月的 statistics 里拿到所有指标名称，作为 series 的 name
  const seriesNames = chartData[0]?.statistics?.map((stat) => stat.name) || [];

  // 3.3 为每个指标生成 series 配置（每个 series 对应一个指标的月度数据）
  const series = seriesNames.map((name) => {
    return {
      name: name.replace('金额金额', '金额'), // 处理名称："投入金额金额" -> "投入金额"
      type: 'bar',
      barWidth: 20,
      itemStyle: {
        // 可以根据 name 映射不同颜色，保持和设计图一致
        color: getColorByName(name),
      },
      // 提取每个月该指标的数值：遍历 chartData，找对应 name 的 num，并转换为万元
      data: chartData.map((monthData) => {
        const stat = monthData.statistics.find((s) => s.name === name);
        // 将元转换为万元，保留两位小数
        return stat ? (Number(stat.num) / 10000).toFixed(2) : 0;
      }),
    };
  });

  // 4. 配置 ECharts option，渲染图表
  const option = {
    legend: {
      orient: 'horizontal',
      x: 'center',
      y: 'top',
      itemHeight: 10,
      itemWidth: 10,
    },
    grid: {
      left: '1%',
      right: '3%',
      bottom: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: xAxisData, // 上面处理好的 ["1月", "2月", ...]
    },
    yAxis: {
      type: 'value',
      name: '万元', // 加上单位，和设计图一致
    },
    series: series, // 上面处理好的多系列数据
    tooltip: {
      trigger: 'axis',
      formatter: function (params) {
        let html = `<div style="text-align: center;">`;
        params.forEach((item) => {
          html += `<div style="display: flex; align-items: center; margin: 4px 0;">
            <span style="display: inline-block; width: 16px; height: 8px; background: ${item.color}; margin-right: 5px;"></span>
            <span>${item.seriesName}: ${item.value} 万元</span> 
          </div>`;
        });
        html += `</div>`;
        return html;
      },
    },
  };

  chartInstance.setOption(option);
}

function getColorByName(name) {
  // 示例：根据名称返回对应颜色，可根据实际需求调整
  switch (name) {
    case '投入金额金额':
      return '#FF8401';
    case '监理审核金额': // 假设第二个指标叫这个
      return '#32CFD4';
    case '建设审核金额': // 第三个指标...
      return '#5b7fff';
    default:
      return '#999'; // 默认颜色
  }
}

// 当选择的数据类型改变时调用此方法
function onDataTypeChange(value) {
  selectedDataType.value = value ?? '';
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

// 获取项目安全经费统计
const getTransactionRecordChart = () => {
  wrapLoading(async () => {
    const { data } = await queryBarChart({
      year: selectedDataType.value,
      ...props.barData,
    });
    updateChart(data || {});
  });
};

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    const timestamp = dayjs().year(year).startOf('year').valueOf();
    options.push({
      label: String(year),
      value: timestamp,
    });
  }
  dataTypes.value = options;
};

const setDefaultYear = () => {
  const currentYearStart = dayjs().startOf('year').valueOf();
  selectedDataType.value = currentYearStart;
};

onMounted(() => {
  generateYearOptions();
  setDefaultYear();
  getTransactionRecordChart();
  initChart();
  addResizeListener();
  setTimeout(() => {
    const resizeOb = new ResizeObserver((entries) => {
      for (const entry of entries) {
        echarts?.getInstanceByDom(entry.target)?.resize();
      }
    });
    const targetDom = document.getElementById('categoryEcharts');
    if (targetDom && resizeOb) {
      resizeOb.observe(targetDom);
    }
  });
});

watch(
  () => props.barData,
  () => {
    getTransactionRecordChart();
  },
  { deep: true }
);

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose();
  }
  removeResizeListener();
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
}
/* Customize the loading overlay */
:deep(.el-loading-mask) {
  background-color: rgba(255, 255, 255, 0.9); /* Adjust the background color and opacity */
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: -13px;
  left: 0;
  width: 99%;
  height: 97%;
  z-index: 2000;
}
</style>
