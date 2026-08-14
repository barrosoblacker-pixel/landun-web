<template>
  <!-- 电子签名 弹窗组件 -->
  <el-dialog
    v-model="visible"
    width="auto"
    :close-on-click-modal="true"
    :close-on-press-escape="true"
    @close="handleClose"
    :style="{ position: 'fixed', top: dialogPosition.top, left: dialogPosition.left }"
    class="record-dialog"
    :modal-class="'transparent-modal'"
    :show-close="false">
    <!-- <div class="record-content" v-loading="loading"> -->
    <div class="record-content">
      <el-steps direction="vertical" :active="signatureList.length" align-center finish-status="finish">
        <el-step v-for="(record, index) in signatureList" :key="index">
          <template #title>
            <div class="flex flex-col w-full mb-[10px]">
              <span class="text-sm text-gray-600 mb-[5px]">{{ record.createTime }}</span>
              <el-image v-if="record.signatureUrl" class="w-[120px] h-[60px]" :src="defile(record.signatureUrl)" fit="contain">
                <template #error>
                  <div class="w-[120px] h-[60px] bg-gray-100 flex items-center justify-center text-gray-400 text-xs">暂无签名</div>
                </template>
              </el-image>
            </div>
          </template>
        </el-step>
      </el-steps>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ElDialog, ElSteps, ElStep, ElImage, ElMessage } from 'element-plus';
import { listUserSignature } from '@/data/userSignture';
import { defile } from '@/utils/jsencrypt';

interface SignatureItem {
  createTime: string;
  signatureUrl: string;
}

interface Props {
  modelValue: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
});

const emit = defineEmits<Emits>();

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 内部状态
const signatureList = ref<SignatureItem[]>([]);
const dialogPosition = ref({ top: '0px', left: '0px' });
// const loading = ref(false);

// 计算弹窗位置
const calculatePosition = (event: Event) => {
  const target = event.target as HTMLElement;
  const rect = target.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

  // 弹窗宽度自适应，在按钮右侧显示
  const leftPosition = rect.right + scrollLeft + 10; // 右侧10px间距

  // 防止超出右侧屏幕边界
  const windowWidth = window.innerWidth || document.documentElement.clientWidth;
  const dialogWidth = 360; // 预估弹窗宽度
  const finalLeft = leftPosition + dialogWidth > windowWidth ? windowWidth - dialogWidth - 10 : leftPosition;

  return {
    top: `${rect.top + scrollTop}px`,
    left: `${Math.max(10, finalLeft)}px`, // 确保不超出屏幕边界
  };
};

// 查看电子签名记录的方法
const handleViewSignature = (event?: Event, accountId?: string) => {
  if (!accountId) {
    ElMessage.warning('暂无签名');
    return;
  }
  // loading.value = true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  listUserSignature({ userId: accountId }).then((res: any) => {
    const rows = res?.data?.rows || res?.data?.data?.rows || res?.rows;
    if (rows && rows.length > 0) {
      signatureList.value = rows;
      // 计算弹窗位置
      if (event) {
        dialogPosition.value = calculatePosition(event);
      }
      visible.value = true;
    } else {
      signatureList.value = [];
      ElMessage.warning('暂无签名');
      visible.value = false;
    }
  });
  // .finally(() => {
  //   loading.value = false;
  // });
};

const handleClose = () => {
  signatureList.value = [];
  emit('close');
};

// 暴露方法给父组件
defineExpose({
  handleViewSignature,
});
</script>

<style scoped>
.record-dialog {
  margin: 0 !important;
}

.record-dialog :deep(.el-dialog) {
  margin: 0 !important;
  position: fixed !important;
  z-index: 2000 !important;
  border-radius: 8px;
}

.record-dialog :deep(.el-dialog__header) {
  display: none;
}

.record-dialog :deep(.el-dialog__body) {
  padding: 0;
}

.record-dialog :deep(.el-dialog__wrapper) {
  position: fixed !important;
  z-index: 2000 !important;
}

/* 透明遮罩样式 */
:global(.transparent-modal) {
  background-color: transparent !important;
}

:global(.transparent-modal .el-overlay) {
  background-color: transparent !important;
}

.record-content {
  max-height: 400px;
  min-height: 100px;
  overflow-y: auto;
  min-width: 250px;
  max-width: 500px;
  padding: 15px 20px 15px 10px;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE 10+ */
}

.record-content::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Edge */
}

.record-content :deep(.el-steps) {
  padding: 0;
}

.record-content :deep(.el-step) {
  position: relative;
}

.record-content :deep(.el-step__icon) {
  width: 12px !important;
  height: 12px !important;
  font-size: 12px !important;
  line-height: 12px !important;
  border: 2px solid #409eff !important;
  background-color: #fff !important;
}

.record-content :deep(.el-step__icon-inner) {
  display: none !important;
}

.record-content :deep(.el-step__line) {
  position: absolute !important;
  left: 5px !important;
  top: 12px !important;
  width: 2px !important;
  height: calc(100% - 6px) !important;
  background-color: #409eff !important; /* 调整为蓝色连线 */
  transform: none !important;
}

.record-content :deep(.el-step:last-child .el-step__line) {
  display: none !important;
}

.record-content :deep(.el-step__title) {
  font-size: 14px !important;
  line-height: 1.4 !important;
  margin-left: 8px !important;
  font-weight: 400;
}

.record-content :deep(.el-step__description) {
  margin-top: 4px;
}
</style>
