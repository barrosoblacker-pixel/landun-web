<!-- 通用聊天布局组件 -->
<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Sender, Attachments } from 'vue-element-plus-x';
import { CloseBold, Paperclip, ElementPlus } from '@element-plus/icons-vue';
import type { BubbleListInstance } from 'vue-element-plus-x/types/BubbleList';
import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';
import { useFileUpload, type UploadConfig } from '@/composables/chat/useFileUpload';

type MessageItem = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

const props = defineProps<{
  // 聊天数据
  list: MessageItem[];
  // 输入值
  modelValue: string;
  // 是否加载中
  loading?: boolean;
  // 是否显示思考模式按钮
  showThinking?: boolean;
  // 思考模式状态
  thinking?: boolean;
  // 最大高度
  maxHeight?: string;
  // 头像
  avatar?: string;
  // 是否 H5 模式
  isZhiJiH5?: boolean;
  // 上传面版标题
  headerTitle?: string;
  // 会话 ID（上传文件需关联会话）
  conversationId?: string;
  // 聊天模式：'ragflow' (标准聊天) 或 'classify' (隐患识别)
  mode?: 'ragflow' | 'classify';
  // 文件上传配置
  uploadConfig?: UploadConfig;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void;
  (e: 'update:thinking', val: boolean): void;
  (e: 'submit', value: string): void;
  (e: 'cancel'): void;
  (e: 'scroll-to-bottom'): void;
  (e: 'file-change', files: FilesCardProps[]): void;
}>();

const inputValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const isSelectThinking = computed({
  get: () => props.thinking ?? false,
  set: (val) => emit('update:thinking', val),
});

const bubbleListRef = ref<BubbleListInstance | null>(null);
const senderRef = ref<InstanceType<typeof Sender> | null>(null);

// 使用公用的上传逻辑
const { files, showHeaderFlog, handleUpload, handleDeleteFile, clearFiles } = useFileUpload({
  mode: props.mode || 'ragflow',
  conversationId: () => props.conversationId || '',
  config: props.uploadConfig,
});

// 监听 files 变化通知外部
watch(
  files,
  (newFiles) => {
    emit('file-change', newFiles);
  },
  { deep: true }
);

function handleOpenHeader() {
  if (!showHeaderFlog.value) {
    senderRef.value?.openHeader();
  } else {
    senderRef.value?.closeHeader();
  }
  showHeaderFlog.value = !showHeaderFlog.value;
}

function closeHeader() {
  showHeaderFlog.value = false;
  senderRef.value?.closeHeader();
  clearFiles();
}

function handlePasteFile(firstFile: File, _fileList: FileList) {
  showHeaderFlog.value = true;
  senderRef.value?.openHeader();
  if (firstFile) {
    handleUpload(firstFile);
  }
}

async function handleHttpRequest(options: { file: File }) {
  handleUpload(options.file);
}

function handleDeleteCard(item: FilesCardProps) {
  handleDeleteFile(item.uid);
}

function handleSubmit(value: string) {
  emit('submit', value);
}

function handleCancel() {
  emit('cancel');
}

// 滚动到底部
function scrollToBottom() {
  bubbleListRef.value?.scrollToBottom();
}

// 监听消息变化，自动滚动
watch(
  () => props.list.length,
  (newLen) => {
    if (newLen > 0) {
      setTimeout(() => {
        scrollToBottom();
      }, 200);
    }
  }
);

// 暴露方法
defineExpose({
  scrollToBottom,
  closeHeader,
});
</script>

