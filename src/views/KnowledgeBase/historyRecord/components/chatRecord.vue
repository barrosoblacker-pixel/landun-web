<script setup lang="ts">
/**
 * 历史对话 详情
 * 基于：src/views/chat/layouts/chatWithId/index.vue
 * 若以上文件有调整，本文件需做对应修改，主要是展示聊天内容
 */
import type { BubbleProps } from 'vue-element-plus-x/types/Bubble';
import type { BubbleListInstance } from 'vue-element-plus-x/types/BubbleList';
import type { ThinkingStatus } from 'vue-element-plus-x/types/Thinking';
import { handleChatPreview } from '@/utils/chat/preview';
import { documentGet, documentImage } from '@/api';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import { useChatStore } from '@/store/modules/chat';
import { ref, watch } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import quoted from '@/views/chat/layouts/components/quoted.vue';
import { Picture } from '@element-plus/icons-vue';
import PdfPreview from '../../../chat/layouts/components/pdf-Preview.vue';
// import { ElMessage } from 'element-plus';

// import { useSessionStore } from '@/store/modules/session';
// const sessionStore = useSessionStore();
type MessageItem = BubbleProps & {
  key: number;
  role: 'assistant' | 'user';
  avatar: string;
  thinkingStatus?: ThinkingStatus;
  thinlCollapse?: boolean;
  reasoning_content?: string;
  id: string | number;
  reference?: {
    chunks?: {
      content: string;
      document_id?: string;
      image_id?: string;
      doc_type?: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [key: string]: any;
    }[];
    doc_aggs?: {
      doc_id: string;
      doc_name: string;
      id?: string | number;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      [key: string]: any;
    }[];
    total?: number;
  };
  session_id?: string;
  // 用户消息中上传的文件
  files?: Array<{
    id: string;
    name: string;
    extension?: string;
    mime_type?: string;
    size?: number;
    created_at?: number;
    created_by?: string;
  }>;
  // 优化：缓存引用数据，避免重复计算
  referenceData?: {
    chunks?: {
      content: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      document: any;
    }[];
  };
};

const chatStore = useChatStore();

const bubbleItems = ref<MessageItem[]>([]);
const bubbleListRef = ref<BubbleListInstance | null>(null);
// 图片URL缓存，用于存储已获取的图片URL
const imageUrlCache = ref<Record<string, string>>({});
// 用于跟踪正在进行的图片请求，避免重复调用
const pendingRequests = ref<Partial<Record<string, Promise<string>>>>({});
const chatId = ref('');
watch(
  () => chatId.value,
  async (_id_) => {
    if (_id_) {
      if (_id_ !== 'not_login') {
        await chatStore.requestChatList(`${_id_}`);
        // 请求聊天记录后，赋值回显
        bubbleItems.value = chatStore.chatMap[`${_id_}`] as MessageItem[];
        // 预加载历史消息中的图片
        await preloadImages();
        // 滚动到底部
        setTimeout(() => {
          bubbleListRef.value!.scrollToBottom();
        }, 350);
      }
    }
  },
  { immediate: true, deep: true }
);
// 预加载历史消息中的图片
const preloadImages = async () => {
  // 遍历所有消息项
  for (const item of bubbleItems.value) {
    // 检查是否有引用内容
    if (item.reference?.chunks) {
      // 遍历所有引用块
      for (const chunk of item.reference.chunks) {
        // 检查是否为图片类型
        if (chunk.doc_type === 'image' && chunk.image_id) {
          // 预加载图片缩略图，会自动缓存到imageUrlCache
          await documentImageFunc(chunk.image_id);
        }
      }
    }
  }
};
// 获取引用图片：接口返回二进制数据，转成 objectURL 缓存
const documentImageFunc = async (imageId: string) => {
  // 检查缓存中是否已有该图片，避免重复请求
  if (imageUrlCache.value[imageId]) {
    return imageUrlCache.value[imageId];
  }

  // 检查是否已有正在进行的请求，如果有则复用该请求
  if (pendingRequests.value[imageId]) {
    return pendingRequests.value[imageId];
  }

  // 创建新的请求并添加到pendingRequests中
  const request = (async () => {
    try {
      // 使用标准async/await语法调用接口
      const blob = await documentImage(imageId);
      const url = URL.createObjectURL(blob);
      // 缓存 objectURL，后续直接用
      imageUrlCache.value[imageId] = url;
      return url;
    } catch (error) {
      console.error('获取图片缩略图失败:', error);
      return '';
    } finally {
      // 请求完成后，从pendingRequests中移除
      delete pendingRequests.value[imageId];
    }
  })();

  // 存储正在进行的请求
  pendingRequests.value[imageId] = request;
  return request;
};

