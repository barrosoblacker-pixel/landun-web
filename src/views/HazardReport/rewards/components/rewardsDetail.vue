<template>
  <DefaultDialog title="详情" v-model="rewardsDialog" width="700px" append-to-body>
    <el-scrollbar height="400">
      <div v-loading="detaRewardsLoading">
        <el-row>
          <el-col :span="24"> 奖励基础信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 交易编号：{{ rewardsDangerObj.transactionNumber }} </el-col>
            <el-col :span="12"> 关联问题编号：{{ rewardsDangerObj.reportNum }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 收入账户：{{ rewardsDangerObj.receivingAccountNum }} </el-col>
            <el-col :span="12"> 应发蓝盾币：{{ rewardsDangerObj.shouldAward }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 支出账户：{{ rewardsDangerObj.paymentAccountNum }} </el-col>
            <el-col :span="12"> 实发蓝盾币：{{ rewardsDangerObj.actualAward }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 奖励发放状态：{{ rewardsDangerObj.execute == '0' ? '待发放' : '已发放' }} </el-col>
            <el-col :span="12">
              发放人员：{{ rewardsDangerObj.distributionPersonnelName ? rewardsDangerObj.distributionPersonnelName : '-' }}
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              奖励发放时间：{{ rewardsDangerObj.distributionPersonnelTime ? rewardsDangerObj.distributionPersonnelTime : '-' }}
            </el-col>
            <el-col :span="12"> 任务创建时间：{{ rewardsDangerObj.createTime }} </el-col>
          </el-row>
        </div>
        <el-row v-if="rewardsDangerObj.remark || rewardsDangerObj.files?.length > 0 || rewardsDangerObj.shouldAward != rewardsDangerObj.actualAward">
          <el-col :span="24"> 奖励发放信息 </el-col>
        </el-row>
        <div
          class="details-box-img"
          v-if="rewardsDangerObj.remark || rewardsDangerObj.files?.length > 0 || rewardsDangerObj.shouldAward != rewardsDangerObj.actualAward">
          <el-row class="pb-6" v-if="rewardsDangerObj.remark">
            <el-col :span="24"> 说明：{{ rewardsDangerObj.remark }} </el-col>
          </el-row>
          <div v-if="rewardsDangerObj.files?.length > 0 || rewardsDangerObj.shouldAward != rewardsDangerObj.actualAward">
            <div>照片</div>
            <div>
              <FileUpload
                v-if="rewardsDangerObj.files?.length > 0"
                :showUploadBtn="false"
                :limit="rewardsDangerObj.files?.length"
                :disabled="true"
                :showLabel="true"
                :show-tips="false"
                :showDel="false"
                :showDownload="true"
                v-model="rewardsDangerObj.files" />

              <!-- <image-upload disabled :model-value="rewardsDangerObj.files" v-if="rewardsDangerObj.files?.length > 0" /> -->
              <span v-else>{{ '-' }}</span>
            </div>
          </div>
        </div>
        <el-row v-if="rewardsDangerObj.pdReportVo">
          <el-col :span="24"> 问题信息 </el-col>
        </el-row>
        <div class="details-box-img" v-if="rewardsDangerObj.pdReportVo">
          <el-row class="pb-6">
            <el-col :span="24"> 标段名称：{{ rewardsDangerObj.pdReportVo.orgCode }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24"> 问题编号：{{ rewardsDangerObj.pdReportVo.num }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <!-- 实名 0否 1是 -->
            <el-col :span="12"> 报告方式：{{ IDENTITY_TYPE[rewardsDangerObj.pdReportVo.open ?? ''] ?? '-' }} </el-col>
            <el-col :span="12"> 姓名：{{ rewardsDangerObj.pdReportVo?.open === '1' ? rewardsDangerObj.pdReportVo.name || '-' : '****' }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12">
              联系方式：{{ rewardsDangerObj.pdReportVo?.open === '1' ? rewardsDangerObj.pdReportVo.phoneNumber || '-' : '****' }}
            </el-col>
            <el-col :span="12"> 问题类型：{{ HAZARD_TYPE_ENUM[rewardsDangerObj.pdReportVo.type ?? ''] }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> {{ renderText }}类别：{{ rewardsDangerObj.pdReportVo.pdCategoryName }} </el-col>
            <el-col :span="12" v-if="rewardsDangerObj.pdReportVo.type !== 'HIDDEN_PROBLEM'">
              {{ renderText }}类型：{{ rewardsDangerObj.pdReportVo.pdTypeName ?? '-' }}
            </el-col>
          </el-row>
          <el-row class="pb-6" v-if="renderFlag">
            <el-col :span="24"> 隐患所在网格区：{{ rewardsDangerObj.pdReportVo.pileRegion ?? '-' }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="24" style="white-space: pre-wrap"> {{ renderText }}描述：{{ rewardsDangerObj.pdReportVo.description }} </el-col>
          </el-row>
          <el-row class="pb-6" v-if="renderFlag">
            <el-col :span="24"> 依据：{{ rewardsDangerObj?.pdReportVo?.basis || '-' }} </el-col>
          </el-row>
          <!-- style="min-heightt: 200px" -->
          <div class="">
            <div v-if="rewardsDangerObj.pdReportVo.fileData?.length > 0">
              <div>照片</div>
              <div>
                <FileUpload
                  v-if="rewardsDangerObj.pdReportVo.fileData.length"
                  :showUploadBtn="false"
                  :limit="3"
                  :disabled="false"
                  :showLabel="true"
                  :show-tips="false"
                  :showDel="false"
                  :showDownload="true"
                  v-model="rewardsDangerObj.pdReportVo.fileData" />
                <!-- <image-upload disabled :model-value="rewardsDangerObj.pdReportVo.fileData" v-if="rewardsDangerObj.pdReportVo.fileData.length" /> -->
                <span v-else>{{ '-' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </DefaultDialog>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { computed, ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { HAZARD_TYPE_ENUM, IDENTITY_TYPE } from '../../reportReview/index.config';
import { getRewardsDetail } from '@/data/hazardReport/rewardsApi';
const rewardsDialog = ref(false); // 奖励发放详情
const detaRewardsLoading = ref(false); // 奖励发放详情加载

const rewardsDangerObj = ref({
  transactionNumber: '',
  reportNum: '',
  receivingAccountNum: '',
  shouldAward: '',
  paymentAccountNum: '',
  actualAward: '',
  execute: '',
  distributionPersonnelName: '',
  distributionPersonnelTime: '',
  createTime: '',
  remark: '',
  files: [],
  pdReportVo: {},
}); // 奖励发放详情
// 问题类型对应详情内容渲染开关
const renderFlag = computed(() => rewardsDangerObj.value?.pdReportVo?.type === 'HIDDEN_PROBLEM');
// 问题类型对应详情描述渲染
const renderText = computed(() => {
  switch (rewardsDangerObj.value?.pdReportVo?.type) {
    case 'HIDDEN_PROBLEM':
      return '隐患';
    case 'SUGGESTION':
      return '合理化建议';
    case 'PROBLEM_COMPLAINT':
      return '投诉';
    default:
      return '隐患';
  }
});
// 详情
const getRewardsDetailApi = async (id) => {
  await getRewardsDetail(id).then((res) => {
    rewardsDangerObj.value = res.data || {};
    detaRewardsLoading.value = false;
  });
};

const open = (id) => {
  getRewardsDetailApi(id);
  rewardsDangerObj.value = {};
  rewardsDialog.value = true;
  detaRewardsLoading.value = true;
};
defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
.details-box {
  margin-bottom: 10px;
  margin-top: 10px;
  padding: 10px;
  border-radius: 10px;
  background-color: #f8f9fa;
  height: 260px;
}
.details-box-img {
  margin-bottom: 10px;
  margin-top: 10px;
  padding: 10px;
  border-radius: 10px;
  background-color: #f8f9fa;
  min-height: 200px;
}

.component-upload-image {
  width: 100%;
}
</style>
