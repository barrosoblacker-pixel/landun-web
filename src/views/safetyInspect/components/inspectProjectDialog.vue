<template>
  <div class="">
    <!-- 验收项目 -->
    <DefaultDialog :title="dialogTitle" width="400px" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="检测/验收项目名称" prop="name">
                <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入检测/验收项目名称" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { addInspectionProjectService, editInspectionProjectService } from '@/data/safetyInspect/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const props = defineProps({
  // 当前选中用表
  inspectData: {
    type: Object,
    default: () => {},
  },
});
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
};
const titleMap = {
  edit: '编辑检测/验收项目',
  detail: '详情',
  add: '新增检测/验收项目',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (type != 'add') {
    formInfo.value = { ...row } || {};
  }
  dialogVisible.value = true;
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
      if (dialogType.value == 'edit') {
        editInspectionProjectService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addInspectionProjectService(params)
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
  let params = {
    ...formInfo.value,
    orgId: formInfo.value.orgId || orgId,
    projectId: formInfo.value.projectId || projectId,
    inspectId: props.inspectData.id,
  };
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
