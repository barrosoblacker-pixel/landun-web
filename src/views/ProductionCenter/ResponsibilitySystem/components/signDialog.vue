<template>
  <DefaultDialog destroy-on-close width="500px" v-model="modelOpen" title="签字" :before-close="cancel">
    <div v-loading="loading" class="p-20px">
      <SignatureCard ref="signatureRef" />
    </div>
    <template #footer>
      <div>
        <el-button :disabled="loading" @click="cancel">取消</el-button>
        <el-button type="primary" :disabled="loading" @click="handleSubmit">提交</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SignatureCard from '@/components/biz/signatureCard.vue';
import { editManageUserService } from '@/data/responsibilitySystem';
import { ElMessage } from 'element-plus';
import { ref, nextTick } from 'vue';
const signatureRef = ref(null);
const modelOpen = ref(false);
const signInfo = ref({});
const emit = defineEmits(['closeDialog']);
const loading = ref(false);
const handleSubmit = async () => {
  let { forwardId, id } = signInfo.value;
  const signature = await signatureRef.value?.createSignUrl();
  if (signature?.signatureId) {
    loading.value = true;
    editManageUserService({
      id,
      forwardId,
      fileIds: [signature?.signatureId],
      leadGroup: '', // 领导小组需传控字符 否则会默认置空原有数据
    })
      .then(() => {
        ElMessage.success(`提交成功`);
        emit('closeDialog');
        cancel();
      })
      .finally(() => {
        loading.value = false;
      });
  } else {
    ElMessage.error('签名不能为空!');
  }
};

const cancel = () => {
  modelOpen.value = false;
  signInfo.value = {};
};

defineExpose({
  async openSignature(params) {
    modelOpen.value = true;
    signInfo.value = params;
    await nextTick(() => {});
    signatureRef.value?.initDefaultUrl();
  },
});
</script>