// 展开收起 事件展示
// function handleChange(payload: { value: boolean; status: ThinkingStatus }) {
//   console.log('value', payload.value, 'status', payload.status);
// }
// 点击文件事件预览文件 //判断是否是xlsx文件
function handleClickFile(file: { doc_id: string; doc_name?: string }) {
  let url = `${CHAT_PROXY_URL}/document/${file.doc_id}?ext=pdf&prefix=document`;
  handleChatPreview(url, file.doc_name, true);
}

// 点击用户上传的文件事件预览文件 注：实际上无法预览
// async function handleClickUserFile(file: { id: string; name: string; extension?: string; mime_type?: string }) {
//   // const docId = file.id;
//   // const fileName = file.name;
//   // // 仅允许文本/文档类文件上传，预览统一走 documentGet
//   // try {
//   //   const blob = await documentGet(docId);
//   //   const url = URL.createObjectURL(blob);
//   //   handleChatPreview(url, fileName, true);
//   // } catch (error) {
//   //   console.error('获取文件失败:', error);
//   //   ElMessage.error('文件预览失败');
//   // }
//   handleClickFile({ doc_id: file.id, doc_name: file.name });
// }

type PreviewImgProps = {
  positions?: string;
  document_id?: string;
};
type ReferenceChunk = {
  document_id?: string;
  doc_id?: string;
  document?: {
    doc_id?: string;
    id?: string;
  };
};
type ReferenceDocument = {
  doc_id?: string;
  document_id?: string;
  id?: string | number;
  doc_name?: string;
  name?: string;
};
type ReferenceMessage = {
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
};
// 缩略图引用显示的图片的方法
const handlePreviewImg = async (props: PreviewImgProps) => {
  if (!props.document_id) {
    return;
  }
  const positions = JSON.parse(props.positions || '[]'); // pdf中的坐标位置
  preview.value = true;
  const blob = await documentGet(props.document_id);
  const url = URL.createObjectURL(blob);
  dialogPreviewUrl.value = url;
  positionsLocation.value = positions;
};
const dialogPreviewUrl = ref('');
const preview = ref(false);
const positionsLocation = ref([]);
// 关闭预览时释放 blob URL，避免内存泄漏
watch(preview, (isOpen) => {
  if (!isOpen && dialogPreviewUrl.value?.startsWith('blob:')) {
    URL.revokeObjectURL(dialogPreviewUrl.value);
    dialogPreviewUrl.value = '';
  }
});

