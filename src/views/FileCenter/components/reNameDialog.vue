<template>
  <div class="">
    <!-- 重命名-dialog -->
    <DefaultDialog title="重命名" v-model="dialogVisible" destroy-on-close append-to-body width="300px" @close="dialogClosed">
      <el-form ref="formRef" label-position="left" :model="formInfo" :rules="rules">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="文件名称" prop="accountStr">
              <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称"> </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确认</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { reFileNameService } from '@/data/dataCenter/dataCenter';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const emit = defineEmits(['refreshData']);
const dialogVisible = ref(false);
const formRef = ref();
const submitLoading = ref(false);
const formInfo = ref({});
const fileInfo = ref({});
const rules = {
  name: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
};
function showDialog(row) {
  fileInfo.value = row;
  dialogVisible.value = true;
}
function submitForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let { id, recordNo } = fileInfo.value;
      reFileNameService({ fileId: id, recordNo, fileName: formInfo.value.name })
        .then(() => {
          ElMessage.success('操作成功!');
          dialogVisible.value = false;
          emit('refreshData');
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}
// 弹窗关闭
function dialogClosed() {
  formInfo.value = {};
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped></style>
