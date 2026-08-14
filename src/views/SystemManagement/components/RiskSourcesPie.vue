<template>
  <div class="echarts-box" style="width: 100%; height: 100%">
    <div class="flex justify-between">
      <div style="flex-shrink: 0" class="high-risk-title-label">风险源动态辨识</div>
      <div class="flex gap-x-2" :class="constructionClass">
        <el-select
          size="small"
          v-model="sectionId"
          :clearable="true"
          filterable
          placeholder="请选择标段"
          style="width: 100%"
          v-if="userIdentity?.type !== 'CONSTRUCTION_COMPANY'">
          <el-option v-for="item in sectionOpt" :key="item.id" :label="item.code" :value="item.id" />
        </el-select>
        <el-date-picker
          :teleported="false"
          size="small"
          style="width: 100%"
          value-format="YYYY-MM"
          :clearable="false"
          v-model="currentMonth"
          type="month"
          placeholder="请选择" />
      </div>
    </div>
    <!-- 饼图容器 -->
    <div id="myEchartsPie" style="width: 100%; height: 100%" v-loading="loading"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, watch, ref, computed } from 'vue';
import * as echarts from 'echarts';
import { higherRiskPie } from '@/data/screen/screen';
import dayjs from 'dayjs';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

import { useSectionStore } from '@/store/sectionStore';
const { sectionList } = storeToRefs(useSectionStore());

const sectionOpt = ref([]);

const lastMonth = dayjs().subtract(1, 'month').format('YYYY-MM');
const currentMonth = ref(lastMonth);
const sectionId = ref('');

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
      pieName: '低安全风险', // 饼图/图例的核心名称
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

    return {
      value: num,
      name: config.pieName,
      itemStyle: { color: config.color },
      orgCode: filteredItems[0]?.orgCode || '',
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
            fill: '#333333',
            textAlign: 'center',
          },
        },
        {
          type: 'text',
          left: 'center',
          bottom: '100',
          style: {
            text: '总数',
            fontSize: 14,
            fill: '#333333',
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
    legend: {
      // 核心修正：data 必须和 pieData 的 name 完全一致
      data: ['低安全风险', '一般安全风险', '较大安全风险', '重大安全风险'],
      orient: 'horizontal', // 只保留一次即可
      x: 'center',
      y: 'bottom',
      bottom: 20, // 明确设置底部间距，避免超出容器
      icon: 'circle', // 图例前的图标为圆点
      itemWidth: 10,
      // 新增：设置文字颜色，避免和背景融合
      textStyle: {
        color: '#333', // 若背景是深色，改为 #fff
        fontSize: 12,
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '73%'],
        minAngle: 0,
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: pieData,
      },
    ],
  };

  chartInstance.setOption(option, true);
};

const loadChartData = () => {
  wrapLoading(async () => {
    if (!currentMonth.value) {
      updateChart([]);
      return;
    }

    const checkDateStartTime = dayjs(currentMonth.value).format('YYYY-MM-DD HH:mm:ss');

    let orgIds = [];

    if (sectionId.value) {
      orgIds = [sectionId.value];
    } else if (sectionOpt.value && sectionOpt.value.length > 0) {
      orgIds = sectionOpt.value.map((item) => item.id).filter(Boolean);
    } else {
      orgIds = [];
    }

    const apiParams = {
      orgIds: orgIds,
      startTime: checkDateStartTime,
    };

    try {
      const { data } = await higherRiskPie(apiParams);
      updateChart(data);
    } catch (error) {
      console.error('饼图组件调用 higherRiskPie 接口失败：', error);
      updateChart([]);
    }
  });
};

const handleResize = () => {
  chartInstance?.resize();
};

const constructionClass = computed(() => {
  return userIdentity.value?.type === 'CONSTRUCTION_COMPANY' ? 'isConstruction' : 'unConstruction';
});

watch(
  [sectionList],
  ([sectionList]) => {
    sectionOpt.value = sectionList?.filter((item) => item.type === 'CONSTRUCTION_COMPANY_SECTION');
  },
  { immediate: true, deep: true }
);

watch(
  [() => sectionId.value, () => currentMonth.value, () => sectionOpt.value],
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
.isConstruction {
  width: 25% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}
.unConstruction {
  width: 50% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}
</style>