// drawer-开关
const drawerVisible = ref(false);
function showDrawer(row: { id: string }) {
  // console.log('showDrawer ===>', row.id);
  chatId.value = row.id;
  drawerVisible.value = true;
}
// drawer-关闭
function dialogClosed() {
  drawerVisible.value = false;
  chatId.value = '';
  bubbleItems.value = [];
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
defineExpose({
  showDrawer,
});
</script>

<template>
  <div class="departPosition">
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="chat-with-id-container chat-record-reset">
        <div class="chat-warp">
          <el-skeleton class="max-w-[800px] mx-auto" :loading="bubbleItems.length === 0" :rows="3" animated />
          <BubbleList ref="bubbleListRef" :list="bubbleItems" max-height="calc(100vh - 100px)">
            <template #content="{ item }">
              <!-- chat 内容走 markdown -->
              <XMarkdown allow-html v-if="item.content && item.role === 'assistant'" :markdown="item.displaycontent" class="markdown-body">
                <!-- 感叹号引用内容 实用标签拦截-->
                <template #el-icon="{ ...props }">
                  <quoted :class="props.class" :item="item" @preview-img="handlePreviewImg"></quoted>
                </template>
                <template #img="{ ...props }">
                  <div>
                    <!-- 直接使用缓存的URL，避免在模板中调用异步函数 -->
                    <el-image
                      loading="lazy"
                      @click="handlePreviewImg(props)"
                      :src="imageUrlCache[props.image_id]"
                      :alt="props.alt"
                      class="w-[40px] h-[40px] cursor-pointer"
                      :data-chunk-id="props.dataChunkId">
                      <template #error>
                        <div class="image-viewer-slot image-slot">
                          <el-icon><Picture /></el-icon>
                        </div>
                      </template>
                    </el-image>
                  </div>
                </template>
              </XMarkdown>
              <!-- user 内容 纯文本 -->
              <div v-if="item.content && item.role === 'user'" class="user-content">
                {{ item.content }}
              </div>
            </template>
            <template #footer="{ item }">
              <div class="footer-wrapper">
                <div class="footer-container">
                  <!-- 用户消息中上传的文件回显 -->
                  <div v-if="item.role === 'user' && item.files && item.files.length > 0" class="flex gap-2 flex-wrap">
                    <!-- <FilesCard @click="handleClickUserFile(value)" :name="value.name" v-for="value in item.files" :key="value.id" /> -->
                    <FilesCard :name="value.name" v-for="value in item.files" :key="value.id" />
                  </div>
                  <!-- pdf文件 -->
                  <!-- 判断没有警告图标 不展示文件 -->
                  <div v-if="item.role === 'assistant' && getCitedReferenceDocuments(item).length > 0" class="flex gap-2 flex-wrap">
                    <FilesCard
                      class="cursor-pointer"
                      @click="handleClickFile(value)"
                      :name="value.doc_name || value.name"
                      v-for="value in getCitedReferenceDocuments(item)"
                      :key="value.id || value.doc_id" />
                  </div>
                </div>
              </div>
            </template>
          </BubbleList>
        </div>
      </div>
    </DrawerDialog>
  </div>
  <PdfPreview :url="dialogPreviewUrl" v-model:open="preview" :positionsLocation="positionsLocation" />
</template>

<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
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
    .thinking-chain-warp {
      margin-bottom: 12px;
    }
  }
  :deep() {
    .el-bubble-list {
      margin: 0 auto;
      padding-top: 24px;
      max-width: 800px;
      overflow: visible;
    }
    .el-bubble {
      padding: 0 12px;
      padding-bottom: 24px;
    }
    .el-typewriter {
      overflow: hidden;
      border-radius: 12px;
    }
    .user-content {
      // 换行
      white-space: pre-wrap;
    }
    .markdown-body {
      background-color: transparent;
    }
    .markdown-elxLanguage-header-div {
      top: -25px !important;
    }

    // xmarkdown 样式
    .elx-xmarkdown-container {
      padding: 8px 4px;
    }
  }
  .chat-defaul-sender {
    width: 100%;
    margin-bottom: 22px;
  }
}
.isSelect {
  fill: #626aef;
}
.isSelectBox {
  background-color: rgb(239, 240, 253);
  border: 1px solid #626aef !important;
  border-radius: 15px;
  padding: 3px 12px;
  font-weight: 700;
}

// el-drawer 聊天内容居中
.chat-record-reset {
  margin: 0 auto;
}
.preview-dialog {
  :deep(.el-overlay) {
    .el-overlay-dialog {
      display: flex;
      align-items: center;
      justify-content: flex-end; // 修改为居中对齐
      width: 100%;

      // height: 100%;
      .el-dialog {
        margin: 0 30px 0 0 !important; // 移除默认边距
        // margin: 0 !important; // 拖动使用
        height: 95vh !important;
        min-width: 700px; // 设置一个合理的最小宽度
        max-width: 800px; // 设置一个合理的最大宽度
        .el-dialog__body {
          padding: 15px;
          height: 100%;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .preview-dialog {
    :deep(.el-overlay) {
      .el-overlay-dialog {
        display: flex;
        align-items: center;
        justify-content: center; // 修改为居中对齐
        width: 100%;

        // height: 100%;
        .el-dialog {
          margin: 0 !important; // 拖动使用
          height: 90vh !important;
          min-width: 90%; // 设置一个合理的最小宽度
          max-width: 100%; // 设置一个合理的最大宽度
          .el-dialog__body {
            padding: 15px;
            height: 100%;
          }
        }
      }
    }
  }
}
</style>
