<template>
  <div class="h-full">
    <div class="flex justify-between">
      <div>
        <el-button plain type="primary" @click="exportData">台账导出</el-button>
      </div>
      <div>
        <!-- <el-select @change="onSectionChange" class="mr-5" v-model="sectionId" clearable filterable placeholder="请选择标段" style="width: 200px">
          <el-option v-for="item in sectionOpt" :key="item.id" :label="item.code" :value="item.id" />
        </el-select> -->
        <el-date-picker
          @change="onDataTypeChange"
          class="time-picker"
          popper-class="picker-popper"
          v-model="selectTime"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期" />
      </div>
    </div>

    <el-scrollbar class="pt-2" v-loading="loading">
      <div class="table-grid mt-2" v-if="list?.length > 0">
        <div v-for="(item, index) in list" :key="index" class="grid-item">
          <div class="item-name">
            <span>{{ item.name }}</span>
            <span class="corner-tag" v-if="item.tag">{{ item.tag }}</span>
          </div>
          <div class="item-value">
            {{ item.value }}
          </div>
        </div>
      </div>
      <el-empty class="m-auto" description="暂无数据" v-else />
    </el-scrollbar>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { download } from '@/utils/utils';
import { queryStatisticDetail } from '@/data/safetyFundList/safetyFundList';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import dayjs from 'dayjs';
const list = ref([]);
const selectTime = ref([]);
const sectionOpt = ref([]);
const sectionId = ref('');
const props = defineProps({
  statisticDetailData: {
    type: Object,
    required: false,
    default: () => ({}),
  },
  options: {
    type: Array,
    required: false,
    default: () => [],
  },
});

const getStatisticDetail = () => {
  wrapLoading(async () => {
    const requestParams = {
      orgId: sectionId.value,
      ...props.statisticDetailData,
    };
    if (selectTime.value && selectTime.value.length === 2) {
      const [startDay, endDay] = selectTime.value;
      requestParams.startTime = dayjs(startDay).valueOf();
      requestParams.endTime = dayjs(endDay).valueOf();
    } else {
      requestParams.startTime = '';
      requestParams.endTime = '';
    }
    const { data } = await queryStatisticDetail(requestParams);
    const formatted =
      data?.map((item) => ({
        name: item.name,
        value: item.num || item.percentage,
      })) || [];

    list.value = formatted;
  });
};

// 导出
async function exportData() {
  const requestParams = {
    orgId: sectionId.value,
    ...props.statisticDetailData,
  };
  if (selectTime.value && selectTime.value.length === 2) {
    const [startDay, endDay] = selectTime.value;
    requestParams.startTime = dayjs(startDay).valueOf();
    requestParams.endTime = dayjs(endDay).valueOf();
  } else {
    requestParams.startTime = '';
    requestParams.endTime = '';
  }
  await download('/safetyExpenditure/export', requestParams);
}

// 初始化默认时间（一年）
function setDefaultYearRange() {
  const startOfYear = dayjs().startOf('year');
  const endOfYear = dayjs().endOf('year');
  selectTime.value = [startOfYear, endOfYear];
}

// function onSectionChange(val) {
//   if (val) {
//     sectionId.value = val;
//   } else {
//     sectionId.value = '';
//   }
//   getStatisticDetail();
// }

function onDataTypeChange() {
  getStatisticDetail();
}

watch(
  () => props.statisticDetailData,
  () => {
    getStatisticDetail();
  },
  { deep: true }
);
watch(
  () => props.options,
  (val) => {
    if (val) {
      sectionOpt.value = val;
    } else {
      sectionOpt.value = [];
    }
  },
  { deep: true, immediate: true }
);
onMounted(() => {
  setDefaultYearRange();
  getStatisticDetail();
  if (props.statisticDetailData?.orgId) {
    sectionId.value = props.statisticDetailData?.orgId;
  }
});
</script>
<style scoped>
/* Grid 核心布局 */
.table-grid {
  display: grid;
  border: 1px solid #dfe6ec;
  /* border: solid; */
  /* 关键：2列布局，名称格+数据格 */
  grid-template-columns: repeat(4, 1fr);
  min-height: 400px;
}

/* 单个格子样式 */
.grid-item {
  display: flex;
  justify-content: space-between;
  /* border: 1px solid #dfe6ec; */
  border-right: 1px solid #dfe6ec;
  border-bottom: 1px solid #dfe6ec;
  /* padding: 10px; */
}

/* 名称格样式（左） */
.item-name {
  flex: 1;
  text-align: center;
  border-right: 1px solid #dfe6ec;
  background-color: #f8f9fa;
  padding: 10px;
}

/* 数据格样式（右） */
.item-value {
  flex: 1;
  text-align: center;
  color: #666;
  padding: 10px;
}

.grid-item:nth-last-child(-n + 4) {
  border-bottom: none;
}
</style>
