<!-- 隐患识别聊天页面 -->
<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import { DocumentCopy } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useChatStream, type MessageItem } from '@/composables/chat/useChatStream';

defineOptions({
  name: 'ChatImage',
});
import { useUserStore } from '@/store/userStore';
import { useChatStore } from '@/store/modules/chat';
import { storeToRefs } from 'pinia';
import { defile } from '@/utils/jsencrypt';
import ChatLayout from '@/views/chat/components/ChatLayout.vue';
import SpeechButton from '@/views/chat/components/SpeechButton.vue';
import PdfPreview from '@/views/chat/layouts/components/pdf-Preview.vue';
import { useRoute } from 'vue-router';
import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';
import { useChatLogic } from '@/composables/chat/useChatLogic';

const route = useRoute();
const userStore = useUserStore();
const chatStore = useChatStore();
const { userAccount } = storeToRefs(userStore);

// 用户头像
const avatar = computed(() => {
  return defile(userAccount.value?.avatar ?? 'https://avatars.githubusercontent.com/u/76239030?v=4');
});

const inputValue = ref('');
const bubbleItems = ref<MessageItem[]>([]);

const { imageUrlCache, preview, dialogPreviewUrl, positionsLocation, handleCopyContent, documentImageFunc, preloadImages, handlePreviewImg } =
  useChatLogic(true); // true 代表是隐患识别模式

// 思考模式
const isSelectThinking = ref(false);

// 加载状态
const isLoading = ref(false);

// 文件列表
const files = ref<FilesCardProps[]>([]);

// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');

const { startSSE, cancel, handleChatContent, addMessage } = useChatStream();

// 处理提交
async function handleSubmit(value: string) {
  if (!value.trim() && files.value.length === 0) {
    ElMessage.warning('请输入内容或上传文件');
    return;
  }

  const userFilesPayload: MessageItem['files'] =
    files.value.length > 0
      ? files.value.map((f: Record<string, unknown>) => ({
          // 确保包含所有从 upload_info 返回的字段
          ...((f['originalData'] as Record<string, unknown>) || {}),
          id: String(f['uid'] ?? f['id'] ?? ''),
          name: String(f['name'] ?? ''),
          extension: (f['name'] as string)?.split('.').pop() || '',
          mime_type: (f['mime_type'] as string) || (f['imgFile'] as File)?.type || '',
          size: (f['size'] as number) || (f['fileSize'] as number) || 0,
          created_at: (f['created_at'] as number) || Date.now() / 1000,
          created_by: (f['created_by'] as string) || '',
          preview_url: f['preview_url'] as string | undefined,
        }))
      : undefined;

  // 直接传入 bubbleItems（它是一个 Ref）
  addMessage(bubbleItems, value, true, userFilesPayload, avatar.value, isZhiJiH5.value);

  const processedMessages = await handleChatContent(bubbleItems.value);
  const conversationId = String(route.query?.conversationId ?? route.query?.id ?? '');

  await startSSE({
    conversationId,
    dialogId: String(route.query?.dialogId || route.query?.agentChatId || ''),
    reasoning: isSelectThinking.value,
    messages: processedMessages,
    userFilesPayload,
    bubbleItems,
    inputValue,
    onImageRequest: documentImageFunc,
    avatar: avatar.value,
    isZhiJiH5: isZhiJiH5.value,
    mode: 'classify',
  });
}

// 取消请求
function handleCancel() {
  cancel();
}

// 监听路由 id 变化，加载历史聊天记录
watch(
  () => route.query?.id,
  async (id) => {
    if (id) {
      await chatStore.requestChatList(String(id));
      // 赋值回显
      bubbleItems.value = (chatStore.chatMap[String(id)] || []) as MessageItem[];
      // 预加载历史消息中的图片
      await preloadImages(bubbleItems.value);
    }
  },
  { immediate: true }
);

// 文件变化
function handleFileChange(newFiles: FilesCardProps[]) {
  files.value = newFiles;
}

// 预览图片逻辑
function handlePreviewImgWrap(props: Record<string, unknown>) {
  handlePreviewImg({
    positions: props['positions'] as string | undefined,
    document_id: (props.document_id as string) || (props.image_id as string),
  });
}

const showImagePreview = ref(false);
const currentPreviewUrl = ref('');
const previewList = ref<string[]>([]);
const previewImageRef = ref();

