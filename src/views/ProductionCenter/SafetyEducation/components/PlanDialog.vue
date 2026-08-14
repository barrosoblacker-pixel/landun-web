<template>
  <div class="">
    <!-- 人员变更 -->
    <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="50vw" v-model="dialogVisible" @close="dialogClosed">
      <div v-if="dialogType != 'detail'" style="padding-bottom: 30px">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="计划月份" prop="planMonth">
                <el-date-picker v-model="formInfo.planMonth" value-format="YYYY-MM" type="month" placeholder="选择月份" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="培训计划名称" prop="trainTitle">
                <el-input maxlength="50" show-word-limit v-model="formInfo.trainTitle" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="培训方式" prop="trainMethod">
                <el-input maxlength="50" show-word-limit v-model="formInfo.trainMethod" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="培训对象" prop="trainObject">
                <el-autocomplete v-model="formInfo.trainObject" :fetch-suggestions="remoteCompany" clearable placeholder="请输入" />
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.trainObject" placeholder="请输入" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="责任人" prop="operatorId">
                <el-select :fit-input-width="true" filter v-model="formInfo.operatorId" placeholder="请选择" clearable multiple>
                  <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input maxlength="800" show-word-limit type="textarea" v-model="formInfo.remark" placeholder="请输入原因" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <!-- 培训计划详情 -->
      <EduPlanDetail v-else :detailInfo="formInfo" />
      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { detailEduPlanService, addEduPlanService, editEduPlanService } from '@/data/safetyEducation/index';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import EduPlanDetail from './EduPlanDetail.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const rules = {
  trainTitle: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
  planMonth: [
    {
      required: true,
      message: '请选择计划月份',
      trigger: 'change',
    },
  ],
  trainMethod: [
    {
      required: true,
      message: '请输入培训方式',
      trigger: 'change',
    },
  ],
  trainObject: [
    {
      required: true,
      message: '请输入培训对象',
      trigger: 'blur',
    },
  ],
  operatorId: [
    {
      required: true,
      message: '请选择责任人',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '编辑培训计划',
  detail: '详情',
  add: '新增培训计划',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (row?.id) {
    getDataDetail(row.id);
  } else {
    querySectionUserFunc();
  }
  dialogVisible.value = true;
}
// 获取详情
function getDataDetail(id) {
  detailEduPlanService({ id }).then((res) => {
    formInfo.value = res?.data || {};
    formInfo.value.operatorId = formInfo.value.operatorId.split(',');
    querySectionUserFunc();
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
let sectionUserOpts = ref([]);
// 获取当前标段下的人员
const querySectionUserFunc = () => {
  let { orgId } = sectionInfo;
  getIdentityList({ orgId: formInfo.value?.orgId || orgId, approveStatus: 'APPROVAL', status: 'ACTIVE', excludeIdentityTypes: ['WORKER'] }).then(
    (res) => {
      sectionUserOpts.value = res.rows;
    }
  );
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editEduPlanService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addEduPlanService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = sectionInfo;
  let params = { ...formInfo.value, orgId: formInfo.value.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  params.operatorId = formInfo.value.operatorId.toString();
  return params;
}

const remoteCompany = (queryString, cd) => {
  if (!queryString) {
    cd([]);
    return;
  }
  queryKeyWordsList({
    keyWords: queryString,
    type: 'EDUCATION_TRAIN_OBJECT',
  })
    .then((res) => {
      cd(res.data || []);
    })
    .catch(() => {
      cd([]);
    });
};
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
