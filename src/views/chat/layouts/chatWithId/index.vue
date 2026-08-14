<script setup lang="ts">
// 每个回话对应的聊天内容
import { ref, computed, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { DocumentCopy } from '@element-plus/icons-vue';

import { useSessionStore } from '@/store/modules/session';
import { useChatStore } from '@/store/modules/chat';
import { useUserStore } from '@/store/userStore';

import { defile } from '@/utils/jsencrypt';
import { handleChatPreview } from '@/utils/chat/preview';
import { CHAT_PROXY_URL } from '@/utils/chat/request';

import { useChatStream, type MessageItem } from '@/composables/chat/useChatStream';

defineOptions({
  name: 'ChatWithId',
});
import { useChatLogic } from '@/composables/chat/useChatLogic';

import ChatLayout from '@/views/chat/components/ChatLayout.vue';
import SpeechButton from '@/views/chat/components/SpeechButton.vue';
import PdfPreview from '@/views/chat/layouts/components/pdf-Preview.vue';
import quoted from '../components/quoted.vue';

import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';
import { FilesCard, ThoughtChain } from 'vue-element-plus-x';

interface ContentSegment {
  type: string;
  content?: string;
  id?: string;
  url?: string;
}
interface ReferenceChunk {
  document_id?: string;
  doc_id?: string;
  document?: {
    doc_id?: string;
    id?: string;
  };
}
interface ReferenceDocument {
  doc_id?: string;
  document_id?: string;
  id?: string | number;
  doc_name?: string;
  name?: string;
}
interface ReferenceMessage {
  reference?: {
    chunks?: ReferenceChunk[];
    chunk?: ReferenceChunk[];
    doc_aggs?: ReferenceDocument[];
    docAggs?: ReferenceDocument[];
  };
  referenceData?: {
    chunks?: ReferenceChunk[];
    chunk?: ReferenceChunk[];
    doc_aggs?: ReferenceDocument[];
    docAggs?: ReferenceDocument[];
  };
  content?: string;
  text?: string;
  displaycontent?: string;
}

const route = useRoute();
const sessionStore = useSessionStore();
const chatStore = useChatStore();
const userStore = useUserStore();

const { userAccount } = storeToRefs(userStore);
const { isZhiJiH5 } = storeToRefs(chatStore);

// 用户头像
const avatar = computed(() => {
  return defile(userAccount.value?.avatar ?? 'https://avatars.githubusercontent.com/u/76239030?v=4');
});

const inputValue = ref('');
const bubbleItems = ref<MessageItem[]>([]);
const isSelectThinking = ref(false);
const isLoading = ref(false);
const files = ref<FilesCardProps[]>([]);

const { startSSE, cancel, handleChatContent, addMessage } = useChatStream();
const { imageUrlCache, preview, dialogPreviewUrl, positionsLocation, handleCopyContent, documentImageFunc, preloadImages, handlePreviewImg } =
  useChatLogic(false); // false 代表标准聊天模式

watch(
  () => route.query?.id,
  async (_id_) => {
    if (_id_) {
      if (_id_ !== 'not_login') {
        const v = localStorage.getItem('chatContent');
        if (v) {
          setTimeout(() => {
            handleSubmit(v);
          }, 350);
          localStorage.removeItem('chatContent');
        }

        if (sessionStore.sessionList.length === 0) {
          await sessionStore.requestSessionList();
        } else {
          sessionStore.matchCurrentSession();
        }

        if (!v) {
          await chatStore.requestChatList(`${_id_}`);
          bubbleItems.value = (chatStore.chatMap[`${_id_}`] || []) as MessageItem[];
          await preloadImages(bubbleItems.value);
        }
      }

      if (route.query?.isSelectThinking && route.query?.isSelectThinking === '1') {
        isSelectThinking.value = true;
      }

      if (route.query?.files) {
        files.value = JSON.parse(String(route.query?.files)) || [];
      }
    }
  },
  { immediate: true, deep: true }
);

// 处理提交
async function handleSubmit(value: string) {
  if (!value.trim() && files.value.length === 0) {
    ElMessage.warning('请输入内容或上传文件');
    return;
  }

  const userFilesPayload: MessageItem['files'] =
    files.value.length > 0
      ? files.value.map((f: Record<string, unknown>) => ({
          ...((f['originalData'] as Record<string, unknown>) || {}),
          id: String(f['uid'] ?? f['id'] ?? ''),
          name: String(f['name'] ?? ''),
          extension: ((f['name'] as string) || '').split('.').pop() || '',
          mime_type: String(f['mime_type'] || (f['imgFile'] as File)?.type || ''),
          size: Number(f['size'] || f['fileSize'] || 0),
          created_at: Number(f['created_at'] || Date.now() / 1000),
          created_by: String(f['created_by'] || ''),
          preview_url: f['preview_url'] as string | undefined,
        }))
      : undefined;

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
    mode: 'ragflow',
  });
}

