<template>
  <section class="chat-workspace" :class="{ 'is-app-webview': isAppWebView }">
    <aside v-if="isAppWebView" class="chat-workspace__history" :class="{ 'is-open': isHistoryOpen }">
      <div class="chat-workspace__history-head">
        <span>
          <el-icon><Collection /></el-icon>
          历史会话
          <em class="chat-workspace__history-count">{{ historyTotal || historySessions.length }} 条</em>
        </span>
        <div class="chat-workspace__history-actions">
          <el-button circle :icon="Refresh" :loading="isRefreshLoading" title="刷新会话" @click="refreshConversationList" />
          <el-button circle :icon="Plus" @click="createSession" />
        </div>
      </div>
      <el-scrollbar>
        <div class="chat-workspace__groups">
          <div v-if="!historySessions.length" class="chat-workspace__history-empty">
            <el-empty description="暂无历史会话" :image-size="72" />
          </div>
          <div
            v-for="session in sidebarHistorySessions"
            :key="session.id"
            class="chat-workspace__session-row"
            :class="{ 'is-active': activeSessionId === session.id, 'is-pinned': session.isPinned }">
            <button class="chat-workspace__session" @click="selectSession(session.id)">
              <span class="chat-workspace__session-title">
                <i v-if="session.isPinned" class="chat-workspace__session-pin">置顶</i>
                {{ session.title }}
              </span>
              <span v-if="session.updateTimeText" class="chat-workspace__session-time">{{ session.updateTimeText }}</span>
            </button>
            <el-dropdown trigger="click" @command="(command) => handleSessionCommand(command, session)">
              <button class="chat-workspace__session-menu" type="button" title="会话操作" @click.stop>
                <el-icon><MoreFilled /></el-icon>
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :command="session.isPinned ? 'unpin' : 'pin'">
                    <el-icon><CollectionTag /></el-icon>
                    {{ session.isPinned ? '取消置顶' : '置顶' }}
                  </el-dropdown-item>
                  <el-dropdown-item command="rename">
                    <el-icon><EditPen /></el-icon>
                    重命名会话
                  </el-dropdown-item>
                  <el-dropdown-item command="export">
                    <el-icon><Download /></el-icon>
                    导出会话
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" class="chat-workspace__session-menu-danger" divided>
                    <el-icon><Delete /></el-icon>
                    删除会话
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-scrollbar>
      <button v-if="hasMoreHistorySessions" class="chat-workspace__view-all" type="button" @click="openAllHistoryDialog">查看全部</button>
    </aside>

    <div v-if="isHistoryOpen" class="chat-workspace__mask" @click="isHistoryOpen = false" />
    <div v-if="isRefreshLoading" class="chat-workspace__loading-layer" aria-live="polite">
      <div class="chat-workspace__loading-card">
        <span class="chat-workspace__loading-spinner">
          <i />
          <i />
        </span>
        <span>正在刷新会话</span>
      </div>
    </div>

    <div class="chat-workspace__main" :class="{ 'is-empty-session': !currentMessages.length }">
      <header v-if="false" class="chat-workspace__header">
        <div class="chat-workspace__title">
          <el-button class="chat-workspace__menu" text :icon="Menu" @click="isHistoryOpen = true" />
          <div>
            <h1>{{ activeSession?.title || '新会话' }}</h1>
            <p>当前能力：{{ activeCapability.title }}</p>
          </div>
        </div>
      </header>

      <el-scrollbar
        ref="messagesScrollbarRef"
        class="chat-workspace__messages"
        :class="{ 'is-empty-messages': !currentMessages.length && !isAppWebView }"
        @scroll="updateMessageBottomState">
        <div class="chat-workspace__message-list">
          <div v-if="!currentMessages.length" class="chat-workspace__welcome">
            <div class="chat-workspace__welcome-icon">
              <img :src="bigZhijiIcon" alt="知几" />
            </div>
            <h2>{{ greeting }}好，知几</h2>
          </div>
          <div v-for="message in currentMessages" :key="message.id" class="chat-message" :class="`is-${message.role}`" :data-message-id="message.id">
            <div
              class="chat-message__avatar"
              :class="{ 'has-image': message.role === 'user' && avatar, 'is-assistant': message.role === 'assistant' }"
              :style="{ backgroundColor: message.role === 'user' ? '#1f2937' : '#ffffff' }">
              <img v-if="message.role === 'user' && avatar" :src="avatar" alt="" />
              <ZhijiSvg v-else-if="message.role === 'assistant'" class="chat-message__zhiji-icon" />
              <el-icon v-else><User /></el-icon>
            </div>
            <div class="chat-message__content">
              <div v-if="message.thinkingItems?.length" class="chat-message__thinking">
                <button
                  v-for="item in message.thinkingItems"
                  :key="item.id"
                  class="chat-thinking-card"
                  type="button"
                  @click="item.isDefaultExpand = !item.isDefaultExpand">
                  <span>{{ item.thinkTitle || '思考内容' }}</span>
                  <em>{{ item.isDefaultExpand ? '收起' : '展开' }}</em>
                  <XMarkdown v-if="item.isDefaultExpand" allow-html :markdown="item.thinkContent || ''" class="chat-thinking-card__content" />
                </button>
              </div>
              <div v-if="message.traceItems?.length" class="chat-message__trace">
                <div class="chat-message__trace-head">
                  <span>任务流</span>
                  <em>{{ message.traceItems.length }} 步</em>
                </div>
                <div class="chat-message__trace-list">
                  <div v-for="item in message.traceItems" :key="item.id" class="chat-trace-card" :class="`is-${item.status}`">
                    <div class="chat-trace-card__head">
                      <strong>{{ item.title }}</strong>
                      <span>
                        <i v-if="item.status === 'loading'" />
                        {{ item.statusText }}
                      </span>
                    </div>
                    <div v-if="item.summary" class="chat-trace-card__summary">{{ item.summary }}</div>
                  </div>
                </div>
              </div>
              <div v-if="getMessageCreatedAtText(message)" class="chat-message__time" :class="{ 'is-user': message.role === 'user' }">
                {{ getMessageCreatedAtText(message) }}
              </div>
              <div class="chat-message__bubble">
                <span v-if="message.loading" class="chat-message__loading">
                  <i />
                  <i />
                  <i />
                  <em>正在整理回答</em>
                </span>
                <template v-else>
                  <template v-for="(segment, index) in splitMessageContent(getRenderableMessageText(message))" :key="index">
                    <ApiMarkdown
                      v-if="segment.type === 'text' && message.role === 'assistant'"
                      :markdown="segment.content"
                      :message="message"
                      :image-url-cache="imageUrlCache"
                      class="chat-message__markdown"
                      @preview-document="previewReferenceDocument"
                      @preview-image="openImageUrl" />
                    <span v-else-if="segment.type === 'text'" class="chat-message__plain-text">{{ segment.content }}</span>
                    <img v-else class="chat-message__image" :src="resolveImageUrl(segment)" alt="" @click="openImageSegment(segment)" />
                  </template>
                </template>
              </div>
              <!-- 已发送/历史消息中的附件列表，点击后统一进入 previewFile 判断图片或文档预览。 -->
              <div v-if="message.files?.length" class="chat-message__files">
                <div
                  v-for="file in message.files"
                  :key="file.id"
                  class="chat-file-card"
                  :class="{ 'is-image': isImageFile(file) }"
                  role="button"
                  tabindex="0"
                  @click="previewFile(file)"
                  @keydown.enter.prevent="previewFile(file)"
                  @keydown.space.prevent="previewFile(file)">
                  <span class="chat-file-card__preview">
                    <img
                      v-if="isImageFile(file) && (file.local_preview_url || `${CHAT_PROXY_URL}${file.id}`)"
                      :src="file.local_preview_url || `${CHAT_PROXY_URL}${file.id}`"
                      alt="" />
                    <el-icon v-else><component :is="isImageFile(file) ? Picture : Document" /></el-icon>
                  </span>
                  <span class="chat-file-card__name">{{ file.name }}</span>
                  <el-tooltip content="下载" placement="top">
                    <button class="chat-file-card__download" type="button" @click.stop="downloadChatFile(file)">
                      <el-icon><Download /></el-icon>
                    </button>
                  </el-tooltip>
                </div>
              </div>
              <!-- 与原 chat 保持一致：切片图下方展示 reference.doc_aggs 引用文件卡片。 -->
              <div v-if="shouldShowReferenceFiles(message)" class="chat-message__references">
                <div
                  v-for="doc in getCitedReferenceDocuments(message)"
                  :key="doc.doc_id || doc.id"
                  class="chat-reference-file"
                  :title="doc.doc_name || doc.name || '引用文件'"
                  role="button"
                  tabindex="0"
                  @click="previewReferenceDocument(doc)"
                  @keydown.enter.prevent="previewReferenceDocument(doc)"
                  @keydown.space.prevent="previewReferenceDocument(doc)">
                  <span class="chat-reference-file__icon">
                    <el-icon><Document /></el-icon>
                  </span>
                  <span class="chat-reference-file__name">{{ doc.doc_name || doc.name || '引用文件' }}</span>
                  <el-tooltip content="下载" placement="top">
                    <button class="chat-reference-file__download" type="button" @click.stop="downloadChatFile(doc, true)">
                      <el-icon><Download /></el-icon>
                    </button>
                  </el-tooltip>
                </div>
              </div>
              <div v-if="!message.loading" class="chat-message__actions" :class="{ 'is-user': message.role === 'user' }">
                <el-tooltip v-if="message.role === 'user'" content="编辑" placement="top">
                  <button class="chat-message__action" type="button" @click="editMessageForResend(message)">
                    <el-icon><EditPen /></el-icon>
                  </button>
                </el-tooltip>
                <el-tooltip content="复制" placement="top">
                  <button class="chat-message__action" type="button" @click="copyMessageContent(message)">
                    <el-icon><DocumentCopy /></el-icon>
                  </button>
                </el-tooltip>
              </div>
            </div>
          </div>
          <div ref="messagesEndRef" />
        </div>
      </el-scrollbar>
      <button v-if="showScrollBottom" class="chat-workspace__scroll-bottom" type="button" title="回到底部" @click="scrollMessagesToBottom()">
        <el-icon><ArrowDown /></el-icon>
      </button>

      <footer class="chat-workspace__composer" :class="{ 'is-empty-composer': !currentMessages.length && !isAppWebView }">
        <!-- 当前输入区待发送附件，上传后先展示缩略图，点击同样复用 previewFile 预览。 -->
        <div v-if="pendingFiles.length" class="chat-workspace__pending-files">
          <button
            v-for="file in pendingFiles"
            :key="file.id"
            class="chat-upload-thumb"
            :class="{ 'is-image': isImageFile(file) }"
            type="button"
            @click="previewFile(file)">
            <span class="chat-upload-thumb__preview">
              <img
                v-if="isImageFile(file) && (file.local_preview_url || `${CHAT_PROXY_URL}${file.id}`)"
                :src="file.local_preview_url || `${CHAT_PROXY_URL}${file.id}`"
                alt="" />
              <el-icon v-else><component :is="isImageFile(file) ? Picture : Document" /></el-icon>
            </span>
            <span class="chat-upload-thumb__name">{{ file.name }}</span>
            <i @click.stop="removePendingFile(file.id)">×</i>
          </button>
        </div>
        <div class="chat-workspace__input-row">
          <input ref="fileInputRef" class="chat-workspace__file-input" type="file" multiple :accept="actualUploadAccept" @change="handleFileSelect" />
          <el-input
            ref="chatInputRef"
            v-model="chatInput"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            resize="none"
            :placeholder="composerPlaceholder"
            @paste="handleComposerPaste"
            @keydown.enter.exact.prevent="sendMessage" />
          <div class="chat-workspace__input-toolbar">
            <div class="chat-workspace__toolbar-left">
              <button
                v-if="showThinkingButton"
                class="chat-workspace__thinking-button"
                :class="{ 'is-active': isSelectThinking }"
                type="button"
                title="Thinking 模式"
                @click="isSelectThinking = !isSelectThinking">
                Thinking
              </button>
              <!-- 临时关闭：普通聊天模式暂不允许上传图片或文件；后续恢复时打开 showComposerUploadActions 条件即可。 -->
              <button
                v-if="showComposerUploadActions"
                class="chat-workspace__attach-button"
                type="button"
                title="添加附件"
                @click="triggerFileSelect('all')">
                <el-icon><Plus /></el-icon>
              </button>
              <button
                v-if="showComposerUploadActions"
                class="chat-workspace__tool-button"
                type="button"
                title="添加图片"
                @click="triggerFileSelect('image')">
                <el-icon><Picture /></el-icon>
              </button>
              <button
                v-if="showComposerUploadActions"
                class="chat-workspace__tool-button"
                type="button"
                title="添加文件"
                @click="triggerFileSelect('document')">
                <el-icon><Document /></el-icon>
              </button>
            </div>
            <el-button v-if="isLoading" class="chat-workspace__stop-button" type="primary" @click="handleCancel">停止</el-button>
            <el-button
              v-else
              class="chat-workspace__send-button"
              type="primary"
              :icon="Promotion"
              :disabled="!chatInput.trim() && pendingFiles.length === 0"
              @click="sendMessage">
              发送
            </el-button>
          </div>
        </div>
      </footer>
    </div>

    <!-- 隐藏的 Element Plus 图片预览触发器，用于在当前页面打开图片查看器。 -->
    <el-image
      v-if="showImagePreview"
      ref="previewImageRef"
      class="chat-workspace__image-preview-trigger"
      :src="currentPreviewUrl"
      :preview-src-list="previewImageList"
      :initial-index="0"
      fit="cover"
      preview-class="chat-platform-image-preview"
      preview-teleported
      @close="showImagePreview = false" />
    <MarkdownDocumentPreview
      v-model:visible="markdownPreviewVisible"
      :title="markdownPreviewTitle"
      :content="markdownPreviewContent"
      :url="markdownPreviewUrl"
      :loading="markdownPreviewLoading" />
    <FileDocumentPreview
      v-model:visible="documentPreviewVisible"
      :title="documentPreviewTitle"
      :url="documentPreviewUrl"
      :file-type="documentPreviewFileType"
      :is-office="documentPreviewIsOffice" />
    <el-dialog v-model="allHistoryVisible" title="历史会话" width="min(920px, 92vw)" append-to-body class="chat-workspace-history-dialog">
      <div class="chat-workspace-history-dialog__search">
        <el-icon><Search /></el-icon>
        <input v-model="allHistoryKeyword" type="search" placeholder="搜索历史会话" />
      </div>
      <div class="chat-workspace-history-dialog__meta">共 {{ filteredAllHistorySessions.length }} 条</div>
      <el-scrollbar
        class="chat-workspace-history-dialog__scroll"
        :class="{ 'is-searching': allHistoryKeyword.trim() }"
        @scroll="handleAllHistoryScroll">
        <div v-if="!filteredAllHistorySessions.length" class="chat-workspace-history-dialog__empty">
          <el-empty description="暂无匹配会话" :image-size="80" />
        </div>
        <button
          v-for="(session, index) in filteredAllHistorySessions"
          :key="getHistorySessionRenderKey(session, index)"
          class="chat-workspace-history-item"
          type="button"
          @click="selectSessionFromAllHistory(session)">
          <div class="chat-workspace-history-item__main">
            <span v-if="session.isPinned" class="chat-workspace-history-item__pin">
              <el-icon><CollectionTag /></el-icon>
              置顶
            </span>
            <strong>
              <template v-for="(part, index) in getHighlightedTextParts(session.title)" :key="`${session.id}-title-${index}`">
                <mark v-if="part.highlight">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </strong>
            <p>
              <template v-for="(part, index) in getHighlightedTextParts(getSessionSearchPreview(session))" :key="`${session.id}-preview-${index}`">
                <mark v-if="part.highlight">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </p>
            <div v-if="getSessionPreviewFiles(session).length" class="chat-workspace-history-item__files">
              <span
                v-for="file in getSessionPreviewFiles(session)"
                :key="file.id || file.name"
                class="chat-workspace-history-file"
                role="button"
                tabindex="0"
                @click.stop="previewHistoryFile(file)"
                @keydown.enter.stop.prevent="previewHistoryFile(file)"
                @keydown.space.stop.prevent="previewHistoryFile(file)">
                <span class="chat-workspace-history-file__icon" :class="`is-${getHistoryFileKind(file)}`">
                  <el-icon v-if="getHistoryFileKind(file) === 'image'"><Picture /></el-icon>
                  <el-icon v-else><Document /></el-icon>
                </span>
                <span class="chat-workspace-history-file__body">
                  <strong>{{ getHistoryFileName(file) }}</strong>
                  <em>{{ getHistoryFileMeta(file) }}</em>
                </span>
              </span>
            </div>
          </div>
          <div class="chat-workspace-history-item__side">
            <time>{{ session.updateTimeText }}</time>
            <span
              class="chat-workspace-history-item__pin-action"
              role="button"
              tabindex="0"
              @click.stop="togglePinSession(session)"
              @keydown.enter.stop.prevent="togglePinSession(session)"
              @keydown.space.stop.prevent="togglePinSession(session)">
              {{ session.isPinned ? '取消置顶' : '置顶' }}
            </span>
          </div>
        </button>
        <div v-if="isAllHistoryLoadingMore" class="chat-workspace-history-dialog__loading">加载中...</div>
      </el-scrollbar>
    </el-dialog>
  </section>