<template>
  <div class="chat-layout">
    <div class="chat-layout-content">
      <BubbleList ref="bubbleListRef" :list="list" :auto-scroll="false" :max-height="maxHeight || 'calc(100vh - 240px)'">
        <template #content="{ item }">
          <slot name="content" :item="item" />
        </template>
        <template #footer="{ item }">
          <slot name="footer" :item="item" />
        </template>
      </BubbleList>
    </div>

    <Sender
      ref="senderRef"
      v-model="inputValue"
      :class="['chat-defaul-sender', { 'sender-upload-open': showHeaderFlog }]"
      :loading="loading"
      :auto-size="{
        maxRows: 6,
        minRows: 2,
      }"
      variant="updown"
      clearable
      @paste-file="handlePasteFile"
      @submit="handleSubmit"
      @cancel="handleCancel">
      <template #header>
        <div class="header-self-wrap">
          <div class="header-self-title">
            <div class="header-left">{{ headerTitle || '文件信息' }}</div>
            <div class="header-right">
              <el-button @click.stop="closeHeader">
                <el-icon><CloseBold /></el-icon>
              </el-button>
            </div>
          </div>
          <Attachments :items="files" :http-request="handleHttpRequest" @delete-card="handleDeleteCard" />
        </div>
      </template>
      <template #prefix>
        <div class="flex items-center gap-8px flex-none w-fit overflow-hidden">
          <slot name="prefix">
            <el-button round plain size="small" color="#626aef" @click="handleOpenHeader">
              <el-icon><Paperclip /></el-icon>
            </el-button>
            <div
              v-if="showThinking"
              :class="{ isSelectThinking }"
              style="
                display: flex;
                align-items: center;
                gap: 4px;
                padding: 2px 12px;
                border: 1px solid silver;
                border-radius: 15px;
                cursor: pointer;
                font-size: 12px;
              "
              @click="isSelectThinking = !isSelectThinking">
              <el-icon><ElementPlus /></el-icon>
              <span>Thinking</span>
            </div>
          </slot>
        </div>
      </template>
    </Sender>
  </div>
</template>

<style scoped lang="scss">
.chat-layout {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  height: 100%;

  .chat-layout-content {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
  }

  :deep(.el-bubble-list > .el-bubble),
  .chat-defaul-sender {
    padding-right: 16px;
    width: 100% !important;
    margin: 0 auto;
    margin-bottom: 22px;
  }
}

.isSelectThinking {
  color: #ffffff;
  background-color: #626aef;
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;
}

.chat-layout :deep(.el-bubble-list > .el-bubble),
:deep(.el-sender) {
  padding-right: 16px;
  width: 100% !important;
  margin: 0 auto;
}

:deep(.el-bubble-list) {
  padding-top: 24px;
}

:deep(.el-bubble) {
  padding: 0 12px;
  padding-bottom: 24px;
}

:deep(.el-typewriter) {
  overflow: hidden;
  border-radius: 12px;
}

// Sender 样式
:deep(.el-sender) {
  position: relative;
  transition: border-radius 0.5s ease;
}

:deep(.el-sender-header-wrap) {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  z-index: 10;
  background-color: #fff;
  border: 2px solid #e4e7ed;
  border-radius: 8px 8px 0 0;
  border-bottom: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

:deep(.sender-upload-open) .el-sender {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

:deep(.sender-upload-open) .el-sender {
  border-radius: 8px;
}

/* 高亮与发送框同步 */
.chat-defaul-sender:focus-within :deep(.el-sender-header-wrap) {
  border-color: #1890ff;
  box-shadow: 0 0 0 1px rgba(64, 158, 255, 0.2);
}
.chat-defaul-sender:focus-within :deep(.el-sender) {
  --el-input-focus-border-color: #1890ff;
  --el-input-hover-border-color: #1890ff;
}

:deep(.el-sender-header .el-attachments),
:deep(.el-sender-header .el-upload-dragger) {
  border: 1px dashed #c0c4cc;
  border-radius: 6px;
  background-color: #fafafa;
}

:deep(.el-sender-header .el-upload-dragger:hover) {
  border-color: #409eff;
  background-color: #ecf5ff;
}

/* 上传文件容器内部 */
.header-self-wrap {
  display: flex;
  flex-direction: column;
  padding: 16px;
  height: 200px;

  .header-self-title {
    width: 100%;
    display: flex;
    height: 30px;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;

    .header-left {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
    }

    .header-right .el-button {
      padding: 4px;
    }
  }
}
</style>
