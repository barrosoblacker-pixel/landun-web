<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text">资金发放趋势</div>
      <div class="btn">
        <el-button size="small" type="primary" :plain="!isHide" @click="toggleView('hide')">近30日</el-button>
        <el-button size="small" type="primary" :plain="!isMonthSelected" @click="toggleView('month')">月</el-button>
        <el-button size="small" type="primary" :plain="!isQuarterSelected" @click="toggleView('quarter')" style="margin-right: 10px">季</el-button>
        <el-select
          clearable
          size="small"
          v-show="isYearSelected || isMonthSelected || isQuarterSelected"
          style="width: 100px; margin: 0 10px"
          v-model="selectedDataType"
          placeholder="请选择"
          :disabled="isDisable"
          @change="onDataTypeChange">
          <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
        <!-- <el-button size="small" type="primary" :plain="!isYearSelected" @click="toggleView('view')">年</el-button> -->
      </div>
    </div>
    <!-- Echarts 容器 -->
    <div v-loading="echartsLoading" id="myEcharts" style="width: 100%; height: 350px"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import * as echarts from 'echarts';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
import dayjs from 'dayjs';
const { projectId, sectionId } = storeToRefs(sectionStore);
// import { useUserStore } from '@/store/userStore';
import { getFrontDeskChart } from '@/data/hazardReport/hazard_reportApi';
// import { DataDetails } from '@/data/hazardReport/hazard_reportType';
// import { storeToRefs } from 'pinia';
// const { userIdentity } = storeToRefs(useUserStore());
// const { projectId, sectionId } = userIdentity.value || {};
// const fundPoolData = ref<DataDetails>({});
import { useLoading } from '@/composables/useLoading';
const { loading: echartsLoading, wrapLoading: wrapEchartsLoading } = useLoading();
const dataTypes = ref([]);

const isHide = ref(true);
const isMonthSelected = ref(false);
const isQuarterSelected = ref(false);
const isYearSelected = ref(false);

let chartInstance = null;
const selectedDataType = ref('');
const queryValue = ref(0);

// 初始化图表
function initChart() {
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(document.getElementById('myEcharts'));
  // updateChart();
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

// 更新图表数据
function updateChart(row) {
  if (!row || row.length === 0) {
    chartInstance?.clear();
    const option = {
      title: {
        text: '暂无数据',
        left: 'center',
        top: 'center',
        textStyle: {
          fontSize: 15,
          fontWeight: '300',
          color: '#909399',
        },
      },
      xAxis: {
        show: false,
      },
      yAxis: {
        show: false,
      },
      series: [],
    };
    chartInstance?.setOption(option);
  } else {
    chartInstance?.clear();
    const option = {
      grid: {
        left: '3%',
        right: '2%',
        top: 20,
        bottom: '20%',
      },
      xAxis: {
        type: 'category',
        data: row.recordTime,
      },
      yAxis: {
        type: 'value',
      },
      tooltip: {
        trigger: 'axis',
      },
      series: [
        {
          data: row.reward,
          type: 'line',
          lineStyle: {
            color: '#E554E5',
          },
          itemStyle: {
            color: '#E554E5',
          },
          smooth: true,
        },
      ],
    };
    chartInstance?.setOption(option);
  }
}

// 当选择的数据类型改变时调用此方法
function onDataTypeChange(value) {
  if (!value) return;
  selectedDataType.value = value ?? '';
  handleGetFrontDeskData('view', queryValue.value);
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

async function handleGetFrontDeskData(queryType, value) {
  echartsLoading.value = true;
  if (projectId.value || sectionId.value) {
    // if (queryType !== 'hide' && !selectedDataType.value) return;
    const params = {
      projectId: projectId.value ?? '',
      orgId: sectionId.value ?? '',
      type: queryType === 'hide' ? '0' : value,
      year: selectedDataType.value ? selectedDataType.value : undefined,
    };
    const { data } = await getFrontDeskChart(params);
    updateChart(data.data);
  } else {
    updateChart([]);
  }
  echartsLoading.value = false;
}

const toggleView = async (viewType) => {
  if (viewType === 'hide') {
    isHide.value = true;
    isMonthSelected.value = false;
    isQuarterSelected.value = false;
    isYearSelected.value = false;
    selectedDataType.value = '';
    queryValue.value = 0;
    handleGetFrontDeskData(viewType, 0);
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
    // handleGetFrontDeskData(viewType, 3);
  }
};

const isDisable = computed(() => isHide.value === true);
onMounted(() => {
  generateYearOptions();
  wrapEchartsLoading(async () => {
    initChart();
    await handleGetFrontDeskData('hide', 0);
    addResizeListener(); // 页面加载完成后添加 resize 监听器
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
});

watch([() => projectId.value, () => sectionId.value], async ([newProjectId, newBidSectionId]) => {
  if (newProjectId || newBidSectionId) {
    handleGetFrontDeskData('hide', 0);
  }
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
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.el-loading-mask) {
  height: 300px !important;
}
</style>
