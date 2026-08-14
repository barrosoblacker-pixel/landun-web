<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import SignatureCard from '@/components/biz/signatureCard.vue';
import { useLoading } from '@/composables/useLoading';
import { submitStartExamination, type submitStartExaminationParams } from '@/data/examination/examinationApi';
import { ElMessage } from 'element-plus';
import { ref, nextTick } from 'vue';
const signatureRef = ref<InstanceType<typeof SignatureCard> | null>(null);
const modelOpen = ref(false);
const queryParams = ref<submitStartExaminationParams>({});

const { loading, wrapLoading } = useLoading();
const handleSubmit = async () => {
  const signature = await signatureRef.value?.createSignUrl();
  if (signature?.signatureId) {
    wrapLoading(async () => {
      await submitStartExamination({
        ...queryParams.value,
        submitFlag: true,
        signatureId: signature?.signatureId,
      }).then(() => {
        ElMessage.success(`提交成功`);
        cancel();
      });
    });
  } else {
    ElMessage.error('请签字!');
  }
};

const cancel = () => {
  modelOpen.value = false;
  queryParams.value = {};
};

defineExpose<{
  openSignature: (params: submitStartExaminationParams) => void;
}>({
  async openSignature(params: submitStartExaminationParams) {
    modelOpen.value = true;
    queryParams.value = params;
    await nextTick(() => {});
    signatureRef.value?.initDefaultUrl();
  },
});
</script>

<template>
  <DefaultDialog destroy-on-close v-model="modelOpen" title="在线签名" :before-close="cancel">
    <div v-loading="loading" class="p-20px">
      <SignatureCard ref="signatureRef" v-if="!loading" />
    </div>
    <template #footer>
      <div>
        <el-button :disabled="loading" @click="cancel">取消</el-button>
        <el-button type="primary" :disabled="loading" @click="handleSubmit">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
