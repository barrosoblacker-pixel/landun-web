<template>
  <div>
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="dialogRef"
      title="选择审批流程"
      v-model="dialogVisible"
      width="400px"
      @close="dialogClose"
      class="dialogClass">
      <div class="w-full p-4" v-loading="loading">
        <el-select v-model="selectedConfigId" placeholder="请选择">
          <el-option v-for="item in configList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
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
import { queryFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import { siteEndorseSubmitReview } from '@/data/safetyFunds/onSitePage';

import { ref, defineEmits } from 'vue';
const emit = defineEmits(['parentCallBackFun']);
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

const loading = ref(false);
const configList = ref([]);
const selectedConfigId = ref('');
const queryConfigList = async () => {
  try {
    loading.value = true;
    const params = {
      projectId: userIdentity.value.projectId,
      orgIds: [userIdentity.value.orgId],
      type: 'ENDORSE', // 现场签认
    };
    const res = await queryFundingConfig(params);
    if (res.code === 200) {
      configList.value = res.data || [];
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

// 打开弹窗
const dialogVisible = ref(false);
const reviewIds = ref([]);
const dialogOpen = async (reviewData) => {
  await queryConfigList();
  reviewIds.value = reviewData.map((item) => item.id);
  dialogVisible.value = true;
};
// 关闭弹款
const dialogClose = () => {
  dialogVisible.value = false;
  configList.value = [];
  selectedConfigId.value = '';
};
// 确定
const dialogConfirm = async () => {
  try {
    loading.value = true;
    const params = {
      configId: selectedConfigId.value,
      ids: reviewIds.value,
    };
    const res = await siteEndorseSubmitReview(params);
    if (res.code === 200) {
      ElMessage.success('提交审核成功');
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
