<script setup lang="ts">
import { useMsgStore } from '@/store/sigStore';
import { onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import signIcon from '@/assets/icons/signIcon.svg?component';
withDefaults(
  defineProps<{
    showIcon?: boolean;
    custom?: boolean;
  }>(),
  { custom: false, showIcon: true }
);

const sigMsgStore = useMsgStore();

const showMsgCount = computed(() => {
  return sigMsgStore.msgCount;
});

const router = useRouter();
// 待我签字
function handleToBeSigned() {
  router.push({ path: '/toBeSigned' });
}

onMounted(() => {
  sigMsgStore.getMessage();
  // getProcessCount();
});
</script>
<template>
  <div class="process-audit-icon-page">
    <!-- 待我签字 -->
    <div class="w-full h-full flex items-center gap-x-10px cursor-pointer flex items-center pos-relative" @click="handleToBeSigned">
      <slot name="customIcon" v-if="custom" />
      <el-icon v-else :size="18"><signIcon /></el-icon>
      <div><slot name="text" /></div>
      <span v-if="showMsgCount && showMsgCount > 0" class="header-corner-badge">{{ showMsgCount }}</span>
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
