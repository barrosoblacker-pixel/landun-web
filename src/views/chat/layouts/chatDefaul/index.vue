<!-- 默认消息列表页 -->
<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { CloseBold, Paperclip, ElementPlus } from '@element-plus/icons-vue';
import { Sender, Attachments } from 'vue-element-plus-x';

defineOptions({
  name: 'ChatDefault',
});

import WelecomeText from '@/components/WelecomeText/index.vue';
import { useUserStore } from '@/store/userStore';
import { useSessionStore } from '@/store/modules/session';
import { madeUUIDidem } from '@/utils/utils';
import { useFileUpload } from '@/composables/chat/useFileUpload';
import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';

const route = useRoute();
const userStore = useUserStore();
const sessionStore = useSessionStore();

const senderValue = ref('');
const senderRef = ref();
const isSelectThinking = ref(false);
const newConversationId = ref(madeUUIDidem());

// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

// 使用公用的上传逻辑
const { files, showHeaderFlog, handleUpload, handleDeleteFile, clearFiles } = useFileUpload({
  mode: 'ragflow',
  conversationId: () => String(newConversationId.value),
});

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
  handleDeleteFile(item.uid!);
}

async function handleSend() {
  if (!senderValue.value.trim() && files.value.length === 0) {
    ElMessage.warning('请输入内容或上传文件');
    return;
  }

  localStorage.setItem('chatContent', senderValue.value);

  // 准备发送的文件数据（脱敏，移除二进制对象）
  const sendFiles = files.value.map((item: Record<string, unknown>) => ({
    ...((item.originalData as Record<string, unknown>) || item),
    imgFile: undefined,
  }));

  await sessionStore.createSessionList({
    userId: Number(userStore.userAccount?.id || 0),
    agentChatId: route.query?.agentChatId as string,
    dialogId: newConversationId.value,
    content: senderValue.value,
    sessionTitle: senderValue.value.slice(0, 10) || '新会话',
    isSelectThinking: isSelectThinking.value ? '1' : '0',
    files: JSON.stringify(sendFiles),
  });
}
</script>

<template>
  <div class="chat-defaul-wrap" :class="{ 'min-h-360': isZhiJiH5 }">
    <WelecomeText />
    <Sender
      ref="senderRef"
      placeholder="请向 知几 提问"
      v-model="senderValue"
      class="chat-defaul-sender"
      :auto-size="{
        maxRows: 9,
        minRows: 3,
      }"
      variant="updown"
      clearable
      @paste-file="handlePasteFile"
      @submit="handleSend">
      <template #header>
        <div class="header-self-wrap">
          <div class="header-self-title">
            <div class="header-left">文件信息</div>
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
        <div class="flex-1 flex items-center gap-8px flex-none w-fit overflow-hidden">
          <el-button round plain size="small" color="#626aef" @click="handleOpenHeader">
            <el-icon><Paperclip /></el-icon>
          </el-button>
          <div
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
        </div>
      </template>
    </Sender>
    <div :class="['chat-defaul-wrap-bottom', { 'h5-bottom-100': isZhiJiH5 }, { 'h5-bottom-10': showHeaderFlog }]">内容由AI进行生成仅供参考</div>
  </div>
</template>

<style scoped lang="scss">
.isSelectThinking {
  color: #ffffff;
  background-color: #626aef;
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;
}

.chat-defaul-wrap-bottom {
  position: absolute;
  bottom: -190px;
  color: #c4c5ce;
}
.h5-bottom-100 {
  bottom: -100px;
}
.h5-bottom-10 {
  bottom: -50px;
}
.chat-defaul-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 800px;
  min-height: 450px;
  .chat-defaul-sender {
    width: 100%;
  }
}
.min-h-360 {
  min-height: 360px;
}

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
  }
}
</style>
