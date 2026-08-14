<script setup lang="ts">
import { getIdentityAuditFlowVo } from '@/data/ProcessManagement/ProcessManagementApi';
import { ref, onMounted } from 'vue';
import ProcessIcon from '@/assets/images/ProcessIcon.svg?component';
import { useLoading } from '@/composables/useLoading';
const { wrapLoading } = useLoading();
withDefaults(
  defineProps<{
    showIcon?: boolean;
    custom?: boolean;
  }>(),
  { custom: false, showIcon: true }
);
const processCount = ref(0);
// 获取审批数量数据
const getProcessCount = async () => {
  wrapLoading(async () => {
    await getIdentityAuditFlowVo('PROCESS').then(async (res: { code: number; data: { waitingMyReview?: number } }) => {
      if (res.code === 200) {
        // 仅需要展示  waitingMyReview 待我审核 数量
        processCount.value = res.data.waitingMyReview || 0;
      }
    });
  });
};

const handleProcess = () => {
  let path = '/processManagement';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'PROCESS_MANAGE_LAYOUT');
};

onMounted(() => {
  getProcessCount();
});
</script>
<template>
  <div class="process-audit-icon-page">
    <!-- 审批中心入口 -->
    <div v-if="showIcon" class="w-full h-full flex items-center gap-x-10px cursor-pointer flex items-center pos-relative" @click="handleProcess">
      <slot name="customIcon" v-if="custom" />
      <el-icon v-else :size="17"><ProcessIcon /></el-icon>
      <div><slot name="text" /></div>
      <span v-if="processCount && processCount > 0" class="header-corner-badge">{{ processCount }}</span>
    </div>
  </div>
</template>
<style scoped lang="scss">
.process-audit-icon-page {
  position: relative;
  border-radius: 20px;

  :deep(.el-badge__content.is-fixed) {
    top: -10px;
  }
}

.header-corner-badge {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  pointer-events: none;
  background: #ff5d64;
  border: 1px solid #fff;
  border-radius: 999px;
  box-shadow: 0 2px 5px rgba(255, 93, 100, 0.35);
  transform: translate(35%, -35%);
}
</style>