// 取消请求
function handleCancel() {
  cancel();
}

// 文件变化
function handleFileChange(newFiles: FilesCardProps[]) {
  files.value = newFiles;
}

// 图片预览相关状态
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
  } else {
    // 否则尝试正常预览文件
    handleClickFile(file);
  }
}

// 点击文件事件预览文件
function handleClickFile(file: Record<string, unknown>) {
  const win = window as unknown as Record<string, unknown>;
  const doc_id = (file.doc_id as string) || (file.id as string);
  const doc_name = (file.doc_name as string) || (file.name as string);

  const uni = win['uni'] as { navigateTo?: (options: { url: string }) => void } | undefined;
  if (isZhiJiH5.value && uni?.navigateTo) {
    const url = `/peoplePackages/AiFileManage/filePreview?id=${doc_id}&name=${encodeURIComponent(doc_name || '')}&prefix=document`;
    uni.navigateTo({ url });
    return;
  }
  let url = `${CHAT_PROXY_URL}/document/${doc_id}?ext=pdf&prefix=document`;
  handleChatPreview(url, doc_name as string, true);
}

// 拆分内容，提取图片占位符
function splitContent(content: string): ContentSegment[] {
  if (!content) return [];
  // 同时支持 IMAGE_ID 和 IMAGE_URL
  const parts = content.split(/\((IMAGE_ID|IMAGE_URL):([^)]+)\)/g);
  const result: ContentSegment[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    // 文本部分
    if (parts[i]) {
      result.push({ type: 'text', content: parts[i] });
    }
    // 图片部分 (i+1 为类型，i+2 为值)
    if (i + 2 < parts.length) {
      const type = parts[i + 1];
      const val = parts[i + 2];
      if (type === 'IMAGE_ID') {
        result.push({ type: 'image', id: val });
      } else if (type === 'IMAGE_URL') {
        result.push({ type: 'url', url: val });
      }
    }
  }
  return result;
}

// 获取已被正文引用的参考文档
function getCitedReferenceDocuments(message: ReferenceMessage) {
  const reference = message.reference || message.referenceData || {};
  const chunks = reference.chunks || reference.chunk || [];
  const docAggs = reference.doc_aggs || reference.docAggs || [];

  if (!chunks.length || !docAggs.length) return [];

  const content = String(message.content || message.text || '');
  const displayContent = String(message.displaycontent || '');

  const ids = new Set<number>();
  content.replace(/\[ID:(\d+)\]/g, (_, id) => {
    ids.add(Number(id));
    return _;
  });
  content.replace(/##(\d+)\$\$/g, (_, id) => {
    ids.add(Number(id));
    return _;
  });
  displayContent.replace(/data-chunk-id=["'](\d+)["']|class=["'](\d+)["']/g, (_, dataId, classId) => {
    ids.add(Number(dataId || classId));
    return _;
  });

  if (ids.size === 0) return [];

  const citedDocIds = new Set<string>();
  chunks.forEach((chunk, index) => {
    if (ids.has(index)) {
      const docId = chunk.document_id || chunk.doc_id || chunk.document?.doc_id || chunk.document?.id;
      if (docId) citedDocIds.add(docId);
    }
  });

  return docAggs.filter((doc) => {
    const docId = doc.doc_id || doc.id || doc.document_id;
    return citedDocIds.has(String(docId));
  });
}
</script>

