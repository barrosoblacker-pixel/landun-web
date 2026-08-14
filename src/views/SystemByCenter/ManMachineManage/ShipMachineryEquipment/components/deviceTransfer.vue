<template>
  <div class="">
    <!-- 船机设备-设备转移-dialog -->
    <DefaultDialog title="设备转移" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-form-item prop="sectionId">
          <el-tree-select v-model="formInfo.sectionId" :data="projectOpts" :render-after-expand="false" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';

import { ElMessage } from 'element-plus';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['refreshData']);
let formInfo = ref({});
const rules = {
  sectionId: [{ required: true, message: '请选择', trigger: 'blur' }],
};
let deviceRows = ref([]);
function showDialog(rows) {
  deviceRows.value = rows || [];
  dialogVisible.value = true;
  getProjectOpts();
}
const projectOpts = ref([]);
// 获取项目opts
function getProjectOpts() {}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      ElMessage.success('操作成功!');
      emit('refreshData');
    }
  });
}

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