// 处理纯图片预览逻辑
function handleImageClick(url: string) {
  if (!url) return;
  currentPreviewUrl.value = url;
  previewList.value = [url];
  showImagePreview.value = true;
  // 延迟触发 el-image 的内部预览逻辑
  nextTick(() => {
    if (previewImageRef.value) {
      // 模拟点击 el-image 容器触发预览
      previewImageRef.value.$el.querySelector('img')?.click();
    }
  });
}

/**
 * 处理用户发送图片的预览
 */
function handleUserImageClick(file: Record<string, unknown>) {
  // 如果是图片，则预览
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(file.extension as string) || (file.mime_type as string)?.startsWith('image/');
  if (isImage && file.preview_url) {
    handleImageClick(file.preview_url as string);
  }
}
</script>

<template>
  <div class="chat-image-page" :class="{ 'padding-r-16': isZhiJiH5 }">
    <div class="chat-image-container">
      <div class="chat-warp">
        <ChatLayout
          :list="bubbleItems"
          v-model="inputValue"
          :loading="isLoading"
          v-model:thinking="isSelectThinking"
          :show-thinking="true"
          :avatar="avatar"
          :is-zhi-ji-h5="isZhiJiH5"
          :header-title="'图片信息'"
          :conversation-id="String(route.query?.conversationId ?? route.query?.id ?? '')"
          :mode="'classify'"
          :upload-config="{
            allowExt: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'],
            maxSize: 10 * 1024 * 1024,
          }"
          @submit="handleSubmit"
          @cancel="handleCancel"
          @file-change="handleFileChange">
          <!-- 消息内容插槽 -->
          <template #content="{ item }">
            <!-- 思维链 -->
            <ThoughtChain
              v-if="item.thinkingStatus === 'thinking' || (item.thinkingItems && item.thinkingItems.length > 0)"
              :thinking-items="item.thinkingItems"
              :default-expand-all="false"
              maxWidth="100%" />
            <!-- Chat 内容走 markdown -->
            <XMarkdown
              allow-html
              v-if="item.content && item.role === 'assistant'"
              :markdown="item.displaycontent"
              class="markdown-body"
              :class="{ 'markdown-body-pc': !isZhiJiH5, 'markdown-body-mobile': isZhiJiH5 }">
              <template #img="{ ...props }">
                <img
                  @click="handlePreviewImgWrap(props)"
                  :src="imageUrlCache[props.image_id]"
                  :alt="props.alt"
                  class="max-w-full h-auto cursor-pointer block"
                  :data-chunk-id="props.dataChunkId" />
              </template>
            </XMarkdown>
            <!-- User 内容 -->
            <div v-if="item.content && item.role === 'user'" class="user-content">
              {{ item.content }}
            </div>
          </template>

          <!-- 消息底部插槽 -->
          <template #footer="{ item }">
            <div v-if="!item.loading" class="operate-btns-box" :class="{ 'is-user': item.role === 'user' }">
              <div class="operate-btns">
                <el-tooltip content="复制" placement="top">
                  <el-button :icon="DocumentCopy" size="small" circle @click="handleCopyContent(item.content)" />
                </el-tooltip>
                <SpeechButton :content="item.content" />
              </div>
            </div>
            <div class="footer-wrapper" :class="{ 'footer-wrapper-user': item.role === 'user' }">
              <div class="footer-container" :class="{ 'is-user': item.role === 'user', 'is-h5': isZhiJiH5 }">
                <!-- 用户消息中上传的文件回显 -->
                <template v-if="item.role === 'user' && item.files && item.files.length > 0">
                  <el-tooltip v-for="value in item.files" :key="value.id" :content="value.name" placement="top" :show-after="500">
                    <FilesCard class="custom-files-card" :name="value.name" @click="handleUserImageClick(value)" />
                  </el-tooltip>
                </template>
              </div>
            </div>
          </template>
        </ChatLayout>
      </div>
    </div>
    <!-- 隐藏的图片预览触发器 -->
    <el-image
      ref="previewImageRef"
      style="width: 0; height: 0; display: block; overflow: hidden"
      :src="currentPreviewUrl"
      :preview-src-list="previewList"
      :initial-index="0"
      fit="cover"
      v-if="showImagePreview"
      @close="showImagePreview = false"
      preview-teleported />
    <PdfPreview :url="dialogPreviewUrl" v-model:open="preview" :positionsLocation="positionsLocation" />
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/chat-common.scss';

.chat-image-page {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding-left: 16px;
  &.padding-r-16 {
    padding-right: 16px;
  }
}

.chat-image-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;

  .chat-warp {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 100%;
    height: calc(100vh - 60px);
  }
}

.footer-wrapper-user {
  margin-left: auto;
  display: flex;
  justify-content: flex-end;
}
</style>
