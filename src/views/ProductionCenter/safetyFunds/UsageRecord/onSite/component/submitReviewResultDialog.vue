<template>
  <div>
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="dialogRef"
      title="选择审核结果"
      v-model="dialogVisible"
      width="400px"
      @close="dialogClose"
      class="dialogClass">
      <div class="w-full p-4" v-loading="loading">
        <el-form ref="formOnSiteRef" label-position="top" label-width="auto" :model="formOnSite">
          <el-form-item label="审核结果" prop="passStatus" :rules="[{ required: true, message: '请选择审核结果', trigger: 'change' }]">
            <el-select v-model="formOnSite.passStatus" placeholder="请选择">
              <el-option v-for="item in configList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="审核意见">
            <el-input type="textarea" :rows="4" v-model="formOnSite.opinion" maxlength="800" show-word-limit> </el-input>
          </el-form-item>
        </el-form>
        <!-- <el-select v-model="passStatus" placeholder="请选择">
          <el-option v-for="item in configList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select> -->
      </div>
      <template #footer>
        <div class="flex justify-between items-center">
          <el-button @click="dialogClose">取 消</el-button>
          <el-button type="primary" @click="dialogConfirm" :loading="loading">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { submitAuditResult } from '@/data/safetyFunds/onSitePage';

import { ref, defineEmits } from 'vue';
const emit = defineEmits(['parentCallBackFun']);

const props = defineProps({
  resultReqData: {
    type: Object,
    default: () => {},
  },
});
const loading = ref(false);
const formOnSite = ref({
  passStatus: null,
  opinion: '',
});
const configList = ref([
  { label: '通过', value: true },
  { label: '不通过', value: false },
]);

// 打开弹窗
const dialogVisible = ref(false);
const dialogOpen = () => {
  dialogVisible.value = true;
};
// 关闭弹款
const dialogClose = () => {
  dialogVisible.value = false;
  formOnSite.value = {
    passStatus: null,
    opinion: '',
  };
};
const formOnSiteRef = ref(null);
// 确定
const dialogConfirm = async () => {
  // if (formOnSite.value.passStatus === null) {
  //   ElMessage.warning('请选择审核结果');
  //   return;
  // }
  if (!formOnSiteRef.value) return;
  await formOnSiteRef.value.validate();
  try {
    loading.value = true;
    const params = {
      ...props.resultReqData,
      pass: formOnSite.value.passStatus,
      opinion: formOnSite.value.opinion,
    };
    const res = await submitAuditResult(params);
    if (res.code === 200) {
      ElMessage.success('提交审核结果成功');
      dialogClose();
      emit('parentCallBackFun');
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
defineExpose({
  dialogOpen,
});
</script>

<style lang="scss" scoped></style>
