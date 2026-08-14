<template>
  <!-- 详情 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :lock-scroll="false" :before-close="handleClose" :destroy-on-close="true">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleClose">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="addLoading">
        <el-form ref="formRef" :model="form" label-position="right" class="px-40">
          <div class="bg p-5 mb-5">
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="关联检查名称：">
                  <el-text>{{ `${form.notificationName}` }} </el-text>
                </el-form-item>
              </el-col>
              <!-- <el-col :span="12">
                <el-form-item label="检查名称：" prop="notificationName">
                  <el-text truncated> {{ form.checkName ? form.checkName : '-' }}</el-text>
                </el-form-item>
              </el-col> -->
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="检查开始日期：" prop="checkStartDate">
                  <el-text>{{ `${form.checkStartDate}` }} </el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查结束日期：" prop="checkEndDate">
                  <el-text> {{ form.checkEndDate ? form.checkEndDate : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="被检查标段：" prop="orgCode">
                  <el-text>{{ `${form.checkOrgCodes}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="参与检查人员：" prop="inspectionParticipants">
                  <el-text>{{ `${form.inspectionParticipants}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="检查内容：" prop="inspectionContent">
                  <el-text>{{ `${form.inspectionContent}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="总体评价：" prop="overallEvaluation">
                  <el-text>{{ `${form.overallEvaluation}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="整改要求：" prop="inspectionRecord">
                  <el-text>{{ `${form.inspectionRecord}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-row>
            <el-col :span="24">
              <el-form-item label="检查问题" class="flex file"> </el-form-item>
              <el-table :data="questionList" style="height: 300px">
                <el-table-column align="center" label="序号" width="55" type="index" fixed />
                <el-table-column align="center" prop="effectDate" label="检查日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.inspectionDate ? row?.inspectionDate : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="problemDescription" label="问题描述" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.problemDescription ? row?.problemDescription : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createBy" label="是否属于隐患" width="130">
                  <template #default="{ row }">
                    <span>{{ row.hiddenDangerIssue === '1' ? '是' : '否' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="rectificationType" label="整改类型" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ rectificationTypeEnum[row?.rectificationType] || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="deadlineRectification" label="整改截止日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.deadlineRectification || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="{ row }">
                    <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <BasePagination
                @change="() => getInfo()"
                v-show="totals > 0"
                v-model:page="queryParams.pageNumber"
                v-model:limit="queryParams.pageSize"
                :total="totals">
              </BasePagination>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <detailDrawerBank ref="detailDrawerBankRef" :customModule="'COMPLETEDQUESTION'"></detailDrawerBank>
    </DrawerDialog>
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import { ref } from 'vue';
import detailDrawerBank from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import { infoCheckRecordService } from '@/data/safetyCheck/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { rectificationTypeEnum } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
// import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { orgList } = storeToRefs(useSectionStore());
// const { userIdentity } = storeToRefs(useUserStore());
// const { name } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});

const currentId = ref(null);
const totals = ref(0);
const detailDrawerBankRef = ref(null);
const questionList = ref([]);

const formRef = ref();
const initForm = {
  // 基础信息字段
  notificationName: '', // 关联检查名称 - 原 关联通知名称
  // checkName: '', // 检查名称
  checkStartDate: '', // 检查开始日期
  checkEndDate: '', // 检查结束日期
  checkOrgCodes: '', // 被检查标段
  inspectionParticipants: '', // 参与检查人员
  inspectionContent: '', // 检查内容
  overallEvaluation: '', // 总体评价
  inspectionRecord: '', // 整改要求

  // 其他可能用到的字段（根据接口返回推断）
  id: '', // 记录ID
  orgCode: '', // 机构代码（表单中label提到）
  hiddenDangerIssue: '', // 是否隐患问题（表格中用到）
  rectificationType: '', // 整改类型（表格中用到）
  effectDate: '', // 检查日期（表格中用到）
  problemDescription: '', // 问题描述（表格中用到）
  createBy: '', // 创建人（表格中用到）
  createTime: '', // 创建时间（表格中用到）
};
const form = ref({ ...initForm });
const drawerVisible = ref(false);
// const resetForm = () => {
//   form.value = {}; // 恢复默认值
// };

const handleClose = () => {
  drawerVisible.value = false;
  form.value = initForm;
  questionList.value = [];
  currentId.value = null;
};

// const closeDrawer = () => {
//   drawerVisible.value = false;
// };

// 详情逻辑
const questionDetail = (row) => {
  detailDrawerBankRef.value.open(row);
};

const getInfo = (row) => {
  const id = row?.id || currentId.value;
  updateTrrLoading(async () => {
    const { data } = await infoCheckRecordService({
      id,
      orgIds: orgList.value.map((item) => item.id),
      ...queryParams.value,
    });
    form.value = { ...data.data };
    const { inspectionNotificationVO, rectificationCheckIssuesVoTableDataInfo } = data.data;
    if (rectificationCheckIssuesVoTableDataInfo) {
      const { rows, total } = rectificationCheckIssuesVoTableDataInfo;
      questionList.value = rows;
      totals.value = total;
    }
    form.value.notificationName = inspectionNotificationVO.notificationName;
    // form.value.checkName = inspectionNotificationVO.checkName;
    form.value.checkEndDate = inspectionNotificationVO.checkEndDate;
    form.value.checkOrgCodes = inspectionNotificationVO.checkOrgCodes;
    form.value.checkStartDate = inspectionNotificationVO.checkStartDate;
  });
};

const openDrawer = (obj) => {
  // resetForm();
  drawerVisible.value = true;
  // 保存当前打开的记录id
  currentId.value = obj.id;
  getInfo(obj);
};

defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-upload) {
  width: 100% !important;
}
.file {
  height: 22px;
  :deep(.el-form-item__content) {
    top: -5px !important;
  }
}
.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
}
.name-truncate {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
