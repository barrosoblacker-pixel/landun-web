<script setup>
import { ref } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { getQuestionCardCollectionByRecordId } from '@/data/onlineLearningApi/trainingAssessment.js';
import DictTag from '@/components/base/DictTag.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { objectToTagsEnum } from '@/utils/utils';

const { loading, wrapLoading } = useLoading();
const dialogVisible = ref(false);

const detailData = ref({});
const activityName = ref('');
const statusOptions = {
  0: { type: 'warning', label: '待发放', class: 'customClass' },
  1: { type: 'success', label: '已发放', class: 'customClass' },
  // FAIL: { type: 'danger', label: '发放失败', class: 'customClass' },
};
// const statusOptions = {
//   0: { type: 'waiting', label: '待发放', class: 'customClass' },
//   1: { type: 'success', label: '已发放', class: 'customClass' },
//   // { label: '待发放', value: '0', type: 'warning' },
//   // { label: '已发放', value: '1', type: 'success' },
// };

const open = (row, trainingName) => {
  dialogVisible.value = true;
  activityName.value = trainingName;
  detailData.value = {};
  getDetail(row);
};

const getDetail = (row) => {
  wrapLoading(async () => {
    const res = await getQuestionCardCollectionByRecordId({
      recordId: row.id,
      trainingId: row.trainingId,
    });
    if (res?.data) {
      detailData.value = res.data;
    }
  });
};

const handleClose = () => {
  dialogVisible.value = false;
  detailData.value = {};
};

defineExpose({
  open,
});
</script>

<template>
  <DefaultDialog title="详情" width="45vw" v-model="dialogVisible" destroy-on-close :before-close="handleClose">
    <div class="detail-box" v-loading="loading">
      <el-row class="detail-item">
        <el-col :span="12" class="label">培训名称：{{ activityName || '-' }}</el-col>
        <el-col :span="12" class="label">考核编号：{{ detailData.assessmentNumber || '-' }}</el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">姓名：{{ detailData.name || '-' }}</el-col>
        <el-col :span="12" class="label">答题：{{ detailData.solve ?? '-' }}</el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">答对：{{ detailData.correctNum ?? '-' }}</el-col>
        <el-col :span="12" class="label">答错：{{ detailData.errorNum ?? '-' }}</el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">奖励蓝盾币：{{ detailData.blueCoinNum ?? '-' }}</el-col>
        <el-col :span="12" class="label flex items-center" v-if="detailData.blueCoinFlag == 1">
          状态：<DictTag round :options="objectToTagsEnum(statusOptions)" :value="String(detailData.issueFlag)" />
        </el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label" v-if="detailData.blueCoinFlag == 1">交易编号：{{ detailData.transactionNumber || '-' }}</el-col>
        <el-col :span="12" class="label">切换后台记录：{{ detailData.cutSize ?? '-' }}</el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">联系方式：{{ detailData.phoneNumber || '-' }}</el-col>
        <el-col :span="12" class="label">部门/施工队伍：{{ detailData.departmentName || '-' }}</el-col>
      </el-row>

      <el-row class="detail-item">
        <el-col :span="12" class="label">岗位/施工班组：{{ detailData.postName || '-' }}</el-col>
      </el-row>
    </div>
  </DefaultDialog>
</template>

<style scoped lang="scss">
.detail-box {
  width: 100%;
  padding: 24px 40px;
  background-color: #f5f5f5;
  border-radius: 8px;
}
.detail-item {
  padding: 14px 0;
  font-size: 15px;
  color: #333;
}
.label {
  display: flex;
  align-items: center;
  word-break: break-all;
  padding-right: 10px;
}
</style>
