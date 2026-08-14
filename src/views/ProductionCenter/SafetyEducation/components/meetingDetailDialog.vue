<template>
  <div class="">
    <!-- 培训记录详情 -->
    <DefaultDialog title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="40vw" @close="dialogClosed">
      <div>
        <el-scrollbar height="500px">
          <div class="detailBox" style="overflow-x: hidden">
            <el-row :gutter="40">
              <el-col :span="12" v-if="detailInfo.projectName">
                <div>项目名称：{{ detailInfo.projectName || '-' }}</div>
              </el-col>
              <el-col :span="12" v-if="detailInfo.orgCode">
                <div>标段号：{{ detailInfo.orgCode || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>会议类型：{{ globalMeetingTypeOptions?.mapper[detailInfo.type] || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>会议名称：{{ detailInfo.name || '-' }}</div>
              </el-col>
              <el-col :span="12" v-if="!noBusinessType.includes(detailInfo.type)">
                <div>
                  <span>{{ getMeetingConfig(detailInfo.type)?.association }}</span
                  >：{{ detailInfo.businessName || '-' }}
                </div>
              </el-col>
              <el-col :span="12" v-if="detailInfo.type == 'SAFETY_MEETING'">
                <div><span>安全会议类型</span>：{{ safetyMap[detailInfo.safetyMeetingType] || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>时间：{{ detailInfo.meetingTime || '-' }}</div>
              </el-col>
              <el-col :span="24">
                <div>地点：{{ detailInfo.place || '-' }}</div>
              </el-col>
              <el-col :span="24">
                <div>参会人员(管理人员)：{{ createName(true) }}</div>
              </el-col>
              <el-col :span="24">
                <div>参会人员(作业人员)：{{ createName(false) }}</div>
              </el-col>
              <el-col :span="12">
                <div>通知状态：{{ globalNotifiedStatusOptions?.mapper[detailInfo.notified] || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>创建人：{{ detailInfo?.createBy?.name || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>创建时间：{{ detailInfo.createTime || '-' }}</div>
              </el-col>
            </el-row>
          </div>
        </el-scrollbar>
      </div>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { globalNotifiedStatusOptions } from '@/enums/global';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { detailTrainingRecordsService } from '@/data/safetyEducation';
import { globalMeetingTypeOptions } from '@/enums/meeting';
import { getMeetingConfig, safetyMap } from '@/views/SystemMeeting/constants';

let noBusinessType = ['SAFETY_MEETING', 'PIPELINE_BRIEFING', 'OTHER'];
const dialogVisible = ref(false);
const detailInfo = ref({});
function showDialog(id) {
  dialogVisible.value = true;
  if (id) {
    getDetail(id);
  }
}
function getDetail(id) {
  detailTrainingRecordsService({ id }).then((res) => {
    detailInfo.value = res.data || {};
  });
}
// 构建参会人员名称
function createName(type) {
  let res = (detailInfo.value.conferees || [])?.filter((item) => (type ? item.isUser : !item.isUser)).map((i) => i.orgCode + ':' + i.fullName);
  return res.length ? res?.join(',') : '-';
}
// 弹窗关闭
function dialogClosed() {
  detailInfo.value = {};
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.detailBox {
  background-color: #f9f9f9;
  border-radius: 10px;
  //   overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
</style>
