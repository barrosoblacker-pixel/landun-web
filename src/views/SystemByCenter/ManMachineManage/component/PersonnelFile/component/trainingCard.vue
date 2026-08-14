<template>
  <div class="h-full w-full">
    <slot></slot>
    <div>
      <div class="header">
        <div class="header-count">
          <div style="display: flex; gap: 20px">
            <div class="header-count-item" v-for="(o, index) in staticInfoList" :key="index">
              <div class="header-count-item-num">
                <div>{{ o.num }}</div>
              </div>
              <div class="header-count-item-label">{{ o.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="h-[calc(100%-100px)] overflow-auto" v-if="trainingList.length > 0">
      <el-scrollbar>
        <div
          @click="handleClick(o)"
          v-for="(o, index) in trainingList"
          :key="index"
          class="cursor-pointer mb-2 px-4 py-2 bg-[#f7f9fc] h-[60px] rounded-[8px] flex flex-col justify-between">
          <div>{{ o.name }}</div>
          <div class="flex justify-between text-[#8E8E8E]">
            <div>{{ o.date }}</div>
            <div>{{ o.orgCode }}</div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div v-else class="h-[calc(100%-120px)] flex justify-center">
      <el-empty :image-size="50" description="暂无数据" />
    </div>
    <DefaultDialog v-model="dialogVisible" :lock-scroll="false" title="详情" destroy-on-close width="800px">
      <div>
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 作业工种：{{ detailInfo.occupationName }} </el-col>
          <el-col :span="12"> 交底日期：{{ dayjs(detailInfo.provideDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 接受交底人：{{ detailInfo.fullName }} </el-col>
          <el-col :span="12"> 交底人：{{ detailInfo.userName }} </el-col>
          <el-col :span="24">
            <p class="mb-2">交底内容</p>
            <el-input
              class="w-100%"
              disabled
              maxlength="800"
              show-word-limit
              v-model="detailInfo.content"
              placeholder="请输入"
              :autosize="{ minRows: 18, maxRows: 20 }"
              type="textarea"></el-input>
          </el-col>
        </el-row>
      </div>
    </DefaultDialog>
    <meetingRecordDetail ref="meetingRecordDetailRef" />
  </div>
</template>

<script setup>
import dayjs from 'dayjs';
import meetingRecordDetail from '@/views/ProductionCenter/SafetyEducation/components/meetingRecordDetail.vue';
import { getOccupationInfoDetail } from '@/data/ManMachineManage/PersonnelManagementPage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { computed, ref } from 'vue';
const props = defineProps({
  staticInfoList: {
    type: Array,
    default: () => [],
  },
  trainingList: {
    type: Array,
    default: () => [],
  },
});
const dialogVisible = ref(false);
// 获取人员信息
const detailInfo = ref({});

const staticInfoList = computed(() => props.staticInfoList);
const trainingList = computed(() => props.trainingList);
// 判断name是不是工种交底结尾的
const isTrainingName = (name) => {
  return name.endsWith('工种交底');
};
// 获取工种交底详情
const getOccupationInfoDetailFunc = (num) => {
  getOccupationInfoDetail(num).then((res) => {
    detailInfo.value = res.data;
    dialogVisible.value = true;
  });
};
const meetingRecordDetailRef = ref(null);
//工种交底记录人员档案的工种交底记录详情
const handleClick = (o) => {
  if (isTrainingName(o.name)) {
    getOccupationInfoDetailFunc(o.num);
  } else {
    // 跳会议详情
    meetingRecordDetailRef.value.showDrawer(o.num || null);
    console.log(o);
  }
};
</script>

<style lang="scss" scoped>
.header {
  margin-bottom: 10px;
  height: 60px;
  &-count {
    &-item {
      width: 140px;
      background-color: rgba(231, 241, 255, 1);
      height: 60px;
      display: flex;
      align-items: center;
      flex-direction: column;
      border-radius: 8px;
      padding: 15px;
      flex: auto;
      color: #0086e6;
      &-num {
        font-weight: 550;
        // font-style: normal;
        // font-size: 30px;
        display: flex;
        align-items: center;
      }
      &-label {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }
    }
  }
}
</style>
