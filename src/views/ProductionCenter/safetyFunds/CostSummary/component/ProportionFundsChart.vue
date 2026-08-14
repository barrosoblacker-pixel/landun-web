<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text-sm/[14px]">项目安全经费子目占比</div>
      <div>
        <el-date-picker
          @change="onDataTypeChange"
          v-model="staticRange"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :type="'daterange'"
          size="small"
          :clearable="false"
          style="width: 240px" />
      </div>
    </div>
    <div id="myEchartsPie" style="width: 100%; height: 300px" v-loading="loading"></div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { getDefaultTime } from '@/views/SystemMeeting/tool.js';
import * as echarts from 'echarts';
import { queryPieChart } from '@/data/safetyFundList/safetyFundList';
import dayjs from 'dayjs';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
let chartInstance = null;
const staticRange = ref(getDefaultTime());
// const requestParams = ref({});
const props = defineProps({
  pieData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
});

// 初始化图表
function initChart() {
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(document.getElementById('myEchartsPie'));
}

// 更新图表数据
function updateChart(rows) {
  console.log('rows', rows);
  chartInstance.clear();
  if (!rows || Object.keys(rows).length === 0) {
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
              fill: '#999', // 灰色文字，与整体风格协调
              fontWeight: 'normal',
            },
          },
        ],
      },
    });
    return;
  }
  const pieData = rows.map((item) => {
    const name = item.name;
    const value = parseFloat(item.percentage.replace('%', ''));
    return { value, name };
  });

  const option = {
    title: {
      left: -3,
      top: -10,
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        avoidLabelOverlap: false,
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
            formatter: '{b}:\n{d}%',
          },
        },
        itemStyle: {
          normal: {
            color: function (colors) {
              let colorList = ['#ffc46a', '#5b7fff', '#ff9081', '#ff769f', '#9975ff', '#ff64f2', '#64d7ff', '#ffc46a', '#d6deea'];
              return colorList[colors.dataIndex];
            },
          },
        },
        label: {
          formatter: '{b}:\n{d}%',
        },
        labelLine: {
          length: 20,
          length2: 30,
        },
        data: pieData,
      },
    ],
  };

  chartInstance.setOption(option);
}

// 当选择的数据类型改变时调用此方法
function onDataTypeChange() {
  getTransactionRecordChart();
}

// 获取交易趋势图
const getTransactionRecordChart = () => {
  let startTime = dayjs(staticRange.value[0]).valueOf();
  let endTime = dayjs(staticRange.value[1]).valueOf();
  wrapLoading(async () => {
    try {
      const { data } = await queryPieChart({
        startTime,
        endTime,
        ...props.pieData,
      });
      console.log(data);
      if (data) {
        updateChart(data);
      } else {
        updateChart(null);
      }
    } catch (error) {
      console.error('获取图表数据失败:', error);
      updateChart(null);
    }
  });
};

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

onMounted(() => {
  initChart();
  getTransactionRecordChart();
  addResizeListener();
  // 监听容器大小变化
  const targetDom = document.getElementById('myEchartsPie');
  if (targetDom) {
    const resizeOb = new ResizeObserver((entries) => {
      for (const entry of entries) {
        echarts.getInstanceByDom(entry.target)?.resize();
      }
    });
    resizeOb.observe(targetDom);
  }
});

watch(
  () => props.pieData,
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
  padding: 10px;
  &-select {
    display: flex;
    justify-content: space-between;
    margin-bottom: 10px; // 增加底部间距，避免与图表太近
  }
}
</style>
