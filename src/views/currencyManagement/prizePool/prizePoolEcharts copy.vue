<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text">资金发放趋势</div>
      <div class="btn">
        <!-- 4个单选按钮，互斥 -->
        <el-button size="small" type="primary" :plain="currentView !== 'hide'" @click="toggleView('hide')"> 近30日 </el-button>
        <el-button size="small" type="primary" :plain="currentView !== 'month'" @click="toggleView('month')"> 月 </el-button>
        <el-button size="small" type="primary" :plain="currentView !== 'quarter'" style="margin-right: 10px" @click="toggleView('quarter')">
          季
        </el-button>

        <!-- 下拉框：仅月/季/年显示 -->
        <el-select
          clearable
          size="small"
          v-show="currentView === 'month' || currentView === 'quarter' || currentView === 'year'"
          style="width: 120px; margin: 0 10px"
          v-model="selectedValue"
          placeholder="请选择"
          @change="onSelectChange">
          <el-option v-for="item in currentOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>

        <el-button size="small" type="primary" :plain="currentView !== 'year'" @click="toggleView('year')"> 年 </el-button>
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
import { getFrontDeskChart } from '@/data/hazardReport/hazard_reportApi';
import { useLoading } from '@/composables/useLoading';

const { loading: echartsLoading, wrapLoading: wrapEchartsLoading } = useLoading();

// ==================== 核心状态 ====================
// 当前选中的视图：hide(近30日) / month / quarter / year（单选互斥）
const currentView = ref('hide');
// 下拉选中值
const selectedValue = ref('');
// 图表实例
let chartInstance = null;

// ==================== 下拉选项配置 ====================
// 所有可选选项
const allOptions = {
  // 月：1-12月
  month: Array.from({ length: 12 }, (_, i) => ({
    label: `${i + 1}月`,
    value: i + 1,
  })),
  // 季：4个季度
  quarter: [
    { label: '第一季度', value: 1 },
    { label: '第二季度', value: 2 },
    { label: '第三季度', value: 3 },
    { label: '第四季度', value: 4 },
  ],
  // 年：近10年
  year: Array.from({ length: 11 }, (_, i) => {
    const year = dayjs().year() - i;
    return { label: `${year}年`, value: year };
  }),
};

// 当前显示的下拉选项（根据currentView动态计算）
const currentOptions = computed(() => {
  return allOptions[currentView.value] || [];
});

// ==================== 图表初始化 ====================
function initChart() {
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(document.getElementById('myEcharts'));
}

// ==================== 图表更新 ====================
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
      xAxis: { show: false },
      yAxis: { show: false },
      series: [],
    };
    chartInstance?.setOption(option);
    return;
  }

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

// ==================== 接口请求 ====================
async function fetchChartData() {
  echartsLoading.value = true;
  try {
    if (!projectId.value || !sectionId.value) {
      updateChart([]);
      return;
    }

    const params = {
      projectId: projectId.value,
      orgId: sectionId.value,
      // type对应：0=近30日 1=月 2=季 3=年
      type: {
        hide: '0',
        month: '1',
        quarter: '2',
        year: '3',
      }[currentView.value],
      // 月/季/年传选中值，近30日不传
      year: currentView.value === 'hide' ? undefined : selectedValue.value,
    };

    const { data } = await getFrontDeskChart(params);
    updateChart(data.data);
  } finally {
    echartsLoading.value = false;
  }
}

// ==================== 按钮切换（核心逻辑） ====================
const toggleView = (viewType) => {
  // 1. 切换当前视图（单选互斥）
  currentView.value = viewType;
  // 2. 清空下拉选中值
  selectedValue.value = '';

  // 3. 按需求处理：
  // - 近30日：直接请求数据
  // - 月/季/年：只切换视图，不请求，等待下拉选择
  if (viewType === 'hide') {
    fetchChartData();
  } else {
    // 切换到月/季/年时，清空图表，等待用户选择
    updateChart([]);
  }
};

// ==================== 下拉选择变化 ====================
const onSelectChange = (value) => {
  if (!value) return;
  // 只有月/季/年选中下拉后，才请求数据
  fetchChartData();
};

// ==================== 窗口resize ====================
const handleResize = () => {
  chartInstance?.resize();
};

// ==================== 生命周期 ====================
onMounted(() => {
  wrapEchartsLoading(async () => {
    initChart();
    // 默认选中近30日，请求数据
    await fetchChartData();
    window.addEventListener('resize', handleResize);
  });
});

// 监听项目/标段变化，重新请求近30日数据
watch([projectId, sectionId], () => {
  if (currentView.value === 'hide') {
    fetchChartData();
  } else {
    updateChart([]);
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  chartInstance?.dispose();
});
</script>

<style scoped lang="scss">
.echarts-box {
  padding: 10px;

  &-select {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }

  .text {
    font-size: 14px;
    font-weight: 400;
  }

  .btn {
    display: flex;
    align-items: center;
  }
}

:deep(.el-loading-mask) {
  height: 350px !important;
}
</style>
