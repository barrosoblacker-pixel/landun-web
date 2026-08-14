<template>
  <div class="echarts-box">
    <div class="echarts-box-select">
      <div class="text-sm/[14px]">举报奖励交易占比</div>
      <div>
        <el-select size="small" style="width: 120px; margin-left: 10px" v-model="selectedDataType" placeholder="请选择" @change="onDataTypeChange">
          <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
      </div>
    </div>
    <div id="myEchartsPie" style="width: 100%; height: 300px"></div>
  </div>
</template>

<script>
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import * as echarts from 'echarts';
import { getBackendRewardPie } from '@/data/FundManagement/fundManagement';
import dayjs from 'dayjs';
export default defineComponent({
  name: 'echartsBox',
  setup() {
    let chartInstance = null;
    const selectedDataType = ref(dayjs().year()); // 默认选中的数据类型
    const dataTypes = ref([]);

    // 初始化图表
    function initChart() {
      chartInstance = echarts.init(document.getElementById('myEchartsPie'));
    }

    // 更新图表数据
    function updateChart(rows) {
      const pieData = [
        { value: rows.danger * 100, name: '隐患问题' }, // 转百分比
        { value: rows.question * 100, name: '问题投诉' },
        { value: rows.suggest * 100, name: '问题建议' },
      ];

      const option = {
        title: {
          subtext: `总交易数: ${rows.allCount}`,
          left: -3,
          top: -10,
          // textStyle: {
          //   color: '#333',
          // },
        },
        legend: {
          data: ['隐患问题', '问题投诉', '问题建议'],
          orient: 'horizontal',
          x: 'center',
          y: 'bottom',
          icon: 'circle', // 图例前的图标为圆点
          orient: 'horizontal', // 设置图例为水平排列
          itemWidth: 10,
        },
        series: [
          {
            // name: 'Access From',
            type: 'pie',
            radius: ['45%', '66%'], // 这个属性修改圆环宽度
            avoidLabelOverlap: false,
            // label: {
            //   show: false,
            //   position: 'center',
            //   formatter: function ({ data }) {
            //     return `${data.value}\n${data.name}数`; // 高亮状态下的格式
            //   },
            // },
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
                  let colorList = ['#cc99ff', '#F46666', '#EFE676'];
                  return colorList[colors.dataIndex];
                },
              },
            },
            label: {
              formatter: '{b}:\n{d}%',
            },
            labelLine: {
              length: 10,
              length2: 20,
            },
            data: pieData,
          },
        ],
      };
      chartInstance.setOption(option);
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
    function onDataTypeChange() {
      getTransactionRecordChart();
    }

    // 获取交易趋势图
    const getTransactionRecordChart = async () => {
      const year = selectedDataType.value ? selectedDataType.value : 0;
      const { data } = await getBackendRewardPie(year);
      if (data) {
        updateChart(data.data);
      }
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
      generateYearOptions();
      getTransactionRecordChart();
      addResizeListener();
      setTimeout(() => {
        const resizeOb = new ResizeObserver((entries) => {
          for (const entry of entries) {
            echarts?.getInstanceByDom(entry.target)?.resize();
          }
        });
        const targetDom = document.getElementById('myEchartsPie');
        if (targetDom && resizeOb) {
          resizeOb.observe(targetDom);
        }
      });
    });

    onUnmounted(() => {
      if (chartInstance) {
        chartInstance.dispose();
      }
      removeResizeListener();
    });

    return { selectedDataType, dataTypes, onDataTypeChange };
  },
});
</script>

<style scoped lang="scss">
.echarts-box {
  padding: 10px;
  &-select {
    display: flex;
    justify-content: space-between;
  }
}
</style>