</template>
<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import {
  ArrowDown,
  Collection,
  CollectionTag,
  Cpu,
  Delete,
  Document,
  DocumentCopy,
  Download,
  EditPen,
  Menu,
  MoreFilled,
  Picture,
  Plus,
  Promotion,
  Refresh,
  Search,
  User,
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  createConversation,
  exportConversationPdf,
  getConversationDeatil,
  getConversationList,
  pinConversation,
  renameConversation,
  rmConversation,
  chatUploadInfo,
  documentImage,
  hazardIdentImage,
  searchConversationSessions,
  unpinConversation,
} from '@/api/chat';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import { ensureSaveToken } from '@/utils/chat/auth';
import { defile } from '@/utils/jsencrypt';
import { madeUUIDidem } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import { usePermissionStore } from '@/store/permissionStore';
import { useChatStream } from '@/composables/chat/useChatStream';
import { extractThkContentAfter } from '@/utils/chat/extractThkContentAfter';
import { useTimeGreeting } from '@/hooks/useTimeGreeting';
import bigZhijiIcon from '@/assets/icons/bigzhiji.svg?url';
import ZhijiSvg from '@/assets/icons/zhiji.svg?component';
import ApiMarkdown from './ApiMarkdown.vue';
import FileDocumentPreview from './FileDocumentPreview.vue';
import MarkdownDocumentPreview from './MarkdownDocumentPreview.vue';
import {
  getCitedReferenceDocuments,
  getMessageText,
  getReferenceChunks,
  isImageFile,
  normalizeRagflowMarkdown,
  normalizeReference,
  resolveImageSegmentUrl,
  splitMessageContent,
} from './chatWorkspace.helpers';
let VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
const route = useRoute();
const userStore = useUserStore();
const { token, userAccount } = storeToRefs(userStore);
const { permissions } = storeToRefs(usePermissionStore());

