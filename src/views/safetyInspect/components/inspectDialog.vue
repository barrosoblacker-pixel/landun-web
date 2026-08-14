<template>
  <div class="">
    <!-- 验收列表 -->
    <DefaultDialog :title="dialogTitle" width="500px" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div style="padding-bottom: 30px; overflow-x: hidden">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="检测/验收用表名称" prop="name">
                <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="复制检测/验收用表" prop="copyInspectId">
                <!-- 审核中，审核通过不可编辑 -->
                <el-select
                  :disabled="['IN_REVIEW', 'PASSED'].includes(formInfo?.auditStatus)"
                  filter
                  v-model="formInfo.copyInspectId"
                  placeholder="请选择"
                  clearable>
                  <el-option v-for="item in copyOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="关联专项施工方案" prop="busIds">
                <el-select filter multiple v-model="formInfo.busIds" placeholder="请选择" clearable>
                  <el-option v-for="item in planOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { addInspectionService, editInspectionService, listInspectionService, copyInspectionService } from '@/data/safetyInspect/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getBscSpecialSchemeList } from '@/data/majorHazardousProjects/constructionPlan';
const { orgList } = storeToRefs(useSectionStore());
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const rules = {
  name: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
  busIds: [
    {
      required: true,
      message: '请选择方案',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '编辑检测/验收用表',
  detail: '详情',
  add: '新增检测/验收用表',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
let curBusType = ref(null);
function showDialog(row, busType, type) {
  dialogType.value = type;
  curBusType.value = busType;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (type != 'add') {
    formInfo.value = row ? { ...row } : {};
    // 关联业务id
    formInfo.value.busIds = row?.relateBOS?.map((item) => item.businessId);
    // formInfo.value.relateVOS = row?.relateBOS||[]
  }
  getPlanOpts();
  getCopyOpts();
  dialogVisible.value = true;
}
// 复制检测验收用表
const copyOpts = ref([]);
function getCopyOpts() {
  let orgIds = orgList.value.map((item) => item.id);
  listInspectionService({ orgIds }).then((res) => {
    copyOpts.value = (res?.data?.data || []).filter((item) => item.id != formInfo.value?.id);
  });
}
//   审核已通过的专项施工方案
const planOpts = ref([]);
function getPlanOpts() {
  let { orgId, projectId } = sectionInfo;
  let params = {
    orgId,
    projectId,
    orgIds: orgList.value.map((item) => item.id),
    statusList: ['PASSED'],
  };
  getBscSpecialSchemeList(params).then((res) => {
    planOpts.value = res?.rows || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}

const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (formInfo.value.copyInspectId) {
        // 复制检测验收用表
        copyInspectionService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        actionFn(params);
      }
    }
  });
}
// 新增/编辑（无复制）
function actionFn(params) {
  if (dialogType.value == 'edit') {
    editInspectionService(params)
      .then(() => {
        ElMessage.success('操作成功!');
        dialogVisible.value = false;
        emit('refreshData');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    addInspectionService(params)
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
function createParams() {
  let { orgId, projectId } = sectionInfo;
  // 关联业务数据
  let relateVOS = planOpts.value
    .filter((item) => formInfo.value.busIds?.includes(item.id))
    .map((i) => {
      return { businessId: i.id, businessName: i.name };
    });
  let params = {
    ...formInfo.value,
    orgId: formInfo.value.orgId || orgId,
    projectId: formInfo.value.projectId || projectId,
    relateVOS,
    type: curBusType.value,
  };
  delete params.relateBOS;
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
