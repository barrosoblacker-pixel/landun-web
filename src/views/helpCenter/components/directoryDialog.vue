<template>
  <div class="">
    <!-- 目录-dialog -->
    <DefaultDialog :width="150" :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="目录名称" prop="title">
                <el-input maxlength="50" show-word-limit v-model="formInfo.title" placeholder="请输入目录名称" />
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
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { editHelpCenterContentApi, addHelpCenterContentApi } from '@/data/helpCenter/index';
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
      message: '名称不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '编辑',
  add: '新增',
};
const dialogType = ref('');
const curNodeInfo = ref({}); //当前节点信息
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  curNodeInfo.value = { ...(row || {}) };
  if (dialogType.value == 'edit') {
    formInfo.value = { ...row };
  }
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editHelpCenterContentApi(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addHelpCenterContentApi(params)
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
  let params = { ...formInfo.value, type: 1 };
  if (dialogType.value == 'add') {
    params.parentId = curNodeInfo.value.id || null;
  }

  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
