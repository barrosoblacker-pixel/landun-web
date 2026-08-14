<template>
  <!-- 操作记录 公共组件 -->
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
    <div class="record-content">
      <el-steps direction="vertical" :active="internalRecordList.length" align-center finish-status="finish">
        <el-step v-for="record in internalRecordList" :key="record.id" :title="record.id">
          <template #title>
            <div class="flex items-center justify-between w-full">
              <!-- <span class="text-sm text-gray-600">{{ record.createTime }} {{ record.createBy }}，{{ record.remake }}</span> -->
              <span class="text-sm text-gray-600">{{ record.content }}</span>
            </div>
          </template>
        </el-step>
      </el-steps>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { ElDialog, ElSteps, ElStep, ElMessage } from 'element-plus';
import { businessLogQueryList } from '@/data/globalData';

interface RecordItem {
  id: string;
  content: string;
}

interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

interface Props {
  modelValue: boolean;
  // 新增：API 函数
  fetchRecordApi?: (id: string) => Promise<{ code: number; data: RecordItem[] | null; msg?: string }>;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  fetchRecordApi: undefined,
});

const emit = defineEmits<Emits>();

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 内部状态
const internalRecordList = ref<RecordItem[]>([]);
const dialogPosition = ref({ top: '0px', left: '0px' });

// 计算弹窗位置
const calculatePosition = (event: Event) => {
  const target = event.target as HTMLElement;
  const rect = target.getBoundingClientRect();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

  // 弹窗宽度自适应，在按钮左侧显示
  const dialogWidth = 360; // 最小宽度
  const leftPosition = rect.left + scrollLeft - dialogWidth - 10; // 左侧10px间距

  return {
    top: `${rect.top + scrollTop}px`,
    left: `${Math.max(10, leftPosition)}px`, // 确保不超出屏幕左边界
  };
};

// 查看修改记录的方法
const handleViewRecord = async (id: string, event?: Event) => {
  try {
    const res = !props.fetchRecordApi
      ? ((await businessLogQueryList({ businessId: id })) as ApiResponse<RecordItem[]>)
      : await props.fetchRecordApi(id);

    if (res?.code === 200) {
      internalRecordList.value = res?.data ?? [];
    }

    if (internalRecordList.value.length === 0) {
      ElMessage.warning('暂无修改记录');
    } else {
      // 计算弹窗位置
      if (event) {
        dialogPosition.value = calculatePosition(event);
      }

      visible.value = true;
    }
  } catch (error) {
    console.error(error);
  }
};

const handleClose = () => {
  internalRecordList.value = [];
  emit('close');
};

// 暴露方法给父组件
defineExpose({
  handleViewRecord,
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
  overflow-y: auto;
  min-width: 300px;
  max-width: 500px;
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
  background-color: #e4e7ed !important;
  transform: none !important;
}

.record-content :deep(.el-step:last-child .el-step__line) {
  display: none !important;
}

.record-content :deep(.el-step__title) {
  font-size: 14px !important;
  line-height: 1.4 !important;
  margin-left: 8px !important;
}

.record-content :deep(.el-step__description) {
  margin-top: 4px;
}
</style>