const props = defineProps({
  selectedCapability: {
    type: Object,
    default: null,
  },
  capabilityOptions: {
    type: Array,
    default: () => [],
  },
  capabilityLocked: {
    type: Boolean,
    default: false,
  },
  isAppWebView: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:selectedCapability', 'update:history-panel']);

const DEFAULT_ZHIJI_AGENT_ID = VITE_APP_ENV == 'production' ? '80ce880ee62d11f0bc047ebe7deeea10' : '8b7cade649f911f19d59a5ba37a40a50';
const HAZARD_PERMISSION_CODES = ['ai:fileManage', 'system:hazardIdent', 'system:hazardIdent:chat'];
const CHAT_HISTORY_PAGE_SIZE = 20;
// const HAZARD_IMAGE_PROMPT = '请识别这张图片中的安全隐患';
// 临时关闭普通聊天上传入口；后续若恢复普通聊天上传，改为 true 即可启用保留的上传按钮和逻辑。
const ENABLE_GENERAL_CHAT_UPLOAD = false;
const GENERAL_CAPABILITY = {
  id: 'general-chat',
  title: '普通聊天',
  description: '未选择能力时使用通用聊天模式',
  icon: Cpu,
  accent: 'slate',
  color: '#475569',
  mode: 'ragflow',
  dialogId: DEFAULT_ZHIJI_AGENT_ID,
  agentChatId: DEFAULT_ZHIJI_AGENT_ID,
};

const sessions = ref([]);
const draftSession = ref(null);
const activeSessionId = ref('');
const chatInput = ref('');
const greeting = useTimeGreeting();
const isHistoryOpen = ref(false);
// const isCapabilityMenuOpen = ref(false);
const isSelectThinking = ref(false);
const isSessionLoading = ref(false);
const isRefreshLoading = ref(false);
const allHistoryVisible = ref(false);
const allHistoryKeyword = ref('');
const allHistorySearchPage = ref(1);
const allHistorySearchTotal = ref(0);
const lastAllHistorySearchPageSize = ref(0);
const allHistorySearchSessions = ref([]);
const activeAllHistorySearchKey = ref('');
const allHistorySearchCache = ref({});
const historyPage = ref(1);
const historyTotal = ref(0);
const lastHistoryPageSize = ref(0);
const isAllHistoryLoadingMore = ref(false);
let allHistorySearchTimer = null;
const pendingFiles = ref([]);
const imageUrlCache = ref({});
const messagesScrollbarRef = ref();
const messagesEndRef = ref();
const isAtMessageBottom = ref(true);
const fileInputRef = ref();
const chatInputRef = ref();
const showImagePreview = ref(false);
const currentPreviewUrl = ref('');
const previewImageList = ref([]);
const markdownPreviewVisible = ref(false);
const markdownPreviewTitle = ref('');
const markdownPreviewContent = ref('');
const markdownPreviewUrl = ref('');
const markdownPreviewLoading = ref(false);
const documentPreviewVisible = ref(false);
const documentPreviewTitle = ref('');
const documentPreviewUrl = ref('');
const documentPreviewFileType = ref('');
const documentPreviewIsOffice = ref(false);
const previewImageRef = ref();
const isAppWebView = computed(() => {
  const sourceType = String(route.query?.sourceType || new URLSearchParams(window.location.search).get('sourceType') || '');
  const storedAppFlag = window.sessionStorage?.getItem('isZhiJiH5') === 'true';
  const userAgent = window.navigator?.userAgent || '';
  const hasAppRuntimeSignal = typeof window.plus !== 'undefined' || /Html5Plus|DCloud|uni-app/i.test(userAgent);
  const canUseStoredAppFlag = storedAppFlag && (hasAppRuntimeSignal || window.innerWidth < 960);
  return props.isAppWebView || sourceType === 'App' || sourceType === 'App_harmony' || canUseStoredAppFlag || hasAppRuntimeSignal;
});
const isHarmonyAppWebView = computed(() => {
  const sourceType = String(route.query?.sourceType || new URLSearchParams(window.location.search).get('sourceType') || '');
  return sourceType === 'App_harmony' || getAuthSyncSourceType() === 'App_harmony' || isHarmonyUserAgent();
});

function getAuthSyncSourceType() {
  try {
    const authSync = route.query?.auth_sync || new URLSearchParams(window.location.search).get('auth_sync') || '';
    const raw = Array.isArray(authSync) ? authSync[0] : authSync;
    if (!raw) return '';
    return String(JSON.parse(decodeURIComponent(raw))?.sourceType || '');
  } catch {
    return '';
  }
}

function isHarmonyUserAgent() {
  return /(harmony|ohos)/i.test(window.navigator?.userAgent || '');
}

const { startSSE, cancel, handleChatContent, addMessage, isLoading } = useChatStream({
  onError: (error) => {
    console.error('ApiPlatform chat stream error:', error);
    ElMessage.error('消息发送失败，请稍后重试');
  },
});

const activeCapability = computed(() => props.selectedCapability || GENERAL_CAPABILITY);
const currentCapabilityId = computed(() => String(activeCapability.value.id || GENERAL_CAPABILITY.id));
const selectedCapabilityMode = computed(() => String(props.selectedCapability?.mode || ''));
const fallbackConversationDialogId = computed(() => String(route.query?.agentChatId || DEFAULT_ZHIJI_AGENT_ID));
const fallbackChatDialogId = computed(() => String(route.query?.dialogId || route.query?.agentChatId || DEFAULT_ZHIJI_AGENT_ID));
// 原 chat 的会话列表创建使用 agentChatId，真正发送和详情使用 dialogId。
const conversationDialogId = computed(() => {
  if (props.selectedCapability) {
    return String(props.selectedCapability.agentChatId || (selectedCapabilityMode.value === 'classify' ? fallbackConversationDialogId.value : ''));
  }
  return fallbackConversationDialogId.value;
});
const chatDialogId = computed(() => {
  if (props.selectedCapability) {
    return String(
      props.selectedCapability.dialogId ||
        props.selectedCapability.agentChatId ||
        (selectedCapabilityMode.value === 'classify' ? fallbackChatDialogId.value : '')
    );
  }
  return fallbackChatDialogId.value;
});
const activeSession = computed(
  () =>
    sessions.value.find((item) => item.id === activeSessionId.value) || (draftSession.value?.id === activeSessionId.value ? draftSession.value : null)
);
// 仅隐患识别切换到 classify，其余能力复用 ragflow 聊天链路。
const currentChatMode = computed(() => String(activeCapability.value.mode || 'ragflow'));
const isGeneralChatMode = computed(() => currentCapabilityId.value === GENERAL_CAPABILITY.id);
const showThinkingButton = computed(() => !isGeneralChatMode.value && currentChatMode.value !== 'classify');
const composerPlaceholder = computed(() => {
  if (isAppWebView.value) {
    return currentChatMode.value === 'classify' ? '哪里不对劲？我来帮你看' : '来点问题，我接得住';
  }
  return currentChatMode.value === 'classify'
    ? '描述隐患或上传图片进行识别，Enter 发送，Shift + Enter 换行'
    : `向 ${activeCapability.value.title} 提问，Enter 发送，Shift + Enter 换行`;
});
const showComposerUploadActions = computed(() => currentChatMode.value === 'classify' || !isGeneralChatMode.value || ENABLE_GENERAL_CHAT_UPLOAD);
const defaultUploadAccept = computed(() => (currentChatMode.value === 'classify' ? 'image/*' : '.txt,.doc,.docx,.pdf,.rtf,.odt,image/*'));
const explicitUploadAccept = ref('');
const actualUploadAccept = computed(() => explicitUploadAccept.value || defaultUploadAccept.value);
const currentMessages = computed(() => activeSession.value?.messages || []);
const showScrollBottom = computed(() => currentMessages.value.length > 0 && !isAtMessageBottom.value);
const avatar = computed(() => defile(userAccount.value?.avatar || '') || '');
// const capabilityMenuOptions = computed(() => [GENERAL_CAPABILITY, ...props.capabilityOptions]);
const hasHazardPermission = computed(() => {
  const permissionCodes = Array.isArray(permissions.value) ? permissions.value : [];
  return HAZARD_PERMISSION_CODES.some((code) => permissionCodes.includes(code));
});
const historySessions = computed(() => {
  // 历史列表只展示服务端会话；本地草稿仅用于空聊天页承载，首条消息发送后再进入历史。
  if (!sessions.value.length) return [];

  if (currentChatMode.value === 'classify') {
    return hasHazardPermission.value ? sessions.value.filter((session) => getSessionType(session) === 'classify') : [];
  }

  return sessions.value.filter((session) => getSessionType(session) === 'ragflow');
});
const sidebarHistorySessions = computed(() => historySessions.value.slice(0, CHAT_HISTORY_PAGE_SIZE));
const hasMoreHistorySessions = computed(() => historySessions.value.length > 0);
const hasMoreLoadedHistory = computed(() => {
  if (historyTotal.value) return sessions.value.length < historyTotal.value;
  return lastHistoryPageSize.value >= CHAT_HISTORY_PAGE_SIZE;
});
const filteredAllHistorySessions = computed(() => {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (!keyword) return dedupeSessions(historySessions.value);
  return allHistorySearchSessions.value;
});
const hasMoreSearchHistory = computed(() => {
  if (allHistorySearchTotal.value) return allHistorySearchSessions.value.length < allHistorySearchTotal.value;
  return lastAllHistorySearchPageSize.value >= CHAT_HISTORY_PAGE_SIZE;
});

watchEffect(() => {
  if (isAppWebView.value) {
    emit('update:history-panel', null);
    return;
  }
  emit('update:history-panel', {
    sessions: sidebarHistorySessions.value,
    activeSessionId: activeSessionId.value,
    count: historyTotal.value || historySessions.value.length,
    loading: isRefreshLoading.value || isSessionLoading.value,
    hasMore: hasMoreHistorySessions.value,
    emptyText: '暂无历史会话',
    onRefresh: refreshConversationList,
    onCreate: createSession,
    onSelect: selectSession,
    onCommand: handleSessionCommand,
    onViewAll: openAllHistoryDialog,
  });
});

watch(
  currentChatMode,
  (mode) => {
    if (mode === 'classify') {
      isSelectThinking.value = false;
    }
  },
  { immediate: true }
);

watch(
  () => {
    const msgs = currentMessages.value;
    if (!msgs.length) return [];
    const last = msgs[msgs.length - 1];
    return [msgs.length, last.content, last.loading];
  },
  async () => {
    // 用户已离开底部时不强制跟随流式回复，避免阅读历史消息时视图被拉回最新消息。
    if (isAtMessageBottom.value) {
      await scrollMessagesToBottom();
    } else {
      await nextTick();
      updateMessageBottomState();
    }
  }
);

watch(currentCapabilityId, async (next, prev) => {
  if (next === prev) return;
  pendingFiles.value = [];
  imageUrlCache.value = {};
  activeSessionId.value = '';
  await loadConversationList({ openNewSession: true });
});

watch(hasHazardPermission, async (next, prev) => {
  if (next === prev) return;
  if (!next && getSessionType(activeSession.value) === 'classify') {
    emit('update:selectedCapability', null);
  }
  activeSessionId.value = '';
  await loadConversationList({ openNewSession: true });
});

watch(allHistoryKeyword, (keyword) => {
  if (!allHistoryVisible.value) return;
  window.clearTimeout(allHistorySearchTimer);
  allHistorySearchTimer = window.setTimeout(() => {
    const normalizedKeyword = normalizeSearchText(keyword);
    if (!normalizedKeyword) {
      resetAllHistorySearch();
      return;
    }
    fetchAllHistorySearch(1, true);
  }, 300);
});

watch(allHistoryVisible, (visible) => {
  if (!visible) {
    window.clearTimeout(allHistorySearchTimer);
  }
});

// // 切换当前选中的能力。
// function selectCapability(capability) {
//   if (props.capabilityLocked) return;
//   emit('update:selectedCapability', capability.id === GENERAL_CAPABILITY.id ? null : capability);
//   isCapabilityMenuOpen.value = false;
// }

// // 打开或关闭能力选择菜单。
// function toggleCapabilityMenu() {
//   if (props.capabilityLocked) {
//     isCapabilityMenuOpen.value = false;
//     return;
//   }
//   isCapabilityMenuOpen.value = !isCapabilityMenuOpen.value;
// }

// 刷新当前模式的会话列表。
async function refreshConversationList() {
  if (isRefreshLoading.value) return;
  isRefreshLoading.value = true;
  try {
    await ensureSaveToken();
    const { sessions: historySessions, total } = await fetchConversationHistoryPage(1);
    historyPage.value = 1;
    historyTotal.value = total;
    lastHistoryPageSize.value = historySessions.length;
    const mergedSessions = historySessions.map((item) => {
      const current = sessions.value.find((session) => getSessionId(session) === getSessionId(item));
      if (!current) return item;
      return {
        ...current,
        ...item,
        messages: current.messages?.length ? current.messages : item.messages || [],
      };
    });
    sessions.value = sortPinnedSessions(dedupeSessions(mergedSessions));
  } finally {
    isRefreshLoading.value = false;
  }
}

// 切换到指定历史会话。
async function selectSession(sessionId, options = {}) {
  draftSession.value = null;
  activeSessionId.value = sessionId;
  isAtMessageBottom.value = !options.skipAutoBottom;
  isHistoryOpen.value = false;
  await loadChatHistory(sessionId);
}

// 创建本地草稿会话。
function createSession() {
  // 新会话先生成本地草稿，不立即落到 sessions，避免历史列表出现未发送内容的空会话。
  const now = madeUUIDidem();
  draftSession.value = {
    id: now,
    title: '新会话',
    capabilityId: currentCapabilityId.value,
    dialogId: chatDialogId.value,
    conversationDialogId: conversationDialogId.value,
    mode: currentChatMode.value,
    type: currentChatMode.value,
    update_time: Date.now(),
    isLocal: true,
    messages: [],
  };
  activeSessionId.value = draftSession.value.id;
  isAtMessageBottom.value = true;
  isHistoryOpen.value = false;
  pendingFiles.value = [];
  chatInput.value = '';
}

// 将消息列表滚动到底部。
async function scrollMessagesToBottom(behavior = 'smooth') {
  await nextTick();
  const wrap = messagesScrollbarRef.value?.wrapRef;
  if (wrap) {
    wrap.scrollTo({ top: wrap.scrollHeight, behavior });
  } else {
    messagesEndRef.value?.scrollIntoView({ behavior, block: 'end' });
  }
  requestAnimationFrame(updateMessageBottomState);
}

async function scrollMessageIntoView(messageId, behavior = 'smooth') {
  await nextTick();
  const wrap = messagesScrollbarRef.value?.wrapRef;
  const target = Array.from(wrap?.querySelectorAll?.('.chat-message') || []).find((item) => item.dataset.messageId === String(messageId));
  if (wrap && target) {
    const top = target.offsetTop - wrap.clientHeight * 0.18;
    wrap.scrollTo({ top: Math.max(0, top), behavior });
    requestAnimationFrame(updateMessageBottomState);
    return true;
  }
  return false;
}

async function scrollToSearchMatchedMessage(keyword, behavior = 'auto', messageId = '') {
  const normalizedKeyword = normalizeSearchText(keyword);
  if (!normalizedKeyword) {
    await scrollMessagesToBottom(behavior);
    return;
  }
  await nextTick();
  if (messageId && (await scrollMessageIntoView(messageId, behavior))) return;
  const target = currentMessages.value.find((message) => normalizeSearchText(getMessageSearchText(message)).includes(normalizedKeyword));
  if (target && (await scrollMessageIntoView(target.id, behavior))) return;
  await scrollMessagesToBottom(behavior);
}

// 更新当前是否处于消息底部。
function updateMessageBottomState() {
  const wrap = messagesScrollbarRef.value?.wrapRef;
  if (!wrap) {
    isAtMessageBottom.value = true;
    return;
  }
  isAtMessageBottom.value = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 48;
}

// 历史会话右侧操作入口，重命名和导出暂保持原占位行为。
async function handleSessionCommand(command, session) {
  if (command === 'pin' || command === 'unpin') {
    await togglePinSession(session, command === 'pin');
    return;
  }
  if (command === 'rename') {
    await renameSession(session);
    return;
  }
  if (command === 'delete') {
    await confirmDeleteSession(session.id);
    return;
  }
  if (command === 'export') {
    await exportSession(session);
    return;
  }
  ElMessage.info('功能开发中');
}

async function togglePinSession(session, nextPinned = !session?.isPinned) {
  if (!session?.id || session.isLocal) return;
  const sessionId = String(session.id);
  const mode = session.type || currentChatMode.value;
  try {
    if (nextPinned) {
      await pinConversation({ conversation_id: sessionId, mode });
    } else {
      await unpinConversation({ conversation_id: sessionId, mode });
    }
    updateSessionPinned(sessionId, nextPinned);
    ElMessage.success(nextPinned ? '已置顶' : '已取消置顶');
  } catch (error) {
    console.error('togglePinSession:', error);
    ElMessage.error(nextPinned ? '置顶失败' : '取消置顶失败');
  }
}

function updateSessionPinned(sessionId, isPinned) {
  const update = (item) => (getSessionId(item) === sessionId ? { ...item, is_pinned: isPinned, isPinned } : item);
  sessions.value = sortPinnedSessions(sessions.value.map(update));
  allHistorySearchSessions.value = allHistorySearchSessions.value.map(update);
  if (draftSession.value?.id === sessionId) {
    draftSession.value = update(draftSession.value);
  }
}

function sortPinnedSessions(items) {
  return [...items].sort((a, b) => {
    const pinnedDelta = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
    if (pinnedDelta) return pinnedDelta;
    return getSessionSortTime(b) - getSessionSortTime(a);
  });
}

function getSessionSortTime(session) {
  const value =
    session?.update_time || session?.updateTime || session?.update_date || session?.create_time || session?.createTime || session?.create_date;
  if (typeof value === 'number') return value;
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function insertSessionAfterPinned(session) {
  const sessionId = getSessionId(session);
  if (!sessionId || sessions.value.some((item) => getSessionId(item) === sessionId)) return;
  const baseSessions = sessions.value.filter((item) => getSessionId(item) !== sessionId);
  const insertIndex = baseSessions.findIndex((item) => !item.isPinned);
  const nextSessions =
    insertIndex < 0 ? [...baseSessions, session] : [...baseSessions.slice(0, insertIndex), session, ...baseSessions.slice(insertIndex)];
  sessions.value = dedupeSessions(nextSessions);
}

async function renameSession(session) {
  if (!session?.id || session.isLocal) return;
  try {
    const { value } = await ElMessageBox.prompt('请输入新的会话名称', '重命名会话', {
      confirmButtonText: '保存',
      cancelButtonText: '取消',
      inputValue: session.title || '',
      inputPattern: /^(?!\s*$).{1,50}$/,
      inputErrorMessage: '会话名称不能为空，最多 50 个字符',
    });
    const nextName = String(value || '').trim();
    if (!nextName || nextName === session.title) return;
    await renameConversation({
      conversation_id: String(session.id),
      name: nextName,
      mode: session.type || currentChatMode.value,
    });
    updateSessionTitle(session.id, nextName);
    ElMessage.success('重命名成功');
  } catch (error) {
    if (error === 'cancel' || error === 'close') return;
    console.error('renameSession:', error);
    ElMessage.error('重命名失败');
  }
}

function updateSessionTitle(sessionId, title) {
  const update = (item) => (item.id === sessionId ? { ...item, title, name: title } : item);
  sessions.value = sessions.value.map(update);
  allHistorySearchSessions.value = allHistorySearchSessions.value.map(update);
  if (draftSession.value?.id === sessionId) {
    draftSession.value = update(draftSession.value);
  }
}

async function exportSession(session) {
  if (!session?.id || session.isLocal) return;
  try {
    const blob = await exportConversationPdf({
      conversation_id: String(session.id),
      mode: session.type || currentChatMode.value,
    });
    downloadBlob(blob, `${sanitizeFileName(session.title || '历史会话')}.pdf`);
    ElMessage.success('导出会话成功');
  } catch (error) {
    console.error('exportSession:', error);
    ElMessage.error('导出会话失败');
  }
}

function sanitizeFileName(name) {
  return String(name || '历史会话')
    .replace(/[\\/:*?"<>|]/g, '_')
    .slice(0, 80);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function confirmDeleteSession(sessionId) {
  try {
    await ElMessageBox.confirm('确定删除该会话？', '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger',
    });
  } catch {
    return;
  }
  await deleteSession(sessionId);
}

// 归一化聊天消息结构，兼容历史和实时流式消息。
function normalizeMessage(message, index, conversation) {
  const isUser = message.role === 'user';
  const rawContent = message.content || message.text || '';
  const reference = getHistoryMessageReference(message, conversation);
  const thinkingItems = buildThinkingItems(rawContent);
  const traceItems = normalizeTraceItems(message.traceItems || message.trace || message.traces);

  let parsedFiles = message.files || [];
  if (typeof parsedFiles === 'string') {
    try {
      parsedFiles = JSON.parse(parsedFiles);
    } catch {
      parsedFiles = [];
    }
  }

  return {
    ...message,
    key: message.id || index,
    id: message.id || madeUUIDidem(),
    role: isUser ? 'user' : 'assistant',
    content: rawContent,
    reference,
    displaycontent: message.displaycontent || (reference ? extractThkContentAfter(rawContent, reference) : rawContent),
    thinkingItems,
    traceItems,
    thinkingStatus: thinkingItems.length ? 'end' : message.thinkingStatus,
    loading: false,
    files: parsedFiles,
  };
}

// 从历史会话数据中获取引用信息。
function getHistoryMessageReference(message, conversation) {
  const messageReference = normalizeReference(message.reference || message.referenceData);
  if (hasReferenceContent(messageReference)) return messageReference;
  if (message.role !== 'assistant') return undefined;

  const conversationReference = normalizeReference(conversation?.reference);
  if (hasReferenceContent(conversationReference)) return conversationReference;

  let conversationMessages = Array.isArray(conversation?.message) ? conversation.message : [];
  if (conversationMessages[0]?.role === 'assistant') {
    conversationMessages = conversationMessages.slice(1);
  }
  const assistantMessages = conversationMessages.filter((item) => item.role === 'assistant');
  const referenceIndex = assistantMessages.findIndex((item) => item.id === message.id);
  const conversationReferences = parseReferenceList(conversation?.reference);
  return normalizeReference(conversationReferences[referenceIndex]);
}

// 判断引用对象是否包含可展示内容。
function hasReferenceContent(reference) {
  if (!reference) return false;
  return ['chunks', 'chunk', 'doc_aggs', 'docAggs', 'documents', 'docs', 'files'].some((key) => {
    const value = reference[key];
    if (Array.isArray(value)) return value.length > 0;
    return value && typeof value === 'object' && Object.keys(value).length > 0;
  });
}

// 解析引用字段中的 JSON 字符串。
function parseReferenceList(reference) {
  if (!reference) return [];
  if (typeof reference === 'string') {
    try {
      return parseReferenceList(JSON.parse(reference));
    } catch {
      return [];
    }
  }
  if (Array.isArray(reference)) return reference;
  if (typeof reference === 'object') return Object.values(reference);
  return [];
}

// 将回答中的思考内容拆成可展开条目。
function buildThinkingItems(content) {
  const items = [];
  const regex = /<think>([\s\S]*?)<\/think>/g;
  let match;
  let index = 0;
  while ((match = regex.exec(content || '')) !== null) {
    const thinkContent = match[1]?.trim();
    if (!thinkContent) continue;
    index += 1;
    items.push({
      id: `history-think-${index}-${match.index}`,
      thinkTitle: index === 1 ? '思考内容' : `思考内容 (${index})`,
      thinkContent,
      status: 'success',
      isDefaultExpand: false,
    });
  }
  return items;
}

// 将历史消息里的任务流字段统一成可渲染列表。
function normalizeTraceItems(value) {
  const items = Array.isArray(value) ? value : [];
  return items
    .map((item, index) => {
      if (!item) return null;
      const title = String(item.title || item.tool_name || item.type || '执行流程').trim() || '执行流程';
      const status = ['loading', 'error'].includes(String(item.status)) ? String(item.status) : 'success';
      return {
        id: String(item.id || `trace-${index}`),
        title,
        status,
        statusText: String(item.statusText || item.status || (status === 'loading' ? '进行中' : status === 'error' ? '失败' : '已完成')),
        summary: String(item.summary || item.output?.summary || item.output || item.message || item.text || '').trim(),
      };
    })
    .filter(Boolean);
}

// 获取会话类型。
function getSessionType(session) {
  return session?.type || session?.mode ? String(session.type || session.mode).trim() : '';
}

// 判断会话是否属于当前聊天模式。
function isSessionForCurrentMode(session) {
  const sessionType = getSessionType(session);
  return !sessionType || sessionType === currentChatMode.value;
}

// 格式化会话更新时间。
function formatSessionTime(createdAt) {
  if (!createdAt) return '';
  const timestamp = Number(createdAt);
  const date = Number.isNaN(timestamp) ? new Date(createdAt) : new Date(timestamp > 100000000000 ? timestamp : timestamp * 1000);
  if (Number.isNaN(date.getTime())) return '';

  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 格式化消息创建时间。
function getMessageCreatedAtText(message) {
  return formatSessionTime(
    message?.created_at || message?.createdAt || message?.create_time || message?.createTime || message?.update_time || message?.updateTime
  );
}

// 从不同响应结构中提取会话列表。
function getConversationListData(response) {
  const data = typeof response?.data === 'string' ? safeJsonParse(response.data) : response?.data || response?.rows || response || [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.list)) return data.list;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.sessions)) return data.sessions;
  if (Array.isArray(data?.conversations)) return data.conversations;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function getConversationTotal(response) {
  const data = typeof response?.data === 'string' ? safeJsonParse(response.data) : response?.data || response?.rows || response || {};
  const total = data.total ?? data.count ?? data.total_count ?? data.totalCount;
  return Number(total || 0);
}

// 安全解析 JSON 字符串。
function safeJsonParse(value) {
  try {
    return JSON.parse(value || '{}');
  } catch {
    return {};
  }
}

// 归一化会话列表项。
function normalizeSession(item, fallback = {}) {
  const conversationId = String(item.id || item.conversation_id || item.conversationId || madeUUIDidem());
  const sessionType = getSessionType(item) || fallback.mode || 'ragflow';
  const dialogId = item.dialog_id || item.dialogId || fallback.dialogId || chatDialogId.value;
  const updateTime = item.update_time || item.updateTime || item.update_date || item.create_time || item.createTime || item.create_date || '';
  const isPinned = Boolean(item.is_pinned ?? item.isPinned);
  return {
    ...item,
    id: conversationId,
    title: item.name || item.sessionTitle || item.title || '新会话',
    capabilityId: currentCapabilityId.value,
    dialogId,
    conversationDialogId: dialogId || conversationDialogId.value,
    type: sessionType,
    mode: sessionType,
    update_time: updateTime,
    updateTimeText: formatSessionTime(updateTime),
    is_pinned: isPinned,
    isPinned,
    messages: [],
    isLocal: false,
  };
}

function dedupeSessions(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = getSessionId(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getSessionId(session) {
  return String(session?.id || session?.conversationId || session?.conversation_id || '');
}

function mergeSessionIntoVisibleHistoryTail(cleanSession) {
  const sessionId = getSessionId(cleanSession);
  const existingIndex = sessions.value.findIndex((item) => getSessionId(item) === sessionId);
  const visibleSessions = sidebarHistorySessions.value;
  const visibleIndex = visibleSessions.findIndex((item) => getSessionId(item) === sessionId);
  const sessionType = getSessionType(cleanSession) || currentChatMode.value;
  const nextSession = { ...cleanSession, type: sessionType, mode: sessionType };

  if (existingIndex >= 0 && visibleIndex >= 0) {
    sessions.value = sessions.value.map((item, index) => (index === existingIndex ? { ...item, ...cleanSession } : item));
    return;
  }

  if (!visibleSessions.length) {
    sessions.value = dedupeSessions([...sessions.value.filter((item) => getSessionId(item) !== sessionId), nextSession]);
    return;
  }

  const tailVisibleSession = visibleSessions[Math.min(visibleSessions.length, CHAT_HISTORY_PAGE_SIZE) - 1];
  const baseSessions = sessions.value.filter((item) => getSessionId(item) !== sessionId);
  const tailRawIndex = baseSessions.findIndex((item) => getSessionId(item) === getSessionId(tailVisibleSession));
  const insertIndex = tailRawIndex < 0 ? baseSessions.length : visibleSessions.length >= CHAT_HISTORY_PAGE_SIZE ? tailRawIndex : tailRawIndex + 1;
  sessions.value = dedupeSessions([...baseSessions.slice(0, insertIndex), nextSession, ...baseSessions.slice(insertIndex)]);
}

function getHistorySearchMessageId(session) {
  return String(session?.message_id || session?.messageId || session?.msg_id || session?.msgId || '');
}

function getHistorySearchResultKey(session) {
  return getHistorySearchMessageId(session) || String(session?.id || session?.conversationId || session?.conversation_id || '');
}

function getHistorySessionRenderKey(session, index) {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (!keyword) return String(session?.id || session?.conversationId || session?.conversation_id || index);
  const messageKey = getHistorySearchMessageId(session);
  return messageKey || `${getHistorySearchResultKey(session)}-${index}`;
}

function normalizeSearchText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// function buildSessionSearchText(session) {
//   const fileText = getSessionPreviewFiles(session)
//     .map((file) => getHistoryFileName(file))
//     .join(' ');
//   return [session.title, session.updateTimeText, session.name, getSessionSearchPreview(session), getSessionAnswerPreview(session), getSessionRawPreviewText(session), fileText]
//     .filter(Boolean)
//     .join(' ');
// }

function getHighlightedTextParts(value) {
  const text = String(value || '');
  const keyword = String(allHistoryKeyword.value || '').trim();
  if (!keyword) return [{ text, highlight: false }];
  const lowerText = text.toLowerCase();
  const lowerKeyword = keyword.toLowerCase();
  const parts = [];
  let cursor = 0;
  let index = lowerText.indexOf(lowerKeyword);
  while (index >= 0) {
    if (index > cursor) {
      parts.push({ text: text.slice(cursor, index), highlight: false });
    }
    parts.push({ text: text.slice(index, index + keyword.length), highlight: true });
    cursor = index + keyword.length;
    index = lowerText.indexOf(lowerKeyword, cursor);
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), highlight: false });
  }
  return parts.length ? parts : [{ text, highlight: false }];
}

function getSessionSearchPreview(session) {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (keyword) {
    const matchedPreview = getSessionMatchedPreview(session, keyword);
    if (matchedPreview) return matchedPreview;
  }
  const answerPreview = getSessionAnswerPreview(session);
  if (answerPreview) return answerPreview;
  const rawPreview = getSessionRawPreviewText(session);
  if (rawPreview) return cleanSessionPreviewText(rawPreview).slice(0, 160);
  const fileNames = getSessionPreviewFiles(session).map(getHistoryFileName).filter(Boolean).slice(-4).join('、');
  return fileNames ? `附件：${fileNames}` : '暂无会话摘要';
}

function getSessionMatchedPreview(session, keyword) {
  const candidates = getSessionSearchCandidates(session);
  const match = candidates.find((text) => normalizeSearchText(text).includes(keyword));
  return match ? buildKeywordSnippet(match, keyword) : '';
}

function getSessionAnswerPreview(session) {
  const messages = getSessionPreviewMessages(session);
  const assistantText = messages
    .filter((message) => String(message?.role || '').toLowerCase() === 'assistant')
    .map((message) => getMessageText(message))
    .find((text) => String(text || '').trim());
  const answerText = extractPlainPreviewText(
    session.answer || session.response || session.reply || session.assistant || session.assistant_message || session.assistantMessage
  );
  const preview = assistantText || answerText;
  return preview ? cleanSessionPreviewText(preview).slice(0, 160) : '';
}

function getSessionSearchCandidates(session) {
  const directFields = [
    session.matched_content,
    session.matchedContent,
    session.hit_content,
    session.hitContent,
    session.highlight,
    session.highlight_content,
    session.highlightContent,
    session.snippet,
    session.summary,
    session.description,
    session.preview,
    session.message_content,
    session.messageContent,
    session.content,
    session.question,
    session.query,
    session.answer,
    session.response,
    session.reply,
    session.last_message,
    session.lastMessage,
    session.first_message,
    session.firstMessage,
    session.title,
    session.name,
  ];
  const messageFields = getSessionPreviewMessages(session).flatMap((message) => [
    message.content,
    message.displaycontent,
    message.displayContent,
    message.text,
    message.message,
    message.answer,
    message.question,
    ...(message.files || []).map((file) => file?.name || file?.original_name || ''),
  ]);
  return [...directFields, ...messageFields].map(extractPlainPreviewText).map(cleanSessionPreviewText).filter(Boolean);
}

function buildKeywordSnippet(value, keyword) {
  const text = cleanSessionPreviewText(value);
  const normalizedText = normalizeSearchText(text);
  const index = normalizedText.indexOf(keyword);
  if (index < 0) return text.slice(0, 160);
  const start = Math.max(0, index - 48);
  const end = Math.min(text.length, index + keyword.length + 96);
  return `${start > 0 ? '...' : ''}${text.slice(start, end)}${end < text.length ? '...' : ''}`;
}

function getSessionPreviewMessages(session) {
  const candidates = [session.messages, session.message, session.history, session.chat_history, session.chatHistory];
  const messages = candidates.find((item) => Array.isArray(item));
  return messages || [];
}

function getSessionRawPreviewText(session) {
  const fields = [
    session.summary,
    session.description,
    session.desc,
    session.preview,
    session.abstract,
    session.message_content,
    session.messageContent,
    session.content,
    session.question,
    session.query,
    session.answer,
    session.last_message,
    session.lastMessage,
    session.first_message,
    session.firstMessage,
  ];
  for (const value of fields) {
    const text = extractPlainPreviewText(value);
    if (text) return text;
  }
  const fileNames = getSessionPreviewFiles(session).map(getHistoryFileName).filter(Boolean).slice(-4).join('、');
  return fileNames ? `附件：${fileNames}` : '';
}

function getSessionPreviewFiles(session) {
  const messages = getSessionPreviewMessages(session);
  const candidates = [
    session.files,
    session.file,
    session.artifacts,
    session.artifact,
    session.attachments,
    session.attachment,
    session.documents,
    session.document,
    session.images,
    session.image,
    session.session_files,
    session.sessionFiles,
    session.conversation_files,
    session.conversationFiles,
    session.message_files,
    session.messageFiles,
    session.file_list,
    session.fileList,
    session.document_list,
    session.documentList,
    session.image_list,
    session.imageList,
    ...messages.flatMap((message) => [
      message.files,
      message.file,
      message.artifacts,
      message.artifact,
      message.attachments,
      message.attachment,
      message.session_files,
      message.sessionFiles,
      message.conversation_files,
      message.conversationFiles,
      message.message_files,
      message.messageFiles,
      message.file_list,
      message.fileList,
      message.document_list,
      message.documentList,
      message.image_list,
      message.imageList,
    ]),
  ];
  const files = candidates.flatMap(expandHistoryFileCandidate).filter(Boolean);
  return dedupeHistoryFiles(files).slice(-4);
}

function expandHistoryFileCandidate(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.flatMap(expandHistoryFileCandidate);
  if (typeof value === 'string') return [{ name: getHistoryFileNameFromUrl(value), url: value }];
  if (typeof value === 'object') {
    const nested = [
      value.files,
      value.file,
      value.items,
      value.list,
      value.records,
      value.rows,
      value.attachments,
      value.documents,
      value.images,
      value.session_files,
      value.conversation_files,
      value.message_files,
      value.file_list,
      value.document_list,
      value.image_list,
    ].find((item) => Array.isArray(item));
    if (nested) return expandHistoryFileCandidate(nested);
    return [value];
  }
  return [];
}

function dedupeHistoryFiles(files) {
  const seen = new Set();
  return files.filter((file) => {
    const key = String(file?.id || file?.file_id || file?.url || file?.preview_url || file?.download_url || getHistoryFileName(file));
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getHistoryFileName(file) {
  return String(
    file?.name ||
      file?.original_name ||
      file?.filename ||
      file?.file_name ||
      file?.title ||
      getHistoryFileNameFromUrl(file?.url || file?.preview_url || file?.download_url) ||
      '文件'
  );
}

function getHistoryFileNameFromUrl(url) {
  const text = String(url || '');
  if (!text) return '';
  try {
    return decodeURIComponent(new URL(text, window.location.origin).pathname.split('/').filter(Boolean).pop() || '');
  } catch {
    return decodeURIComponent(text.split('/').filter(Boolean).pop() || '');
  }
}

function getHistoryFileExt(file) {
  const name = getHistoryFileName(file);
  return String(file?.extension || file?.ext || file?.format || name.split('.').pop() || 'file')
    .replace(/^\./, '')
    .toLowerCase()
    .slice(0, 5);
}

function getHistoryFileKind(file) {
  const ext = getHistoryFileExt(file);
  const mime = String(file?.mime_type || file?.mimeType || file?.content_type || file?.contentType || '').toLowerCase();
  if (mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(ext)) return 'image';
  if (['doc', 'docx', 'rtf', 'odt'].includes(ext) || mime.includes('word')) return 'word';
  if (ext === 'pdf' || mime.includes('pdf')) return 'pdf';
  if (['xls', 'xlsx', 'csv'].includes(ext) || mime.includes('sheet') || mime.includes('excel')) return 'excel';
  if (['ppt', 'pptx'].includes(ext) || mime.includes('presentation')) return 'ppt';
  return 'file';
}

function getHistoryFileMeta(file) {
  const ext = getHistoryFileExt(file);
  const size = formatHistoryFileSize(file?.size);
  return [ext, size].filter(Boolean).join(' ');
}

function formatHistoryFileSize(size) {
  const value = Number(size || 0);
  if (!value) return '';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(value < 10 * 1024 ? 1 : 0)} kB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

function extractPlainPreviewText(value) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return cleanSessionPreviewText(value);
  if (Array.isArray(value)) {
    return value.map(extractPlainPreviewText).find(Boolean) || '';
  }
  if (typeof value === 'object') {
    return extractPlainPreviewText(value.content || value.text || value.message || value.name || value.title);
  }
  return '';
}

function cleanSessionPreviewText(value) {
  return String(value || '')
    .replace(/!\[[^\]]*]\([^)]*\)/g, '')
    .replace(/\[[^\]]*]\(([^)]*)\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 加载当前模式会话列表。
async function loadConversationList(options = {}) {
  const shouldOpenNewSession = options.openNewSession === true;
  const shouldPreserveActiveSession = options.preserveActiveSession !== false;
  const previousActiveId = activeSessionId.value;
  const previousActiveSession = activeSession.value;
  isSessionLoading.value = true;
  try {
    await ensureSaveToken();
    if (currentChatMode.value === 'classify' && !hasHazardPermission.value) {
      sessions.value = [];
      createSession();
      return;
    }
    const { sessions: historySessions, total } = await fetchConversationHistoryPage(1);
    historyPage.value = 1;
    historyTotal.value = total;
    lastHistoryPageSize.value = historySessions.length;
    // 服务端列表是历史记录的唯一来源；本地草稿单独保留在 draftSession 中。
    sessions.value = historySessions;
    if (!shouldPreserveActiveSession || !previousActiveSession?.isLocal) {
      draftSession.value = null;
    }

    if (shouldOpenNewSession) {
      createSession();
      return;
    }

    if (!sessions.value.length) {
      createSession();
      return;
    }
    const nextActiveId =
      shouldPreserveActiveSession && sessions.value.some((item) => item.id === previousActiveId) ? previousActiveId : sessions.value[0].id;
    activeSessionId.value = nextActiveId;
    await loadChatHistory(nextActiveId);
  } catch (error) {
    console.error('loadConversationList:', error);
    if (!sessions.value.length) createSession();
  } finally {
    isSessionLoading.value = false;
  }
}

async function fetchConversationHistoryPage(page = 1) {
  const res = await getConversationList({
    dialog_id: conversationDialogId.value,
    mode: currentChatMode.value,
    page,
    page_size: CHAT_HISTORY_PAGE_SIZE,
  });
  const list = getConversationListData(res).filter(isSessionForCurrentMode);
  return {
    sessions: sortPinnedSessions(list.map((item) => normalizeSession(item, { mode: currentChatMode.value, dialogId: conversationDialogId.value }))),
    total: getConversationTotal(res),
  };
}

function openAllHistoryDialog() {
  sessions.value = dedupeSessions(sessions.value.map(cleanSearchSessionForHistory));
  restoreAllHistorySearchCache();
  allHistoryVisible.value = true;
  if (normalizeSearchText(allHistoryKeyword.value)) {
    fetchAllHistorySearch(1, true);
  }
}

function getAllHistorySearchCacheKey() {
  return `chat:${currentChatMode.value}`;
}

function getAllHistorySearchCache() {
  return allHistorySearchCache.value[getAllHistorySearchCacheKey()] || null;
}

function saveAllHistorySearchCache() {
  const keyword = String(allHistoryKeyword.value || '');
  if (!normalizeSearchText(keyword)) return;
  allHistorySearchCache.value = {
    ...allHistorySearchCache.value,
    [getAllHistorySearchCacheKey()]: {
      keyword,
      page: allHistorySearchPage.value,
      total: allHistorySearchTotal.value,
      lastPageSize: lastAllHistorySearchPageSize.value,
      sessions: allHistorySearchSessions.value,
      activeKey: activeAllHistorySearchKey.value,
    },
  };
}

function clearAllHistorySearchCache() {
  const nextCache = { ...allHistorySearchCache.value };
  delete nextCache[getAllHistorySearchCacheKey()];
  allHistorySearchCache.value = nextCache;
}

function restoreAllHistorySearchCache() {
  const cache = getAllHistorySearchCache();
  if (!cache) {
    resetAllHistorySearch({ clearCache: false });
    allHistoryKeyword.value = '';
    return;
  }
  allHistoryKeyword.value = cache.keyword || '';
  allHistorySearchPage.value = cache.page || 1;
  allHistorySearchTotal.value = cache.total || 0;
  lastAllHistorySearchPageSize.value = cache.lastPageSize || 0;
  allHistorySearchSessions.value = Array.isArray(cache.sessions) ? cache.sessions : [];
  activeAllHistorySearchKey.value = cache.activeKey || '';
}

function resetAllHistorySearch(options = {}) {
  allHistorySearchPage.value = 1;
  allHistorySearchTotal.value = 0;
  lastAllHistorySearchPageSize.value = 0;
  allHistorySearchSessions.value = [];
  activeAllHistorySearchKey.value = '';
  if (options.clearCache !== false) {
    clearAllHistorySearchCache();
  }
}

async function fetchAllHistorySearch(page = 1, replace = false) {
  const keyword = String(allHistoryKeyword.value || '').trim();
  if (!keyword) {
    resetAllHistorySearch();
    return;
  }
  isAllHistoryLoadingMore.value = true;
  try {
    const res = await searchConversationSessions({
      keyword,
      mode: currentChatMode.value,
      page,
      page_size: CHAT_HISTORY_PAGE_SIZE,
    });
    const nextSessions = getConversationListData(res)
      .filter(isSessionForCurrentMode)
      .map((item) => normalizeSession(item, { mode: currentChatMode.value, dialogId: conversationDialogId.value }));
    allHistorySearchPage.value = page;
    allHistorySearchTotal.value = getConversationTotal(res);
    lastAllHistorySearchPageSize.value = nextSessions.length;
    allHistorySearchSessions.value = replace ? nextSessions : [...allHistorySearchSessions.value, ...nextSessions];
    saveAllHistorySearchCache();
  } catch (error) {
    console.error('fetchAllHistorySearch:', error);
  } finally {
    isAllHistoryLoadingMore.value = false;
  }
}

async function loadMoreAllHistory() {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (keyword) {
    if (isAllHistoryLoadingMore.value || !hasMoreSearchHistory.value) return;
    await fetchAllHistorySearch(allHistorySearchPage.value + 1);
    return;
  }
  if (isAllHistoryLoadingMore.value || !hasMoreLoadedHistory.value) return;
  isAllHistoryLoadingMore.value = true;
  try {
    const nextPage = historyPage.value + 1;
    const { sessions: nextSessions, total } = await fetchConversationHistoryPage(nextPage);
    historyPage.value = nextPage;
    if (total) historyTotal.value = total;
    lastHistoryPageSize.value = nextSessions.length;
    sessions.value = dedupeSessions([...sessions.value, ...nextSessions]);
  } catch (error) {
    console.error('loadMoreAllHistory:', error);
  } finally {
    isAllHistoryLoadingMore.value = false;
  }
}

function handleAllHistoryScroll({ scrollTop }) {
  const wrap = document.querySelector('.chat-workspace-history-dialog__scroll .el-scrollbar__wrap');
  if (!wrap) return;
  if (wrap.scrollHeight - Number(scrollTop || 0) - wrap.clientHeight < 80) {
    loadMoreAllHistory();
  }
}

async function selectSessionFromAllHistory(session) {
  const sessionId = typeof session === 'object' ? session.id : session;
  const messageId = typeof session === 'object' ? getHistorySearchMessageId(session) : '';
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  activeAllHistorySearchKey.value = keyword && typeof session === 'object' ? getHistorySearchResultKey(session) : '';
  const searchSession = typeof session === 'object' ? session : allHistorySearchSessions.value.find((item) => item.id === sessionId);
  if (searchSession) {
    const cleanSession = cleanSearchSessionForHistory(searchSession);
    mergeSessionIntoVisibleHistoryTail(cleanSession);
  }
  allHistoryVisible.value = false;
  await selectSession(sessionId, { skipAutoBottom: Boolean(keyword) });
  if (keyword) {
    await scrollToSearchMatchedMessage(keyword, 'auto', messageId);
  }
}

function cleanSearchSessionForHistory(session) {
  if (!session) return session;
  const { matched_content, matchedContent, hit_content, hitContent, highlight, highlight_content, highlightContent, ...cleanSession } = session;
  return {
    ...cleanSession,
    messages: [],
  };
}

// 加载指定会话的历史消息。
async function loadChatHistory(sessionId) {
  const target = sessions.value.find((item) => item.id === sessionId);
  if (!target || target.isLocal) return;
  if (target.messages?.length) return;

  isSessionLoading.value = true;
  try {
    const res = await getConversationDeatil({
      conversation_id: String(target.id),
      dialog_id: String(target.dialogId || chatDialogId.value),
      mode: target.type || currentChatMode.value,
    });
    const conversation = typeof res?.data === 'string' ? safeJsonParse(res.data) : res?.data || {};
    const history = conversation.message || conversation.messages || [];
    target.messages = history.length
      ? history.map((message, index) => normalizeMessage({ update_time: target.update_time, ...message }, index, conversation))
      : [];
    await preloadMessageImages(target.messages);
  } catch (error) {
    console.error('loadChatHistory:', error);
    target.messages = [];
  } finally {
    isSessionLoading.value = false;
  }
}

// 确保当前草稿会话已变成服务端真实会话。
async function ensureConversation(content) {
  const session = activeSession.value;
  if (!session) return null;
  if (!session.isLocal) return session;

  const firstContent = content || '文件消息';
  const conversationContent = firstContent;
  const title = firstContent.slice(0, 20) || '新会话';
  try {
    // classify 模式由 SSE 返回真实 session_id，普通 ragflow 则需要先创建 conversation。
    if (currentChatMode.value === 'classify') {
      // 隐患识别模式不走预创建逻辑，SSE 会处理创建。
      session.isLocal = false;
    } else {
      const res = await createConversation({
        mode: currentChatMode.value,
        dialog_id: conversationDialogId.value,
        name: firstContent,
        is_new: true,
        conversation_id: session.id,
        message: {
          role: 'assistant',
          content: conversationContent,
          conversationId: session.id,
        },
      });
      const data = typeof res?.data === 'string' ? JSON.parse(res.data) : res?.data || {};
      const nextId = String(data.id || session.id);
      session.id = nextId;
      activeSessionId.value = nextId;
    }

    session.title = title;
    session.dialogId = chatDialogId.value;
    session.conversationDialogId = conversationDialogId.value;
    session.mode = currentChatMode.value;
    session.capabilityId = currentCapabilityId.value;
    session.update_time = Date.now();
    session.updateTimeText = formatSessionTime(session.update_time);
    session.isLocal = false;
    if (!sessions.value.some((item) => getSessionId(item) === session.id)) {
      historyTotal.value = Number(historyTotal.value || 0) + 1;
    }
    insertSessionAfterPinned(session);
    draftSession.value = null;
    return session;
  } catch (error) {
    console.error('ensureConversation:', error);
    ElMessage.error('创建会话失败');
    return null;
  }
}

// 构造用户消息附件 payload。
function buildUserFilesPayload() {
  if (!pendingFiles.value.length) return undefined;
  return pendingFiles.value.map((file) => ({
    ...file,
    id: String(file.id || file.uid || ''),
    name: String(file.name || ''),
    extension: file.extension || file.name?.split('.').pop() || '',
    mime_type: file.mime_type || '',
    size: Number(file.size || 0),
    created_at: Number(file.created_at || Date.now() / 1000),
    created_by: String(file.created_by || ''),
    preview_url: file.preview_url?.startsWith('blob:') || file.preview_url?.startsWith('data:') ? '' : file.preview_url,
  }));
}

// 发送消息并启动 SSE 回复流。
async function sendMessage() {
  const content = chatInput.value.trim();
  if (isLoading.value) return;
  if (!content && pendingFiles.value.length === 0) {
    ElMessage.warning('请输入内容或上传文件');
    return;
  }

  try {
    await ensureSaveToken();
  } catch (error) {
    console.warn('ensureSaveToken before send failed:', error);
  }

  if (!activeSession.value) createSession();

  const userFilesPayload = buildUserFilesPayload();
  const sendContent = content || (currentChatMode.value === 'classify' && userFilesPayload?.length ? '' : '文件消息');
  const isNewClassify = currentChatMode.value === 'classify' && (!activeSession.value || activeSession.value.isLocal);

  const session = await ensureConversation(sendContent);
  if (!session) return;

  const actualConversationId = isNewClassify ? '' : String(session.id);

  isAtMessageBottom.value = true;
  addMessage(ref(session.messages), sendContent, true, userFilesPayload, avatar.value);
  session.messages[session.messages.length - 1].created_at = Date.now();
  pendingFiles.value = [];
  await scrollMessagesToBottom('auto');

  const processedMessages = await handleChatContent(session.messages);
  await startSSE({
    conversationId: actualConversationId,
    dialogId: String(session.dialogId || chatDialogId.value),
    reasoning: showThinkingButton.value && isSelectThinking.value,
    messages: processedMessages,
    bubbleItems: ref(session.messages),
    inputValue: chatInput,
    avatar: avatar.value,
    mode: currentChatMode.value,
    onImageRequest: requestMessageImage,
  });

  const latestAssistantMessage = [...session.messages].reverse().find((message) => message.role === 'assistant');
  if (latestAssistantMessage && !latestAssistantMessage.created_at) {
    latestAssistantMessage.created_at = Date.now();
  }

  if (isNewClassify && session.messages.length > 0) {
    const lastMsg = session.messages[session.messages.length - 1];
    if (lastMsg.session_id) {
      const oldId = session.id;
      session.id = lastMsg.session_id;
      if (activeSessionId.value === oldId) {
        activeSessionId.value = session.id;
      }
    }
  }

  await preloadMessageImages(session.messages);
}

// 停止当前 SSE 回复流。
function handleCancel() {
  cancel();
}

// 删除会话并切换到下一个可用会话。
async function deleteSession(sessionId) {
  const target = sessions.value.find((item) => item.id === sessionId);
  if (!target) return;

  if (!target.isLocal) {
    await rmConversation({
      dialog_id: target.conversationDialogId || conversationDialogId.value,
      conversation_ids: [sessionId],
      mode: target.mode || currentChatMode.value,
    });
  }
  sessions.value = sessions.value.filter((item) => item.id !== sessionId);
  if (!sessions.value.length) {
    createSession();
    return;
  }
  activeSessionId.value = sessions.value[0].id;
  loadChatHistory(activeSessionId.value);
}

// 触发文件选择，并按按钮类型设置 accept。
function triggerFileSelect(type) {
  if (!showComposerUploadActions.value) {
    ElMessage.info('普通聊天模式暂不支持上传图片或文件');
    return;
  }
  if (type === 'image') {
    explicitUploadAccept.value = 'image/*';
  } else if (type === 'document') {
    explicitUploadAccept.value = '.txt,.doc,.docx,.pdf,.rtf,.odt';
  } else {
    explicitUploadAccept.value = '';
  }
  nextTick(() => {
    fileInputRef.value?.click();
  });
}

// 校验上传文件类型和大小。
function validateUploadFile(file) {
  const ext = file.name?.split('.').pop()?.toLowerCase() || '';
  // classify 仅允许图片；普通智能体聊天支持文档和图片。
  const allowExt =
    currentChatMode.value === 'classify'
      ? ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
      : ['txt', 'doc', 'docx', 'pdf', 'rtf', 'odt', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
  if (!allowExt.includes(ext)) {
    ElMessage.error(`仅支持上传：${allowExt.map((item) => `.${item}`).join('、')}`);
    return false;
  }
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 10MB');
    return false;
  }
  return true;
}

// 上传并暂存待发送附件。
async function handleFileSelect(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  await uploadPendingFiles(files);
}

// 处理输入框粘贴文件，保留普通文本粘贴行为。
async function handleComposerPaste(event) {
  const files = getClipboardFiles(event);
  if (!files.length) return;
  if (!showComposerUploadActions.value) {
    ElMessage.info('当前聊天模式暂不支持上传图片或文件');
    return;
  }
  event.preventDefault();
  await uploadPendingFiles(files);
}

// 从剪贴板事件中提取文件。
function getClipboardFiles(event) {
  const clipboardData = event.clipboardData;
  if (!clipboardData) return [];
  const files = Array.from(clipboardData.files || []);
  if (files.length) return files;
  return Array.from(clipboardData.items || [])
    .filter((item) => item.kind === 'file')
    .map((item) => item.getAsFile())
    .filter(Boolean);
}

// 上传并暂存待发送附件。
async function uploadPendingFiles(files) {
  for (const file of files) {
    if (!validateUploadFile(file)) continue;
    try {
      const res = await chatUploadInfo({
        conversation_id: activeSession.value?.id || madeUUIDidem(),
        mode: currentChatMode.value,
        file,
      });
      if (res?.code === 0 && res.data) {
        let localPreviewUrl = res.data.preview_url?.startsWith('http')
          ? res.data.preview_url
          : res.data.preview_url
            ? `${CHAT_PROXY_URL}${res.data.preview_url}`
            : '';
        if (currentChatMode.value === 'classify') {
          const objectName = `${res.data.id}${res.data.extension || `.${file.name?.split('.').pop() || ''}`}`;
          const blob = await hazardIdentImage(objectName);
          if (blob?.size > 0) localPreviewUrl = URL.createObjectURL(blob);
        }
        pendingFiles.value.push({
          ...res.data,
          local_preview_url: localPreviewUrl,
        });
      }
    } catch (error) {
      console.error('handleFileSelect:', error);
      ElMessage.error(`${file.name} 上传失败`);
    }
  }
}

// 移除待发送附件。
function removePendingFile(fileId) {
  pendingFiles.value = pendingFiles.value.filter((file) => file.id !== fileId);
}

// 将历史消息内容带回输入框，便于修改后再次问答。
async function editMessageForResend(message) {
  if (!message || message.role !== 'user') return;
  chatInput.value = getMessageText(message);
  pendingFiles.value = cloneFilesForComposer(message.files);
  await nextTick();
  chatInputRef.value?.focus?.();
  chatInputRef.value?.textarea?.focus?.();
}

// 将历史附件转换成可直接回填到输入区的结构。
function cloneFilesForComposer(files) {
  return (Array.isArray(files) ? files : []).map((file) => ({
    ...file,
    local_preview_url: file.local_preview_url || normalizePreviewUrl(file.preview_url || file.previewUrl || file.url),
  }));
}

// 统一处理附件预览地址。
function normalizePreviewUrl(url) {
  if (!url) return '';
  if (String(url).startsWith('http') || String(url).startsWith('blob:') || String(url).startsWith('data:')) return String(url);
  return `${CHAT_PROXY_URL}${url}`;
}

// 复制消息文本内容。
function copyMessageContent(message) {
  const text = getRenderableMessageText(message);
  if (!text) {
    ElMessage.warning('没有可复制的内容');
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => ElMessage.success('复制成功'),
      () => fallbackCopy(text)
    );
    return;
  }
  fallbackCopy(text);
}

// 旧浏览器剪贴板兜底复制。
function fallbackCopy(text) {
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', 'readonly');
  input.style.position = 'fixed';
  input.style.left = '-9999px';
  document.body.appendChild(input);
  input.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(input);
  ElMessage[ok ? 'success' : 'error'](ok ? '复制成功' : '复制失败');
}

// 判断是否展示回答底部引用文件。
function shouldShowReferenceFiles(message) {
  if (message.role !== 'assistant') return false;
  return getCitedReferenceDocuments(message).length > 0;
}

// 聊天中/历史聊天的附件预览入口：图片走当前页 el-image，文档走当前页弹窗预览。
// 预览聊天附件。
async function previewFile(file) {
  const docId = file.doc_id || file.id;
  const ext = getDocumentExt(file);
  const rawPreviewUrl = file.local_preview_url || file.preview_url || file.previewUrl || file.url;
  const displayUrl = rawPreviewUrl ? normalizeChatPreviewUrl(rawPreviewUrl) : '';
  let previewUrl = displayUrl;

  if (!previewUrl && docId) {
    const url = new URL(`/api/document/${docId}`, CHAT_PROXY_URL);
    url.searchParams.set('ext', ext);
    url.searchParams.set('prefix', 'document');
    previewUrl = url.toString();
  }

  if (isImageFile(file) && displayUrl) {
    currentPreviewUrl.value = displayUrl;
    previewImageList.value = [displayUrl];
    showImagePreview.value = true;
    nextTick(() => {
      previewImageRef.value?.$el?.querySelector('img')?.click();
    });
    return;
  }

  if (!previewUrl) return;
  if (isMarkdownDocument(file)) {
    await previewMarkdownDocument(previewUrl, file);
    return;
  }
  if (isAppWebView.value && (await openAppFilePreview(file, previewUrl))) return;
  openChatDocumentPreview(previewUrl, file);
}

async function previewHistoryFile(file) {
  await previewFile(normalizeHistoryPreviewFile(file));
}

// 会话文件无需先打开预览；引用文件始终使用聊天文档接口，避免落到文件管理下载链路。
async function downloadChatFile(file, isReference = false) {
  const downloadUrl = resolveChatDownloadUrl(file, isReference);
  if (!downloadUrl) {
    ElMessage.warning('暂无可下载文件');
    return;
  }

  try {
    await ensureSaveToken();
    const response = await fetch(downloadUrl, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`Chat file download failed: ${response.status}`);
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = getDocumentName(file);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error('downloadChatFile:', error);
    ElMessage.error('文件下载失败');
  }
}

function resolveChatDownloadUrl(file, isReference) {
  const docId = file?.doc_id || file?.id || file?.file_id;
  if (isReference && docId) {
    const url = new URL(`/api/document/${docId}`, CHAT_PROXY_URL);
    url.searchParams.set('ext', getDocumentExt(file));
    url.searchParams.set('resource', 'files');
    return url.toString();
  }

  const directUrl =
    file?.download_url ||
    file?.downloadUrl ||
    file?.file_url ||
    file?.fileUrl ||
    file?.url ||
    file?.preview_url ||
    file?.previewUrl ||
    file?.local_preview_url;
  if (directUrl) return normalizeChatPreviewUrl(directUrl);
  if (!docId) return '';
  const url = new URL(`/api/document/${docId}`, CHAT_PROXY_URL);
  url.searchParams.set('ext', getDocumentExt(file));
  url.searchParams.set('prefix', 'document');
  return url.toString();
}

function normalizeHistoryPreviewFile(file) {
  const previewUrl = file?.local_preview_url || file?.preview_url || file?.previewUrl || file?.url || file?.minio_url || '';
  const fallbackUrl = file?.download_url || file?.downloadUrl || '';
  const name = getHistoryFileName(file);
  const extension = getHistoryFileExt(file);
  const isImage = getHistoryFileKind(file) === 'image';
  return {
    ...file,
    id: file?.id || file?.file_id || file?.doc_id || file?.document_id || previewUrl || fallbackUrl || name,
    doc_id: file?.doc_id || file?.document_id || file?.file_id || file?.id || '',
    name,
    extension,
    mime_type: file?.mime_type || file?.mimeType || file?.content_type || file?.contentType || '',
    preview_url: file?.preview_url || file?.previewUrl || file?.url || file?.minio_url || (isImage ? fallbackUrl : ''),
    local_preview_url: file?.local_preview_url || (isImage ? normalizePreviewUrl(previewUrl || fallbackUrl) : ''),
    download_url: fallbackUrl || previewUrl,
  };
}

// 归一化聊天附件预览地址。
function normalizeChatPreviewUrl(url) {
  if (!url) return '';
  const strUrl = String(url);
  if (/^([a-z]+:)?\/\//i.test(strUrl) || strUrl.startsWith('data:') || strUrl.startsWith('blob:')) return strUrl;
  return strUrl.startsWith('/') ? CHAT_PROXY_URL + strUrl : CHAT_PROXY_URL + '/' + strUrl;
}

// 在 App 端唤起原生文件预览。
async function openAppFilePreview(file, previewUrl) {
  if (!previewUrl || String(previewUrl).startsWith('blob:') || String(previewUrl).startsWith('data:')) return false;
  const payload = {
    type: 'aiPlatformFilePreview',
    id: file?.doc_id || file?.id || file?.file_id || '',
    name: getDocumentName(file),
    extension: getDocumentExt(file),
    previewUrl,
  };
  const uniBridge = await ensureUniWebviewBridge();
  if (uniBridge?.postMessage) {
    uniBridge.postMessage({ data: payload });
  }
  if (!isHarmonyAppWebView.value) {
    window.location.href = `zhijiapp://ai-platform/file-preview?payload=${encodeURIComponent(JSON.stringify(payload))}`;
  }
  return true;
}

// 确保 App WebView bridge 可用。
async function ensureUniWebviewBridge() {
  if (window.uni?.postMessage) return window.uni;
  try {
    const uniModule = await import('@/utils/chat/uni.webview.1.5.6.js');
    if (!window.uni) {
      window.uni = uniModule?.default || uniModule;
    }
  } catch (error) {
    console.error('ChatWorkspace load uni webview bridge failed:', error);
  }
  return window.uni;
}

// 获取引用文档扩展名。
function getDocumentExt(document) {
  const explicitExt = normalizeDocumentExt(document?.extension || document?.ext || document?.format || document?.file_type);
  if (explicitExt && !['document', 'documents', 'file', 'files', 'unknown', 'octet-stream'].includes(explicitExt)) return explicitExt;

  const mimeExt = getDocumentExtFromMime(document?.mime_type || document?.mimeType || document?.content_type || document?.contentType);
  if (mimeExt) return mimeExt;

  const candidates = [
    document?.doc_name,
    document?.name,
    document?.original_name,
    document?.document_name,
    document?.filename,
    document?.file_name,
    document?.artifact_kind,
    document?.kind,
    document?.type,
    document?.preview_url,
    document?.previewUrl,
    document?.local_preview_url,
    document?.url,
    document?.download_url,
    document?.downloadUrl,
    document?.file_url,
    document?.fileUrl,
  ];
  for (const candidate of candidates) {
    const ext = extractDocumentExt(candidate);
    if (ext) return ext;
  }
  return 'pdf';
}

function normalizeDocumentExt(value) {
  const normalized = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/^\./, '');
  const aliasMap = {
    word: 'docx',
    document: 'document',
    documents: 'documents',
    excel: 'xlsx',
    sheet: 'xlsx',
    spreadsheet: 'xlsx',
    powerpoint: 'pptx',
    presentation: 'pptx',
    text: 'txt',
  };
  return aliasMap[normalized] || normalized;
}

function getDocumentExtFromMime(value) {
  const mime = String(value || '').toLowerCase();
  if (!mime) return '';
  if (mime.includes('pdf')) return 'pdf';
  if (mime.includes('word') || mime.includes('officedocument.wordprocessingml')) return 'docx';
  if (mime.includes('excel') || mime.includes('spreadsheetml')) return 'xlsx';
  if (mime.includes('powerpoint') || mime.includes('presentationml')) return 'pptx';
  if (mime.includes('markdown')) return 'md';
  if (mime.startsWith('text/')) return 'txt';
  return '';
}

function extractDocumentExt(value) {
  if (!value) return '';
  const normalized = normalizeDocumentExt(value);
  if (['doc', 'docx', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'pdf', 'md', 'markdown', 'txt', 'text'].includes(normalized)) return normalized;
  const cleanValue = String(value).split('?')[0].split('#')[0];
  const match = cleanValue.match(/\.([a-z0-9]+)$/i);
  return match ? normalizeDocumentExt(match[1]) : '';
}

// 预览引用文档。
async function previewReferenceDocument(document) {
  const docId = document?.doc_id || document?.id;
  if (!docId) return;
  const url = new URL(`/api/document/${docId}`, CHAT_PROXY_URL);
  url.searchParams.set('ext', getDocumentExt(document));
  url.searchParams.set('resource', 'files');
  const previewUrl = url.toString();

  await ensureSaveToken();
  if (isMarkdownDocument(document)) {
    await previewMarkdownDocument(previewUrl, document);
    return;
  }
  if (isAppWebView.value && (await openAppFilePreview(document, previewUrl))) return;
  openChatDocumentPreview(previewUrl, document);
}

// 判断引用文档是否为 markdown。
function isMarkdownDocument(document) {
  return ['md', 'markdown'].includes(getDocumentExt(document));
}

// 获取引用文档名称。
function getDocumentName(document) {
  return document?.doc_name || document?.name || document?.document_name || '文件预览';
}

// 判断引用文档是否为 Office 文档。
function isOfficeDocument(document) {
  return ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(getDocumentExt(document));
}

// 打开聊天文档预览弹窗。
function openChatDocumentPreview(url, document) {
  documentPreviewTitle.value = getDocumentName(document);
  documentPreviewUrl.value = url;
  documentPreviewFileType.value = getDocumentExt(document);
  documentPreviewIsOffice.value = isOfficeDocument(document);
  documentPreviewVisible.value = true;
}

// 拉取 markdown 文档并打开预览。
async function previewMarkdownDocument(url, document) {
  markdownPreviewVisible.value = true;
  markdownPreviewLoading.value = true;
  markdownPreviewTitle.value = getDocumentName(document);
  markdownPreviewContent.value = '';
  markdownPreviewUrl.value = url;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Markdown preview failed: ${response.status}`);
    markdownPreviewContent.value = await response.text();
  } catch (error) {
    console.error('previewMarkdownDocument:', error);
    ElMessage.error('Markdown 文件预览失败');
    markdownPreviewVisible.value = false;
  } finally {
    markdownPreviewLoading.value = false;
  }
}

// 解析引用切片缩略图地址。
// function resolveReferenceChunkImage(chunk) {
//   if (chunk.image_id && imageUrlCache.value[chunk.image_id]) return imageUrlCache.value[chunk.image_id];
//   if (chunk.thumbnail_id && imageUrlCache.value[chunk.thumbnail_id]) return imageUrlCache.value[chunk.thumbnail_id];
//   return '';
// }

// 回答流/历史消息中的图片按 ID 拉取二进制，并缓存 objectURL，避免重复请求同一张图。
// 按图片 ID 拉取消息图片并缓存 objectURL。
async function requestMessageImage(imageId) {
  if (!imageId) return '';
  if (imageUrlCache.value[imageId]) return imageUrlCache.value[imageId];
  try {
    const blob = currentChatMode.value === 'classify' ? await hazardIdentImage(imageId) : await documentImage(imageId);
    const url = URL.createObjectURL(blob);
    imageUrlCache.value[imageId] = url;
    return url;
  } catch (error) {
    console.error('requestMessageImage:', error);
    return '';
  }
}

// 切换历史会话后预加载消息里的图片和附件缩略图，保证历史记录中的图片可直接预览。
// 预加载历史消息中的图片和附件缩略图。
async function preloadMessageImages(messages) {
  for (const message of messages) {
    if (getReferenceChunks(message).length) {
      for (const chunk of getReferenceChunks(message)) {
        if (chunk.image_id) await requestMessageImage(chunk.image_id);
        if (chunk.thumbnail_id) await requestMessageImage(chunk.thumbnail_id);
      }
    }

    for (const part of splitMessageContent(getRenderableMessageText(message))) {
      if (part.type === 'image') await requestMessageImage(part.id);
    }

    if (message.files && message.files.length) {
      for (const file of message.files) {
        if (isImageFile(file) && file.preview_url && !file.preview_url.startsWith('blob:') && !file.preview_url.startsWith('data:')) {
          // 统一处理相对路径，确保至少有一个带代理的前端可用地址作为兜底。
          if (!file.preview_url.startsWith('http')) {
            file.local_preview_url = file.preview_url.startsWith('/')
              ? `${CHAT_PROXY_URL}${file.preview_url}`
              : `${CHAT_PROXY_URL}/${file.preview_url}`;
          }

          if (currentChatMode.value === 'classify') {
            try {
              let ext = file.extension || file.name?.match(/\.[^.]+$/)?.[0] || '';
              if (!ext && file.preview_url) {
                ext = file.preview_url.split('?')[0].match(/\.[^.]+$/)?.[0] || '';
              }
              if (ext && !ext.startsWith('.')) {
                ext = `.${ext}`;
              }

              let id = file.id || file.uid;
              // 如果没有 ID 但 preview_url 包含文件名，尝试提取，兼容隐患识别历史记录。
              if (!id && file.preview_url) {
                const match = file.preview_url.match(/\/images\/([^.]+)/);
                if (match) id = match[1];
              }

              if (id) {
                const objectName = `${id}${ext}`;
                const blob = await hazardIdentImage(objectName);
                if (blob && blob.size > 0) {
                  file.local_preview_url = URL.createObjectURL(blob);
                }
              }
            } catch (e) {
              console.error('Failed to load historical hazard image thumbnail:', e);
            }
          }
        }
      }
    }
  }
}

// 根据拆分出的图片片段获取最终可访问地址：直链补代理，图片 ID 使用缓存后的 objectURL。
// 解析消息图片片段地址。
function resolveImageUrl(segment) {
  return resolveImageSegmentUrl(segment, CHAT_PROXY_URL, imageUrlCache.value);
}

// 获取消息最终可渲染文本。
function getRenderableMessageText(message) {
  return normalizeRagflowMarkdown(getMessageText(message));
}

function getMessageSearchText(message) {
  return [
    getRenderableMessageText(message),
    message.displaycontent,
    message.content,
    message.text,
    message.files?.map((file) => file.name || file.file_name || file.filename).join(' '),
  ]
    .filter(Boolean)
    .join(' ');
}

// 回答正文里的图片点击预览入口，目前沿用浏览器新窗口打开图片资源。
// 打开消息图片片段预览。
function openImageSegment(segment) {
  const url = resolveImageUrl(segment);
  openImageUrl(url);
}

// 打开图片 URL 预览。
function openImageUrl(url) {
  if (url) window.open(url, '_blank', 'noopener');
}

function handleAppOpenHistory() {
  if (isAppWebView.value) {
    isHistoryOpen.value = true;
  }
}

onMounted(() => {
  window.addEventListener('ai-platform-open-history', handleAppOpenHistory);
  loadConversationList({ openNewSession: true });
});

onBeforeUnmount(() => {
  emit('update:history-panel', null);
  window.removeEventListener('ai-platform-open-history', handleAppOpenHistory);
  window.clearTimeout(allHistorySearchTimer);
});
</script>

<style scoped lang="scss" src="./ChatWorkspace.scss"></style>