<template>
  <div class="chat-with-id-container" :class="{ 'padding-r-16': isZhiJiH5 }">
    <div class="chat-warp">
      <el-skeleton class="max-w-[800px] mx-auto" :loading="bubbleItems.length === 0" :rows="3" animated />
      <ChatLayout
        :list="bubbleItems"
        v-model="inputValue"
        :loading="isLoading"
        v-model:thinking="isSelectThinking"
        :show-thinking="true"
        :avatar="avatar"
        :is-zhi-ji-h5="isZhiJiH5"
        :header-title="'文件信息'"
        :conversation-id="String(route.query?.conversationId ?? route.query?.id ?? '')"
        :mode="'ragflow'"
        :upload-config="{
          allowExt: ['txt', 'doc', 'docx', 'pdf', 'rtf', 'odt'],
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
          <!-- Chat 内容：根据自定义占位符拆分内容，手动穿插图片渲染 -->
          <template v-if="item.content && item.role === 'assistant'">
            <div v-for="(segment, idx) in splitContent(item.displaycontent)" :key="idx">
              <XMarkdown
                v-if="segment.type === 'text'"
                allow-html
                :markdown="segment.content"
                class="markdown-body"
                :class="{ 'markdown-body-pc': !isZhiJiH5, 'markdown-body-mobile': isZhiJiH5 }">
                <template #el-icon="{ ...props }">
                  <quoted :class="props.class" :item="item" @preview-img="handlePreviewImg"></quoted>
                </template>
              </XMarkdown>
              <!-- 处理文档 ID 图片 -->
              <img
                v-else-if="segment.type === 'image'"
                @click="handleImageClick(imageUrlCache[segment.id!])"
                :src="imageUrlCache[segment.id!]"
                class="chat-markdown-img" />
              <!-- 处理直接带路径 of 图片 (自动拼接代理地址) -->
              <img
                v-else-if="segment.type === 'url'"
                @click="handleImageClick(CHAT_PROXY_URL + segment.url!)"
                :src="CHAT_PROXY_URL + segment.url!"
                class="chat-markdown-img" />
            </div>
          </template>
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
              <!-- assistant 返回的参考文档 -->
              <template v-if="item.role === 'assistant' && getCitedReferenceDocuments(item).length > 0">
                <el-tooltip
                  v-for="value in getCitedReferenceDocuments(item)"
                  :key="value.id || value.doc_id"
                  :content="value.doc_name || value.name"
                  placement="top"
                  :show-after="500">
                  <FilesCard class="custom-files-card" @click="handleClickFile(value)" :name="value.doc_name || value.name" />
                </el-tooltip>
              </template>
            </div>
          </div>
        </template>
      </ChatLayout>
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

.chat-with-id-container {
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

  /* 解决图片在 Markdown 中被包裹导致的显示问题 */
  :deep(.markdown-body) {
    .chat-markdown-img {
      max-width: 100%;
      height: auto;
      cursor: pointer;
      display: block;
      margin: 10px 0;
      border-radius: 8px;
    }

    /* 如果图片被包裹在 inline-code-tag 中，强制其作为块级元素展示，避免高度塌陷 */
    .inline-code-tag {
      display: inline-block !important;
      padding: 0 !important;
      background: transparent !important;
      border: none !important;
      vertical-align: bottom;

      img {
        display: block !important;
      }
    }
  }
}

.footer-wrapper-user {
  margin-left: auto;
  display: flex;
  justify-content: flex-end;
}
</style>
