<template>
  <section class="safe-claw" :class="{ 'is-app-webview': isAppWebView }">
    <aside v-if="false" class="safe-claw__history">
      <div class="safe-claw__history-head">
        <span>
          <el-icon><Collection /></el-icon>
          历史会话
          <em class="safe-claw__history-count">{{ historyTotal || sessions.length }} 条</em>
        </span>
        <div>
          <el-button circle :icon="Refresh" :loading="isSessionLoading" title="刷新会话" @click="refreshConversationList" />
          <el-button circle :icon="Plus" title="新会话" @click="createSession" />
        </div>
      </div>
      <el-scrollbar>
        <div class="safe-claw__session-list">
          <div v-if="!sessions.length" class="safe-claw__history-empty">
            <el-empty description="暂无历史会话" :image-size="72" />
          </div>
          <div
            v-for="session in sidebarSessions"
            :key="session.id"
            class="safe-claw__session-row"
            :class="{ 'is-active': activeSessionId === session.id, 'is-pinned': session.isPinned }">
            <button :key="session.id" class="safe-claw__session" type="button" @click="selectSession(session.id)">
              <span>
                <i v-if="session.isPinned" class="safe-claw__session-pin">置顶</i>
                {{ session.title }}
              </span>
              <em>{{ session.updateTimeText }}</em>
            </button>
            <el-dropdown trigger="click" @command="(command) => handleSessionCommand(command, session)">
              <button class="safe-claw__session-menu" type="button" title="会话操作" @click.stop>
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
                  <el-dropdown-item command="delete" class="safe-claw__session-menu-danger" divided>
                    <el-icon><Delete /></el-icon>
                    删除会话
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-scrollbar>
      <button v-if="hasMoreHistorySessions" class="safe-claw__view-all" type="button" @click="openAllHistoryDialog">查看全部</button>
    </aside>

    <aside v-if="isAppWebView" class="safe-claw__history safe-claw__history--app" :class="{ 'is-open': historyDrawerVisible }">
      <div class="safe-claw__history-head">
        <span>
          <el-icon><Collection /></el-icon>
          历史会话
          <em class="safe-claw__history-count">{{ historyTotal || sessions.length }} 条</em>
        </span>
        <div>
          <el-button circle :icon="Refresh" :loading="isSessionLoading" title="刷新会话" @click="refreshConversationList" />
          <el-button circle :icon="Plus" title="新会话" @click="createSession" />
        </div>
      </div>
      <el-scrollbar>
        <div class="safe-claw__session-list">
          <div v-if="!sessions.length" class="safe-claw__history-empty">
            <el-empty description="暂无历史会话" :image-size="72" />
          </div>
          <div
            v-for="session in sidebarSessions"
            :key="session.id"
            class="safe-claw__session-row"
            :class="{ 'is-active': activeSessionId === session.id, 'is-pinned': session.isPinned }">
            <button :key="session.id" class="safe-claw__session" type="button" @click="selectSession(session.id)">
              <span>
                <i v-if="session.isPinned" class="safe-claw__session-pin">置顶</i>
                {{ session.title }}
              </span>
              <em>{{ session.updateTimeText }}</em>
            </button>
            <el-dropdown trigger="click" @command="(command) => handleSessionCommand(command, session)">
              <button class="safe-claw__session-menu" type="button" title="会话操作" @click.stop>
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
                  <el-dropdown-item command="delete" class="safe-claw__session-menu-danger" divided>
                    <el-icon><Delete /></el-icon>
                    删除会话
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-scrollbar>
      <button v-if="hasMoreHistorySessions" class="safe-claw__view-all" type="button" @click="openAllHistoryDialog">查看全部</button>
    </aside>

    <div v-if="isAppWebView && historyDrawerVisible" class="safe-claw__mask" @click="historyDrawerVisible = false" />
    <div v-if="isSessionLoading" class="safe-claw__loading-layer" aria-live="polite">
      <div class="safe-claw__loading-card">
        <span class="safe-claw__loading-spinner">
          <i />
          <i />
        </span>
        <span>正在刷新会话</span>
      </div>
    </div>

    <div class="safe-claw__main" :class="{ 'is-empty-session': !currentMessages.length }">
      <header v-if="false" class="safe-claw__header">
        <div class="safe-claw__title">
          <button
            v-if="isAppWebView"
            class="safe-claw__mark safe-claw__mark--button"
            type="button"
            title="历史会话"
            @click.stop="historyDrawerVisible = true">
            <SafeClawMascot />
          </button>
          <div v-else class="safe-claw__mark">
            <SafeClawMascot />
          </div>
          <div>
            <h1>{{ activeSession?.title || 'SafeClaw' }}</h1>
            <p>当前会话</p>
          </div>
        </div>
      </header>

      <el-scrollbar
        ref="messagesScrollbarRef"
        class="safe-claw__messages"
        :class="{ 'is-empty-messages': !currentMessages.length && !isAppWebView }"
        @scroll="updateMessageBottomState">
        <div class="safe-claw__message-list">
          <div v-if="!currentMessages.length" class="safe-claw__empty">
            <div class="safe-claw__empty-icon">
              <SafeClawMascot />
            </div>
            <h2>SafeClaw</h2>
          </div>

          <div v-for="message in currentMessages" :key="message.id" class="safe-message" :class="`is-${message.role}`" :data-message-id="message.id">
            <div
              class="safe-message__avatar"
              :class="{ 'has-image': message.role === 'user' && avatar }"
              :style="{ backgroundColor: message.role === 'user' ? '#1f2937' : '#ffffff' }">
              <img v-if="message.role === 'user' && avatar" :src="avatar" alt="" />
              <el-icon v-else-if="message.role === 'user'"><User /></el-icon>
              <SafeClawMascot v-else />
            </div>
            <div class="safe-message__content">
              <div v-if="getMessageCreatedAtText(message)" class="safe-message__time" :class="{ 'is-user': message.role === 'user' }">
                {{ getMessageCreatedAtText(message) }}
              </div>
              <div
                v-if="message.role === 'assistant' && getMessageWorkflowItems(message).length"
                class="safe-message__trace"
                :class="{ 'is-reference-workflow': !message.traceItems?.length }">
                <div class="safe-message__trace-head">
                  <span>{{ message.traceItems?.length ? '任务流' : '工作流程' }}</span>
                  <em>{{ getMessageWorkflowItems(message).length }} 步</em>
                </div>
                <div class="safe-message__trace-list">
                  <div v-for="item in getMessageWorkflowItems(message)" :key="item.id" class="safe-trace-card" :class="`is-${item.status}`">
                    <div class="safe-trace-card__head">
                      <strong>{{ item.title }}</strong>
                      <span>
                        <i v-if="item.status === 'loading'" />
                        {{ item.statusText }}
                      </span>
                    </div>
                    <div v-if="item.summary" class="safe-trace-card__summary">{{ item.summary }}</div>
                  </div>
                </div>
              </div>
              <div class="safe-message__bubble">
                <span v-if="message.loading" class="safe-message__loading">
                  <i />
                  <i />
                  <i />
                  <em>正在生成</em>
                </span>
                <template v-else>
                  <template v-for="(segment, index) in splitMessageContent(getRenderableMessageText(message))" :key="index">
                    <ApiMarkdown
                      v-if="segment.type === 'text' && message.role === 'assistant'"
                      :markdown="stripEmptyCodeFences(segment.content)"
                      :message="message"
                      :image-url-cache="imageUrlCache"
                      class="safe-message__markdown"
                      @preview-document="noop"
                      @preview-image="openImageUrl" />
                    <span v-else-if="segment.type === 'text'" class="safe-message__plain-text">{{ segment.content }}</span>
                    <img v-else class="safe-message__image" :src="resolveImageUrl(segment)" alt="" @click="openImageSegment(segment)" />
                  </template>
                </template>
              </div>
              <div v-if="message.files?.length" class="safe-message__files">
                <div
                  v-for="file in message.files"
                  :key="file.id"
                  class="safe-file-card"
                  :class="{ 'is-image': isImageFile(file) }"
                  role="button"
                  tabindex="0"
                  @click="previewFile(file)"
                  @keydown.enter.prevent="previewFile(file)"
                  @keydown.space.prevent="previewFile(file)">
                  <span class="safe-file-card__preview">
                    <img v-if="isImageFile(file) && resolveFilePreviewUrl(file)" :src="resolveFilePreviewUrl(file)" alt="" />
                    <span v-else class="safe-file-card__doc-icon" :class="`is-${getDocumentIconKind(file)}`">
                      {{ getDocumentIconText(file) }}
                    </span>
                  </span>
                  <span class="safe-file-card__name">{{ file.name }}</span>
                  <el-tooltip content="下载" placement="top">
                    <button class="safe-file-card__download" type="button" @click.stop="downloadChatFile(file)">
                      <el-icon><Download /></el-icon>
                    </button>
                  </el-tooltip>
                </div>
              </div>
              <div v-if="!message.loading" class="safe-message__actions" :class="{ 'is-user': message.role === 'user' }">
                <el-tooltip v-if="message.role === 'user'" content="编辑" placement="top">
                  <button class="safe-message__action" type="button" @click="editMessageForResend(message)">
                    <el-icon><EditPen /></el-icon>
                  </button>
                </el-tooltip>
                <el-tooltip content="复制" placement="top">
                  <button class="safe-message__action" type="button" @click="copyMessageContent(message)">
                    <el-icon><DocumentCopy /></el-icon>
                  </button>
                </el-tooltip>
              </div>
            </div>
          </div>
          <div v-if="showArtifactGeneratingStatus" class="safe-claw__stream-status" aria-live="polite">
            <span class="safe-claw__stream-spinner">
              <i />
              <i />
              <i />
            </span>
            <span>{{ artifactGeneratingText }}</span>
          </div>
          <div ref="messagesEndRef" />
        </div>
      </el-scrollbar>
      <button v-if="showScrollBottom" class="safe-claw__scroll-bottom" type="button" title="回到底部" @click="scrollMessagesToBottom()">
        <el-icon><ArrowDown /></el-icon>
      </button>

      <footer class="safe-claw__composer" :class="{ 'is-empty-composer': !currentMessages.length && !isAppWebView }">
        <div v-if="pendingFiles.length" class="safe-claw__pending-files">
          <button
            v-for="file in pendingFiles"
            :key="file.id"
            class="safe-file-card"
            :class="{ 'is-image': isImageFile(file), 'is-uploading': file.upload_status === 'uploading', 'is-error': file.upload_status === 'error' }"
            type="button"
            :disabled="file.upload_status === 'uploading'"
            @click="previewFile(file)">
            <span class="safe-file-card__preview">
              <img v-if="isImageFile(file) && resolveFilePreviewUrl(file)" :src="resolveFilePreviewUrl(file)" alt="" />
              <span v-else class="safe-file-card__doc-icon" :class="`is-${getDocumentIconKind(file)}`">
                {{ getDocumentIconText(file) }}
              </span>
            </span>
            <span class="safe-file-card__content">
              <span class="safe-file-card__name">{{ file.name }}</span>
              <span v-if="file.upload_status === 'uploading'" class="safe-file-card__status">上传中</span>
              <span v-else-if="file.upload_status === 'error'" class="safe-file-card__status is-error">上传失败</span>
            </span>
            <i @click.stop="removePendingFile(file.id)">×</i>
          </button>
        </div>

        <div class="safe-claw__input-row">
          <input ref="fileInputRef" class="safe-claw__file-input" type="file" multiple :accept="uploadAccept" @change="handleFileSelect" />
          <el-input
            ref="composerInputRef"
            v-model="inputValue"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            resize="none"
            :placeholder="composerPlaceholder"
            @paste="handleComposerPaste"
            @keydown.enter.exact.prevent="sendMessage" />
          <div class="safe-claw__toolbar">
            <div class="safe-claw__toolbar-left">
              <button class="safe-claw__attach-button" type="button" title="添加附件" @click="triggerFileSelect">
                <el-icon><Plus /></el-icon>
              </button>
            </div>
            <div class="safe-claw__toolbar-right">
              <el-select
                v-if="clawModelOptions.length"
                v-model="selectedClawModel"
                class="safe-claw__model-select"
                size="small"
                :loading="isModelLoading"
                :disabled="isModelSwitching || isLoading"
                placeholder="模型"
                :popper-class="modelPopperClass"
                filterable
                @change="handleClawModelChange">
                <el-option v-for="model in clawModelOptions" :key="model.value" :label="model.label" :value="model.value" />
              </el-select>
              <el-button v-if="isLoading" type="primary" @click="cancel">停止</el-button>
              <el-button v-else class="safe-claw__send-button" type="primary" :icon="Promotion" :disabled="!canSend" @click="sendMessage">
                <span v-if="!isAppWebView">发送</span>
              </el-button>
            </div>
          </div>
        </div>
      </footer>
    </div>

    <el-image
      v-if="imagePreviewVisible"
      ref="previewImageRef"
      class="safe-claw__image-preview"
      :src="currentPreviewUrl"
      :preview-src-list="[currentPreviewUrl]"
      preview-class="safe-claw-image-preview"
      preview-teleported
      @close="imagePreviewVisible = false">
      <template #toolbar="{ actions, reset }">
        <el-icon @click="actions('zoomOut')"><ZoomOut /></el-icon>
        <el-icon @click="actions('zoomIn')"><ZoomIn /></el-icon>
        <i class="el-image-viewer__actions__divider" />
        <el-icon @click="reset"><FullScreen /></el-icon>
        <i class="el-image-viewer__actions__divider" />
        <el-icon @click="actions('anticlockwise')"><RefreshLeft /></el-icon>
        <el-icon @click="actions('clockwise')"><RefreshRight /></el-icon>
        <i class="el-image-viewer__actions__divider" />
        <el-icon title="下载图片" @click.stop="downloadCurrentPreviewImage"><Download /></el-icon>
      </template>
    </el-image>
    <FileDocumentPreview
      v-model:visible="documentPreviewVisible"
      :title="documentPreviewTitle"
      :url="documentPreviewUrl"
      :file-type="documentPreviewFileType"
      :is-office="isOfficePreview" />
    <MarkdownDocumentPreview
      v-model:visible="markdownPreviewVisible"
      :title="markdownPreviewTitle"
      :content="markdownPreviewContent"
      :url="markdownPreviewUrl"
      :loading="markdownPreviewLoading" />
    <el-dialog v-model="allHistoryVisible" title="历史会话" width="min(920px, 92vw)" append-to-body :class="historyDialogClass">
      <div class="safe-claw-history-dialog__search">
        <el-icon><Search /></el-icon>
        <input v-model="allHistoryKeyword" type="search" placeholder="搜索历史会话" />
      </div>
      <div class="safe-claw-history-dialog__meta">共 {{ filteredAllHistorySessions.length }} 条</div>
      <el-scrollbar class="safe-claw-history-dialog__scroll" :class="{ 'is-searching': allHistoryKeyword.trim() }" @scroll="handleAllHistoryScroll">
        <div v-if="!filteredAllHistorySessions.length" class="safe-claw-history-dialog__empty">
          <el-empty description="暂无匹配会话" :image-size="80" />
        </div>
        <button
          v-for="(session, index) in filteredAllHistorySessions"
          :key="getHistorySessionRenderKey(session, index)"
          class="safe-claw-history-item"
          type="button"
          @click="selectSessionFromAllHistory(session)">
          <div class="safe-claw-history-item__main">
            <span v-if="session.isPinned" class="safe-claw-history-item__pin">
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
            <div v-if="getSessionPreviewFiles(session).length" class="safe-claw-history-item__files">
              <span
                v-for="file in getSessionPreviewFiles(session)"
                :key="file.id || file.name"
                class="safe-claw-history-file"
                role="button"
                tabindex="0"
                @click.stop="previewHistoryFile(file)"
                @keydown.enter.stop.prevent="previewHistoryFile(file)"
                @keydown.space.stop.prevent="previewHistoryFile(file)">
                <span class="safe-claw-history-file__icon" :class="`is-${getHistoryFileKind(file)}`">
                  <el-icon v-if="getHistoryFileKind(file) === 'image'"><Picture /></el-icon>
                  <el-icon v-else><Document /></el-icon>
                </span>
                <span class="safe-claw-history-file__body">
                  <strong>{{ getHistoryFileName(file) }}</strong>
                  <em>{{ getHistoryFileMeta(file) }}</em>
                </span>
              </span>
            </div>
          </div>
          <div class="safe-claw-history-item__side">
            <time>{{ session.updateTimeText }}</time>
            <span
              class="safe-claw-history-item__pin-action"
              role="button"
              tabindex="0"
              @click.stop="togglePinSession(session)"
              @keydown.enter.stop.prevent="togglePinSession(session)"
              @keydown.space.stop.prevent="togglePinSession(session)">
              {{ session.isPinned ? '取消置顶' : '置顶' }}
            </span>
          </div>
        </button>
        <div v-if="isAllHistoryLoadingMore" class="safe-claw-history-dialog__loading">加载中...</div>
      </el-scrollbar>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import {
  ArrowDown,
  Collection,
  CollectionTag,
  Delete,
  Document,
  Download,
  DocumentCopy,
  EditPen,
  FullScreen,
  MoreFilled,
  Picture,
  Plus,
  Promotion,
  Refresh,
  RefreshLeft,
  RefreshRight,
  Search,
  User,
  ZoomIn,
  ZoomOut,
} from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { defile } from '@/utils/jsencrypt';
import {
  chatUploadInfo,
  createConversation,
  exportConversationPdf,
  getClawConversationDetail,
  getClawConversationList,
  getClawModels,
  pinConversation,
  renameConversation,
  rmConversation,
  searchConversationSessions,
  sendClawConversation,
  switchClawModel,
  unpinConversation,
} from '@/api/chat';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import { ensureSaveToken } from '@/utils/chat/auth';
import { madeUUIDidem } from '@/utils/utils';
import { useChatStream } from '@/composables/chat/useChatStream';
import { getMessageText, isImageFile, normalizeRagflowMarkdown, resolveImageSegmentUrl, splitMessageContent } from './chatWorkspace.helpers';
import FileDocumentPreview from './FileDocumentPreview.vue';
import MarkdownDocumentPreview from './MarkdownDocumentPreview.vue';
import ApiMarkdown from './ApiMarkdown.vue';
import SafeClawMascot from './SafeClawMascot.vue';

let VITE_APP_ENV = import.meta.env.VITE_APP_ENV;
const CLAW_MODE = 'safe-claw';
const CLAW_HISTORY_TYPES = ['safe-calw', 'safe-claw', 'safeClaw'];
const DEFAULT_ZHIJI_AGENT_ID = VITE_APP_ENV == 'production' ? '80ce880ee62d11f0bc047ebe7deeea10' : '8b7cade649f911f19d59a5ba37a40a50';
const SAFE_CLAW_SIDEBAR_HISTORY_LIMIT = 20;
const props = defineProps({
  themeMode: {
    type: String,
    default: 'day',
  },
});
const emit = defineEmits(['update:history-panel']);
const uploadAccept =
  '.txt,.doc,.docx,.pdf,.rtf,.odt,.xls,.xlsx,.ods,.ppt,.pptx,.odp,.csv,.html,.htm,.md,.markdown,.jpg,.jpeg,.png,.gif,.bmp,.webp,image/*';
const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
const route = useRoute();
const sessions = ref([]);
const draftSession = ref(null);
const activeSessionId = ref('');
const historyDrawerVisible = ref(false);
const isSessionLoading = ref(false);
const pendingFiles = ref([]);
const inputValue = ref('');
const fileInputRef = ref();
const messagesScrollbarRef = ref();
const messagesEndRef = ref();
const isAtMessageBottom = ref(true);
const previewImageRef = ref();
const imagePreviewVisible = ref(false);
const currentPreviewUrl = ref('');
const currentPreviewImageName = ref('');
const documentPreviewVisible = ref(false);
const documentPreviewTitle = ref('');
const documentPreviewUrl = ref('');
const documentPreviewFileType = ref('');
const isOfficePreview = ref(false);
const markdownPreviewVisible = ref(false);
const markdownPreviewTitle = ref('');
const markdownPreviewContent = ref('');
const markdownPreviewUrl = ref('');
const markdownPreviewLoading = ref(false);
const isSending = ref(false);
const streamStatusVisible = ref(false);
const streamStatusKind = ref('processing');
let streamStatusTimer = null;
let streamStatusPending = false;
const DOCUMENT_STREAM_STATUS_DELAY = 1200;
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
const clawModelOptions = ref([]);
const selectedClawModel = ref('');
const isModelLoading = ref(false);
const isModelSwitching = ref(false);
const imageUrlCache = ref({});
const composerInputRef = ref();
const userStore = useUserStore();
const { token, userAccount } = storeToRefs(userStore);
const avatar = computed(() => defile(userAccount.value?.avatar || '') || '');
const isAppWebView = computed(() => {
  const sourceType = String(route.query?.sourceType || '');
  const storedAppFlag = window.sessionStorage?.getItem('isZhiJiH5') === 'true';
  const userAgent = window.navigator?.userAgent || '';
  const hasAppRuntimeSignal = typeof window.plus !== 'undefined' || /Html5Plus|DCloud|uni-app/i.test(userAgent);
  const canUseStoredAppFlag = storedAppFlag && (hasAppRuntimeSignal || window.innerWidth < 960);
  return sourceType === 'App' || sourceType === 'App_harmony' || canUseStoredAppFlag || hasAppRuntimeSignal;
});
const composerPlaceholder = computed(() => (isAppWebView.value ? '安全难题，交给 SafeClaw' : '向 SafeClaw 发送消息'));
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
  request: sendClawConversation,
  onChunkData: handleSafeClawStreamChunk,
  onError: () => ElMessage.error('SafeClaw 回复失败'),
});

const activeSession = computed(
  () =>
    sessions.value.find((session) => session.id === activeSessionId.value) ||
    (draftSession.value?.id === activeSessionId.value ? draftSession.value : null)
);
const currentMessages = computed(() => activeSession.value?.messages || []);
const sidebarSessions = computed(() => sessions.value.slice(0, SAFE_CLAW_SIDEBAR_HISTORY_LIMIT));
const hasMoreHistorySessions = computed(() => sessions.value.length > 0);
const hasMoreLoadedHistory = computed(() => {
  if (historyTotal.value) return sessions.value.length < historyTotal.value;
  return lastHistoryPageSize.value >= SAFE_CLAW_SIDEBAR_HISTORY_LIMIT;
});
const filteredAllHistorySessions = computed(() => {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (!keyword) return dedupeSessions(sessions.value);
  return allHistorySearchSessions.value;
});
const hasMoreSearchHistory = computed(() => {
  if (allHistorySearchTotal.value) return allHistorySearchSessions.value.length < allHistorySearchTotal.value;
  return lastAllHistorySearchPageSize.value >= SAFE_CLAW_SIDEBAR_HISTORY_LIMIT;
});

watchEffect(() => {
  if (isAppWebView.value) {
    emit('update:history-panel', null);
    return;
  }
  emit('update:history-panel', {
    sessions: sidebarSessions.value,
    activeSessionId: activeSessionId.value,
    count: historyTotal.value || sessions.value.length,
    loading: isSessionLoading.value,
    hasMore: hasMoreHistorySessions.value,
    emptyText: '暂无历史会话',
    onRefresh: loadConversationList,
    onCreate: createSession,
    onSelect: selectSession,
    onCommand: handleSessionCommand,
    onViewAll: openAllHistoryDialog,
  });
});
const showScrollBottom = computed(() => currentMessages.value.length > 0 && !isAtMessageBottom.value);
const hasUploadingFiles = computed(() => pendingFiles.value.some((file) => file.upload_status === 'uploading'));
const sendablePendingFiles = computed(() => pendingFiles.value.filter((file) => !file.upload_status || file.upload_status === 'success'));
const canSend = computed(() => (inputValue.value.trim() || sendablePendingFiles.value.length > 0) && !isSending.value && !hasUploadingFiles.value);
const artifactGeneratingText = computed(() => {
  const textMap = {
    image: '正在整理图片，完成后将显示在会话中',
    pdf: '正在整理 PDF 文档，完成后将显示在会话中',
    word: '正在整理 Word 文档，完成后将显示在会话中',
    excel: '正在整理 Excel 文件，完成后将显示在会话中',
    ppt: '正在整理 PPT 文件，完成后将显示在会话中',
    file: '正在整理附件，完成后将显示在会话中',
    importing: '正在整理附件，完成后将显示在会话中',
    processing: '正在处理，请稍候',
  };
  return textMap[streamStatusKind.value] || textMap.processing;
});
const showArtifactGeneratingStatus = computed(() => isLoading.value && streamStatusVisible.value);
// 与原聊天会话保持一致：列表/创建使用 agentChatId，发送/详情使用 dialogId。
const conversationDialogId = computed(() => String(route.query?.agentChatId || DEFAULT_ZHIJI_AGENT_ID));
const chatDialogId = computed(() => String(route.query?.dialogId || route.query?.agentChatId || DEFAULT_ZHIJI_AGENT_ID));
const modelPopperClass = computed(() => `safe-claw-model-popper${props.themeMode === 'night' ? ' is-night-mode' : ''}`);
const historyDialogClass = computed(() => ['safe-claw-history-dialog', { 'is-night-mode': props.themeMode === 'night' }]);

// 滚动消息容器到底部。
async function loadClawModels(sessionId = activeSessionId.value) {
  isModelLoading.value = true;
  try {
    await ensureSaveToken();
    const res = await getClawModels({ session_id: sessionId });
    const options = normalizeClawModelOptions(res);
    clawModelOptions.value = options;
    const current = getCurrentClawModelValue(res, options);
    if (current) {
      selectedClawModel.value = current;
    } else if (!selectedClawModel.value && options.length) {
      selectedClawModel.value = options[0].value;
    }
  } catch (error) {
    console.error('SafeClaw loadClawModels:', error);
  } finally {
    isModelLoading.value = false;
  }
}

async function handleClawModelChange(value) {
  selectedClawModel.value = String(value || '');
  const session = activeSession.value;
  if (!session || session.isLocal || !session.id) return;
  await applyClawModel(session.id);
}

async function applyClawModel(sessionId) {
  if (!selectedClawModel.value || !sessionId) return;
  isModelSwitching.value = true;
  try {
    await ensureSaveToken();
    await switchClawModel({
      session_id: String(sessionId),
      model_override: selectedClawModel.value,
      backend_model: selectedClawModel.value,
      clear: false,
    });
  } catch (error) {
    console.error('SafeClaw switchClawModel:', error);
    ElMessage.error('SafeClaw 模型切换失败');
  } finally {
    isModelSwitching.value = false;
  }
}

function normalizeClawModelOptions(response) {
  const data = typeof response?.data === 'string' ? safeJsonParse(response.data) : response?.data || response || {};
  const candidates = [data.models, data.options, data.list, data.records, data.data, data.items, data.available_models, data.model_options, data];
  const list = candidates.find((item) => Array.isArray(item)) || [];
  return list
    .map((item) => {
      if (typeof item === 'string') return { label: formatClawModelLabel(item), value: item };
      if (!item || typeof item !== 'object') return null;
      const value =
        getClawModelString(item.value) ||
        getClawModelString(item.model_override) ||
        getClawModelString(item.backend_model) ||
        getClawModelString(item.model) ||
        getClawModelString(item.id) ||
        getClawModelString(item.name);
      if (!value) return null;
      return {
        label: formatClawModelLabel(
          getClawModelString(item.label) || getClawModelString(item.title) || getClawModelString(item.name) || getClawModelString(item.model) || value
        ),
        value,
        selected: Boolean(item.selected || item.active || item.current),
      };
    })
    .filter(Boolean);
}

function getCurrentClawModelValue(response, options) {
  const data = typeof response?.data === 'string' ? safeJsonParse(response.data) : response?.data || response || {};
  const current =
    getClawModelString(data.current?.effective_model) ||
    getClawModelString(data.current) ||
    getClawModelString(data.current_model) ||
    getClawModelString(data.model) ||
    getClawModelString(data.model_override) ||
    getClawModelString(data.backend_model) ||
    getClawModelString(data.selected);
  if (current) {
    const matchedOption = findMatchedClawModelOption(current, options);
    return matchedOption?.value || current;
  }
  const selectedOption = options.find((item) => item.selected);
  return selectedOption?.value || '';
}

function findMatchedClawModelOption(current, options = []) {
  const currentText = getClawModelString(current);
  if (!currentText) return null;
  const normalizedCurrent = normalizeClawModelMatchText(currentText);
  const normalizedCurrentLabel = normalizeClawModelMatchText(formatClawModelLabel(currentText));
  return (
    options.find((option) => getClawModelString(option.value) === currentText) ||
    options.find((option) =>
      [option.value, option.label].some((value) => {
        const normalizedOption = normalizeClawModelMatchText(value);
        return normalizedOption && (normalizedOption === normalizedCurrent || normalizedOption === normalizedCurrentLabel);
      })
    ) ||
    null
  );
}

function getClawModelString(value) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value !== 'object') return '';
  return String(
    value.effective_model || value.value || value.model_override || value.backend_model || value.model || value.id || value.name || value.label || ''
  ).trim();
}

function normalizeClawModelMatchText(value) {
  return getClawModelString(value).trim().toLowerCase();
}

function formatClawModelLabel(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const segments = text.split('/').filter(Boolean);
  return segments.length > 1 ? segments[segments.length - 1] : text;
}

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
  const target = Array.from(wrap?.querySelectorAll?.('.safe-message') || []).find((item) => item.dataset.messageId === String(messageId));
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

// 根据滚动位置更新“一键到底”按钮显隐状态。
function updateMessageBottomState() {
  const wrap = messagesScrollbarRef.value?.wrapRef;
  if (!wrap) {
    isAtMessageBottom.value = true;
    return;
  }
  isAtMessageBottom.value = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 48;
}

// ApiMarkdown 的文档预览事件占位，SafeClaw 当前不展示引用文档。
function noop() {}

function handleSafeClawStreamChunk(data, message) {
  updateStreamStatusFromChunk(data, message);
  const artifacts = extractSafeClawArtifacts(data);
  if (!artifacts.length) return;
  const currentFiles = Array.isArray(message.files) ? message.files : [];
  const normalizedArtifacts = artifacts.map(normalizeArtifactFile).filter(Boolean);
  updateStreamStatusFromFiles(normalizedArtifacts);
  message.files = dedupeFiles([...currentFiles, ...normalizedArtifacts]);
}

function scheduleStreamStatus(message, delay = 600) {
  clearStreamStatusTimer();
  streamStatusPending = true;
  streamStatusVisible.value = false;

  const waitUntilBubbleDone = () => {
    if (!streamStatusPending || !isLoading.value) return;
    if (message?.loading) {
      streamStatusTimer = window.setTimeout(waitUntilBubbleDone, 250);
      return;
    }
    streamStatusTimer = window.setTimeout(() => {
      if (streamStatusPending && isLoading.value && !message?.loading) {
        streamStatusVisible.value = true;
      }
    }, delay);
  };

  waitUntilBubbleDone();
}

function clearStreamStatus() {
  streamStatusPending = false;
  clearStreamStatusTimer();
  streamStatusVisible.value = false;
  streamStatusKind.value = 'processing';
}

function completeStreamStatusAfterFiles() {
  streamStatusPending = false;
  clearStreamStatusTimer();
  window.setTimeout(() => {
    if (!streamStatusPending) {
      streamStatusVisible.value = false;
      streamStatusKind.value = 'processing';
    }
  }, 180);
}

function clearStreamStatusTimer() {
  if (streamStatusTimer) {
    window.clearTimeout(streamStatusTimer);
    streamStatusTimer = null;
  }
}

function updateStreamStatusFromChunk(data, message) {
  if (!data || typeof data !== 'object') return;
  const reference = data.reference || data.references || data.data?.reference || data.output?.reference || data.result?.reference;
  if (reference) {
    message.reference = reference;
    if (!message.traceItems?.length) {
      message.workflowItems = normalizeReferenceWorkflowItems(reference);
    }
  }
  if (isSafeClawTraceChunk(data)) {
    streamStatusKind.value = getTraceGenerationStatusKind(data);
    scheduleStreamStatus(message, 800);
  }
  if (isDocumentGenerationChunk(data)) {
    streamStatusKind.value = getDocumentGenerationStatusKind(data);
    scheduleStreamStatus(message, DOCUMENT_STREAM_STATUS_DELAY);
  }
  if (data.event !== 'artifact_import') return;
  const count = Number(data.count || 0);
  if (data.status === 'running' || count > 0) {
    streamStatusKind.value = 'importing';
    scheduleStreamStatus(message);
    return;
  }
  if (data.status === 'completed') {
    completeStreamStatusAfterFiles();
  }
}

function updateStreamStatusFromFiles(files) {
  if (!files.length) return;
  const firstFile = files[0];
  if (isImageFile(firstFile)) {
    streamStatusKind.value = 'image';
    return;
  }
  streamStatusKind.value = getDocumentIconKind(firstFile);
  if (!['pdf', 'word', 'excel', 'ppt'].includes(streamStatusKind.value)) {
    streamStatusKind.value = 'file';
  }
}

function isSafeClawTraceChunk(data) {
  if (!data || typeof data !== 'object') return false;
  const event = String(data.event || '');
  const type = String(data.type || '');
  return event === 'trace' || type === 'tool_call' || type === 'tool_result';
}

function getTraceGenerationStatusKind(data) {
  const text = getStreamChunkText(data);
  if (/(pdf)/i.test(text)) return 'pdf';
  if (/(docx|doc|word|文档|简历|报告|版本)/i.test(text)) return 'word';
  if (/(xlsx|xls|excel|表格)/i.test(text)) return 'excel';
  if (/(pptx|ppt|演示)/i.test(text)) return 'ppt';
  return streamStatusKind.value === 'processing' ? 'file' : streamStatusKind.value;
}

function isDocumentGenerationChunk(data) {
  const text = getStreamChunkText(data);
  if (!text) return false;
  if (!/(生成|整理|优化|导出|创建|制作|保存).{0,12}(文档|文件|版本|pdf|word|docx|excel|表格|ppt|报告|简历)/i.test(text)) return false;
  if (/(图片|图像|image|png|jpg|jpeg|webp)/i.test(text)) return false;
  return true;
}

function getDocumentGenerationStatusKind(data) {
  const text = getStreamChunkText(data).toLowerCase();
  if (/(pdf)/i.test(text)) return 'pdf';
  if (/(word|docx|doc|文档|简历|报告|版本)/i.test(text)) return 'word';
  if (/(excel|xlsx|xls|表格)/i.test(text)) return 'excel';
  if (/(ppt|pptx|演示)/i.test(text)) return 'ppt';
  return 'file';
}

function getStreamChunkText(data) {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return '';
  const record = data;
  const candidates = [
    record.text,
    record.answer,
    record.content,
    record.message,
    record.delta,
    record.output,
    record.data?.text,
    record.data?.delta,
    record.data?.content,
    record.result?.text,
    record.result?.delta,
    record.result?.content,
  ];
  for (const value of candidates) {
    if (typeof value === 'string' && value.trim()) return value;
    if (value && typeof value === 'object') {
      const nestedText = value.content || value.text || value.message;
      if (typeof nestedText === 'string' && nestedText.trim()) return nestedText;
    }
  }
  return '';
}

function extractSafeClawArtifacts(data) {
  if (!data || typeof data !== 'object') return [];
  const candidates = [
    { value: data.artifact },
    { value: data.artifacts },
    { value: data.file },
    { value: data.files },
    { value: data.document },
    { value: data.documents },
    { value: data.image, kind: 'image' },
    { value: data.images, kind: 'image' },
    { value: data.attachment },
    { value: data.attachments },
    { value: data.output?.artifact },
    { value: data.output?.artifacts },
    { value: data.output?.file },
    { value: data.output?.files },
    { value: data.output?.document },
    { value: data.output?.documents },
    { value: data.output?.image, kind: 'image' },
    { value: data.output?.images, kind: 'image' },
    { value: data.data?.file },
    { value: data.data?.files },
    { value: data.data?.image, kind: 'image' },
    { value: data.data?.images, kind: 'image' },
    { value: data.data?.artifact },
    { value: data.data?.artifacts },
    { value: data.result?.file },
    { value: data.result?.files },
    { value: data.result?.image, kind: 'image' },
    { value: data.result?.images, kind: 'image' },
    { value: data.result?.artifact },
    { value: data.result?.artifacts },
  ];
  return candidates.flatMap(expandArtifactCandidate).filter(Boolean);
}

function expandArtifactCandidate(source) {
  const item = source?.value;
  const kind = source?.kind || '';
  if (!item) return [];
  if (Array.isArray(item)) return item.flatMap((child) => expandArtifactCandidate({ value: child, kind }));
  if (typeof item === 'string') {
    const value = item.trim();
    if (!value) return [];
    return [
      {
        url: value,
        preview_url: value,
        name: getArtifactNameFromValue(value, kind),
        artifact_kind: kind,
      },
    ];
  }
  if (typeof item === 'object') return [{ ...item, artifact_kind: item.artifact_kind || kind }];
  return [];
}

function normalizeArtifactFile(artifact) {
  const rawUrl = getArtifactPreviewUrl(artifact);
  const name =
    artifact.name ||
    artifact.file_name ||
    artifact.filename ||
    artifact.title ||
    getArtifactNameFromValue(rawUrl || artifact.object_name || artifact.objectName || artifact.id, artifact.artifact_kind) ||
    'SafeClaw 生成文件';
  const id = String(
    artifact.id ||
      artifact.file_id ||
      artifact.doc_id ||
      artifact.document_id ||
      artifact.object_name ||
      artifact.objectName ||
      rawUrl ||
      name ||
      madeUUIDidem()
  );
  const isImageArtifact = isSafeClawImageArtifact(artifact, rawUrl, name);
  const extension = isImageArtifact
    ? getImageExtensionFromArtifact(artifact, rawUrl, name) || 'png'
    : getDocumentExt({
        ...artifact,
        id,
        name,
        preview_url: rawUrl || artifact.preview_url || artifact.url || '',
      });
  return {
    ...artifact,
    id,
    doc_id: artifact.doc_id || artifact.document_id || artifact.file_id || id,
    name,
    extension,
    mime_type: artifact.mime_type || artifact.mimeType || inferMimeTypeFromExtension(extension),
    size: Number(artifact.size || 0),
    created_at: Number(artifact.created_at || artifact.create_time || Date.now() / 1000),
    created_by: String(artifact.created_by || ''),
    local_preview_url: isImageArtifact ? normalizePreviewUrl(rawUrl || artifact.preview_url || artifact.url || '') : '',
    preview_url: rawUrl || artifact.preview_url || '',
  };
}

function getArtifactPreviewUrl(artifact) {
  const dataUrl = getArtifactImageDataUrl(artifact);
  if (dataUrl) return dataUrl;
  const directUrl =
    artifact.preview_url ||
    artifact.previewUrl ||
    artifact.url ||
    artifact.image_url ||
    artifact.imageUrl ||
    artifact.media_url ||
    artifact.mediaUrl ||
    artifact.download_url ||
    artifact.downloadUrl ||
    artifact.file_url ||
    artifact.fileUrl ||
    artifact.path;
  if (directUrl) return directUrl;
  const objectName =
    artifact.object_name || artifact.objectName || artifact.object_key || artifact.objectKey || artifact.filename || artifact.file_name;
  if (!objectName) return '';
  const name = artifact.name || artifact.file_name || artifact.filename || objectName;
  const extension = String(artifact.extension || artifact.ext || String(name).split('.').pop() || '')
    .replace(/^\./, '')
    .toLowerCase();
  const encodedObjectName = encodeURIComponent(String(objectName));
  if (
    IMAGE_EXTENSIONS.includes(extension) ||
    String(artifact.artifact_kind || artifact.type || artifact.kind || '').toLowerCase() === 'image' ||
    String(artifact.mime_type || artifact.mimeType || '').startsWith('image/')
  ) {
    return `/api/images/${encodedObjectName}`;
  }
  return `/api/documents/${encodedObjectName}`;
}

function getArtifactImageDataUrl(artifact) {
  const value = artifact.data_url || artifact.dataUrl;
  if (typeof value === 'string' && value.startsWith('data:image/')) return value;
  const base64 = artifact.b64_json || artifact.base64 || artifact.image_base64 || artifact.imageBase64;
  if (typeof base64 !== 'string' || !base64.trim()) return '';
  if (base64.startsWith('data:image/')) return base64;
  const mimeType =
    artifact.mime_type || artifact.mimeType || inferMimeTypeFromExtension(getImageExtensionFromArtifact(artifact) || 'png') || 'image/png';
  return `data:${mimeType};base64,${base64}`;
}

function isSafeClawImageArtifact(artifact, rawUrl = '', name = '') {
  const rawType = String(artifact.artifact_kind || artifact.type || artifact.kind || artifact.mime_type || artifact.mimeType || '').toLowerCase();
  if (rawType === 'image' || rawType.startsWith('image/')) return true;
  return Boolean(getArtifactImageDataUrl(artifact) || getImageExtensionFromArtifact(artifact, rawUrl, name));
}

function getImageExtensionFromArtifact(artifact, rawUrl = '', name = '') {
  const candidates = [
    artifact.extension,
    artifact.ext,
    name,
    rawUrl,
    artifact.url,
    artifact.preview_url,
    artifact.local_preview_url,
    artifact.file_name,
    artifact.filename,
  ];
  for (const candidate of candidates) {
    const ext = extractDocumentExt(candidate);
    if (IMAGE_EXTENSIONS.includes(ext)) return ext;
  }
  return '';
}

function getArtifactNameFromValue(value, kind = '') {
  const text = String(value || '').trim();
  if (!text) return kind === 'image' ? 'SafeClaw 生成图片' : 'SafeClaw 生成文件';
  if (text.startsWith('data:image/')) return 'SafeClaw 生成图片.png';
  const cleanText = text.split('?')[0].split('#')[0];
  const name = decodeURIComponent(cleanText.split('/').filter(Boolean).pop() || '').trim();
  if (name && name.includes('.')) return name;
  return kind === 'image' ? 'SafeClaw 生成图片.png' : name || 'SafeClaw 生成文件';
}

function dedupeFiles(files) {
  const seen = new Set();
  return files.filter((file) => {
    const key = file.id || file.local_preview_url || file.preview_url || file.name;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
  const visibleSessions = sidebarSessions.value;
  const visibleIndex = visibleSessions.findIndex((item) => getSessionId(item) === sessionId);
  const nextSession = { ...cleanSession, type: CLAW_MODE, mode: CLAW_MODE };

  if (existingIndex >= 0 && visibleIndex >= 0) {
    sessions.value = sessions.value.map((item, index) => (index === existingIndex ? { ...item, ...cleanSession } : item));
    return;
  }

  if (!visibleSessions.length) {
    sessions.value = dedupeSessions([...sessions.value.filter((item) => getSessionId(item) !== sessionId), nextSession]);
    return;
  }

  const tailVisibleSession = visibleSessions[Math.min(visibleSessions.length, SAFE_CLAW_SIDEBAR_HISTORY_LIMIT) - 1];
  const baseSessions = sessions.value.filter((item) => getSessionId(item) !== sessionId);
  const tailRawIndex = baseSessions.findIndex((item) => getSessionId(item) === getSessionId(tailVisibleSession));
  const insertIndex =
    tailRawIndex < 0 ? baseSessions.length : visibleSessions.length >= SAFE_CLAW_SIDEBAR_HISTORY_LIMIT ? tailRawIndex : tailRawIndex + 1;
  sessions.value = dedupeSessions([...baseSessions.slice(0, insertIndex), nextSession, ...baseSessions.slice(insertIndex)]);
}

function getHistorySearchMessageId(session) {
  return String(session?.message_id || session?.messageId || session?.msg_id || session?.msgId || '');
}

function getHistorySearchResultKey(session) {
  return getHistorySearchMessageId(session) || String(session?.id || session?.conversation_id || '');
}

function getHistorySessionRenderKey(session, index) {
  const keyword = normalizeSearchText(allHistoryKeyword.value);
  if (!keyword) return String(session?.id || session?.conversation_id || index);
  const messageKey = getHistorySearchMessageId(session);
  return messageKey || `${getHistorySearchResultKey(session)}-${index}`;
}

function inferMimeTypeFromExtension(extension) {
  if (['jpg', 'jpeg'].includes(extension)) return 'image/jpeg';
  if (extension === 'png') return 'image/png';
  if (extension === 'gif') return 'image/gif';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'pdf') return 'application/pdf';
  if (extension === 'doc') return 'application/msword';
  if (extension === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (extension === 'ppt') return 'application/vnd.ms-powerpoint';
  if (extension === 'pptx') return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  return '';
}

watch(
  () => {
    const messages = currentMessages.value;
    if (!messages.length) return [];
    const last = messages[messages.length - 1];
    return [messages.length, last.content, last.displaycontent, last.loading, last.files?.length];
  },
  async () => {
    if (isAtMessageBottom.value) {
      await scrollMessagesToBottom('smooth');
    } else {
      await nextTick();
      updateMessageBottomState();
    }
  }
);

// 创建本地草稿会话。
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

function createSession() {
  // SafeClaw 也采用本地草稿会话，只有用户真正发送后才进入历史列表。
  const id = madeUUIDidem();
  draftSession.value = {
    id,
    title: '新会话',
    updateTimeText: '',
    messages: [],
    isLocal: true,
  };
  activeSessionId.value = id;
  isAtMessageBottom.value = true;
  pendingFiles.value = [];
  inputValue.value = '';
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
  if (command === 'export') {
    await exportSession(session);
    return;
  }
  if (command === 'delete') {
    await confirmDeleteSession(session.id);
    return;
  }
  ElMessage.info('功能开发中');
}

async function togglePinSession(session, nextPinned = !session?.isPinned) {
  if (!session?.id || session.isLocal) return;
  const sessionId = String(session.id);
  try {
    if (nextPinned) {
      await pinConversation({ conversation_id: sessionId, mode: CLAW_MODE });
    } else {
      await unpinConversation({ conversation_id: sessionId, mode: CLAW_MODE });
    }
    updateSessionPinned(sessionId, nextPinned);
    ElMessage.success(nextPinned ? '已置顶' : '已取消置顶');
  } catch (error) {
    console.error('SafeClaw togglePinSession:', error);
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
  return [...items].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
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
      mode: CLAW_MODE,
    });
    updateSessionTitle(session.id, nextName);
    ElMessage.success('重命名成功');
  } catch (error) {
    if (error === 'cancel' || error === 'close') return;
    console.error('SafeClaw renameSession:', error);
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
      mode: CLAW_MODE,
    });
    downloadBlob(blob, `${sanitizeFileName(session.title || '历史会话')}.pdf`);
    ElMessage.success('导出会话成功');
  } catch (error) {
    console.error('SafeClaw exportSession:', error);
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

// 打开文件选择框。
function triggerFileSelect() {
  fileInputRef.value?.click();
}

// 加载 App WebView bridge，用于原生预览。
async function ensureUniWebviewBridge() {
  if (window.uni?.postMessage) return window.uni;
  try {
    const uniModule = await import('@/utils/chat/uni.webview.1.5.6.js');
    if (!window.uni) {
      window.uni = uniModule?.default || uniModule;
    }
  } catch (error) {
    console.error('SafeClaw load uni webview bridge failed:', error);
  }
  return window.uni;
}

// 处理附件选择并上传到聊天文件中心。
async function handleFileSelect(event) {
  // App 端和 PC 端共用上传入口，由后端返回文件 ID、预览地址等聊天所需元信息。
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  await uploadPendingFiles(files);
}

// 处理输入框粘贴文件，保留普通文本粘贴行为。
async function handleComposerPaste(event) {
  const files = getClipboardFiles(event);
  if (!files.length) return;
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
  const uploadItems = [];
  for (const file of files) {
    if (!validateFile(file)) {
      continue;
    }
    const extension = normalizeDocumentExt(getFileExtension(file));
    const uploadId = `local-upload-${madeUUIDidem()}`;
    const pendingFile = {
      id: uploadId,
      uid: uploadId,
      name: file.name,
      extension,
      mime_type: file.type || inferMimeTypeFromExtension(extension),
      size: file.size,
      upload_status: 'uploading',
    };
    uploadItems.push({
      file,
      extension,
      uploadId,
      pendingFile,
    });
  }

  if (!uploadItems.length) return;
  pendingFiles.value.push(...uploadItems.map((item) => item.pendingFile));
  await Promise.all(uploadItems.map(uploadSinglePendingFile));
}

async function uploadSinglePendingFile({ file, extension, uploadId }) {
  try {
    const res = await chatUploadInfo({
      conversation_id: activeSession.value?.id || madeUUIDidem(),
      mode: CLAW_MODE,
      file,
    });
    if (res?.code === 0 && res.data) {
      const uploadedExtension = normalizeDocumentExt(res.data.extension || extension);
      replacePendingFile(uploadId, {
        ...res.data,
        name: res.data.name || file.name,
        extension: uploadedExtension,
        mime_type: res.data.mime_type || file.type || inferMimeTypeFromExtension(uploadedExtension),
        upload_status: 'success',
        local_preview_url: normalizePreviewUrl(res.data.preview_url),
      });
    } else {
      replacePendingFile(uploadId, {
        id: uploadId,
        uid: uploadId,
        name: file.name,
        extension,
        mime_type: file.type || inferMimeTypeFromExtension(extension),
        size: file.size,
        upload_status: 'error',
      });
      ElMessage.error(`${file.name} 上传失败`);
    }
  } catch (error) {
    console.error('SafeClaw handleFileSelect:', error);
    replacePendingFile(uploadId, {
      id: uploadId,
      uid: uploadId,
      name: file.name,
      extension,
      mime_type: file.type || inferMimeTypeFromExtension(extension),
      size: file.size,
      upload_status: 'error',
    });
    ElMessage.error(`${file.name} 上传失败`);
  }
}

function replacePendingFile(fileId, nextFile) {
  pendingFiles.value = pendingFiles.value.map((file) => (file.id === fileId ? nextFile : file));
}

// 校验 SafeClaw 支持的附件类型和大小。
function validateFile(file) {
  const extension = getFileExtension(file);
  const allowed = [
    'txt',
    'doc',
    'docx',
    'pdf',
    'rtf',
    'odt',
    'xls',
    'xlsx',
    'ods',
    'ppt',
    'pptx',
    'odp',
    'csv',
    'html',
    'htm',
    'md',
    'markdown',
    'jpg',
    'jpeg',
    'png',
    'gif',
    'bmp',
    'webp',
  ];
  if (!allowed.includes(extension)) {
    ElMessage.error('仅支持上传图片及文档类文件');
    return false;
  }
  if (file.size > 100 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 100MB');
    return false;
  }
  return true;
}

// 清理空代码围栏和多余空白。
function stripEmptyCodeFences(content) {
  // SafeClaw 复用 ApiMarkdown 处理公式；这里先清掉空代码围栏，避免渲染出空白代码框。
  return String(content || '')
    .replace(/```[^\n`]*\n[\s\u00a0\r\n]*```/g, '')
    .replace(/```[^\n`]*[\s\u00a0]*```/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t\u00a0]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 发送 SafeClaw 消息并启动 SSE 回复流。
async function sendMessage() {
  if (!canSend.value) return;
  if (isLoading.value || isSending.value) return;
  isSending.value = true;
  if (!activeSession.value) createSession();
  const content = inputValue.value.trim() || '文件消息';
  const session = await ensureConversation(content);
  if (!session) {
    isSending.value = false;
    return;
  }
  const files = buildUserFilesPayload();
  isAtMessageBottom.value = true;
  addMessage(ref(session.messages), content, true, files, avatar.value);
  session.messages[session.messages.length - 1].created_at = Date.now();
  session.title = session.title === '新会话' ? content.slice(0, 20) || '新会话' : session.title;
  await scrollMessagesToBottom('auto');
  const messages = await handleChatContent(session.messages);
  pendingFiles.value = [];
  try {
    await startSSE({
      conversationId: String(session.id),
      dialogId: chatDialogId.value,
      reasoning: false,
      messages,
      bubbleItems: ref(session.messages),
      inputValue,
      mode: CLAW_MODE,
      avatar: avatar.value,
    });
    await scrollMessagesToBottom('auto');
    const latestAssistantMessage = [...session.messages].reverse().find((message) => message.role === 'assistant');
    if (latestAssistantMessage && !latestAssistantMessage.created_at) {
      latestAssistantMessage.created_at = Date.now();
    }
  } finally {
    clearStreamStatus();
    isSending.value = false;
  }
}

// 移除待发送附件。
function removePendingFile(fileId) {
  pendingFiles.value = pendingFiles.value.filter((file) => file.id !== fileId);
}

// 将历史消息带回输入框，便于修改后再次问答。
async function editMessageForResend(message) {
  if (!message || message.role !== 'user') return;
  inputValue.value = getMessageText(message);
  pendingFiles.value = normalizeFiles(message.files || []);
  await nextTick();
  composerInputRef.value?.focus?.();
  composerInputRef.value?.textarea?.focus?.();
}

// 预览聊天附件，按图片/markdown/office/普通文档分流。
async function previewFile(file) {
  if (file?.upload_status === 'uploading' || file?.upload_status === 'error') return;
  const displayUrl = resolveFilePreviewUrl(file);
  const docId = file.doc_id || file.id;

  let previewUrl = '';
  if (file.preview_url || file.local_preview_url || file.previewUrl || file.url) {
    const rawPreviewUrl = file.preview_url || file.local_preview_url || file.previewUrl || file.url;
    previewUrl = isImageFile(file) ? normalizePreviewUrl(rawPreviewUrl) : normalizeDocumentPreviewUrl(rawPreviewUrl, file);
  } else if (docId) {
    previewUrl = normalizeDocumentPreviewUrl(docId, file);
  }

  if (isImageFile(file) && displayUrl) {
    currentPreviewUrl.value = displayUrl;
    currentPreviewImageName.value = getDocumentName(file);
    imagePreviewVisible.value = true;
    nextTick(() => previewImageRef.value?.showPreview?.());
    return;
  }

  if (!previewUrl) return;
  if (isMarkdownDocument(file)) {
    await previewMarkdownDocument(previewUrl, file);
    return;
  }
  if (isHtmlDocument(file)) {
    documentPreviewTitle.value = getDocumentName(file);
    documentPreviewUrl.value = previewUrl;
    documentPreviewFileType.value = getDocumentExt(file);
    isOfficePreview.value = false;
    documentPreviewVisible.value = true;
    return;
  }
  if (isOfficeDocument(file)) {
    documentPreviewTitle.value = getDocumentName(file);
    documentPreviewUrl.value = previewUrl;
    documentPreviewFileType.value = getDocumentExt(file);
    isOfficePreview.value = true;
    documentPreviewVisible.value = true;
    return;
  }
  if (isAppWebView.value && (await openAppFilePreview(file, previewUrl || displayUrl))) return;
  documentPreviewTitle.value = getDocumentName(file);
  documentPreviewUrl.value = previewUrl;
  documentPreviewFileType.value = getDocumentExt(file);
  isOfficePreview.value = isOfficeDocument(file);
  documentPreviewVisible.value = true;
}

// 在 App 端唤起原生文件预览。
async function previewHistoryFile(file) {
  await previewFile(normalizeHistoryPreviewFile(file));
}

// 生成文件直接下载，保留 SafeClaw 返回的 /api/documents/{object_name} 地址。
async function downloadChatFile(file) {
  const downloadUrl = resolveChatDownloadUrl(file);
  if (!downloadUrl) {
    ElMessage.warning('暂无可下载文件');
    return;
  }

  try {
    await ensureSaveToken();
    const response = await fetch(downloadUrl, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`SafeClaw file download failed: ${response.status}`);
    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = getDocumentName(file);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error('SafeClaw downloadChatFile:', error);
    ElMessage.error('文件下载失败');
  }
}

function resolveChatDownloadUrl(file) {
  const directUrl =
    file?.download_url ||
    file?.downloadUrl ||
    file?.file_url ||
    file?.fileUrl ||
    file?.url ||
    file?.preview_url ||
    file?.previewUrl ||
    file?.local_preview_url;
  if (directUrl) return normalizePreviewUrl(directUrl);
  const docId = file?.doc_id || file?.id || file?.file_id;
  return docId ? normalizeDocumentPreviewUrl(docId, file) : '';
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

// 获取文件扩展名。
function getFileExtension(file) {
  return String(file.name?.split('.').pop() || '').toLowerCase();
}

// 将后端返回的相对预览地址转成完整代理地址。
function normalizePreviewUrl(url) {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('blob:') || url.startsWith('data:')) return url;
  return `${CHAT_PROXY_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

// 获取文件缩略图或预览图地址。
// SafeClaw documents can already arrive as /api/documents/{object_name}; keep that route intact.
function normalizeDocumentPreviewUrl(source, file) {
  if (!source) return '';
  const rawUrl = String(source).trim();
  if (!rawUrl || rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) return rawUrl;

  const url = /^https?:\/\//i.test(rawUrl)
    ? new URL(rawUrl)
    : rawUrl.startsWith('/api/')
      ? new URL(rawUrl, CHAT_PROXY_URL)
      : new URL(`/api/document/${rawUrl}`, CHAT_PROXY_URL);
  url.searchParams.set('ext', getDocumentExt(file));
  url.searchParams.set('prefix', 'document');
  return url.toString();
}
function resolveFilePreviewUrl(file) {
  return file.local_preview_url || (file.id ? `${CHAT_PROXY_URL}${file.id}` : '');
}

// 获取文档扩展名。
function getDocumentExt(document) {
  const explicitExt = normalizeDocumentExt(document?.extension || document?.ext || document?.format);
  if (explicitExt && !['document', 'documents', 'file', 'files', 'image', 'images', 'text', 'txt', 'unknown', 'octet-stream'].includes(explicitExt))
    return explicitExt;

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
    document?.format,
    document?.file_type,
    document?.preview_url,
    document?.previewUrl,
    document?.local_preview_url,
    document?.url,
    document?.download_url,
    document?.file_url,
    document?.doc_id,
    document?.id,
  ];
  for (const candidate of candidates) {
    const ext = extractDocumentExt(candidate);
    if (ext) return ext;
  }

  const mimeExt = getDocumentExtFromMime(document?.mime_type || document?.mimeType || document?.content_type || document?.contentType);
  if (mimeExt) return mimeExt;

  if (explicitExt) return explicitExt;
  return 'pdf';
}

function normalizeDocumentExt(value) {
  const normalized = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/^\./, '');
  if (normalized.includes('spreadsheet') || normalized.includes('excel') || normalized.includes('workbook')) return 'xlsx';
  if (normalized.includes('markdown')) return 'md';
  const aliasMap = {
    word: 'docx',
    document: 'document',
    documents: 'documents',
    excel: 'xlsx',
    sheet: 'xlsx',
    spreadsheet: 'xlsx',
    spreadsheetml: 'xlsx',
    workbook: 'xlsx',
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
  if (mime.includes('html')) return 'html';
  if (mime.includes('word') || mime.includes('officedocument.wordprocessingml')) return 'docx';
  if (mime.includes('opendocument.text')) return 'odt';
  if (mime.includes('excel') || mime.includes('spreadsheetml')) return 'xlsx';
  if (mime.includes('opendocument.spreadsheet')) return 'ods';
  if (mime.includes('powerpoint') || mime.includes('presentationml')) return 'pptx';
  if (mime.includes('opendocument.presentation')) return 'odp';
  if (mime.includes('markdown')) return 'md';
  if (mime.startsWith('text/')) return 'txt';
  return '';
}

function extractDocumentExt(value) {
  if (!value) return '';
  const normalized = normalizeDocumentExt(value);
  if (
    ['doc', 'docx', 'rtf', 'odt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp', 'pdf', 'md', 'markdown', 'txt', 'text', 'html', 'htm'].includes(
      normalized
    )
  )
    return normalized;
  const cleanValue = String(value).split('?')[0].split('#')[0];
  const match = cleanValue.match(/\.([a-z0-9]+)$/i);
  return match ? normalizeDocumentExt(match[1]) : '';
}

// 获取文档展示名称。
function getDocumentName(document) {
  return document?.doc_name || document?.name || document?.original_name || document?.document_name || '文件预览';
}

// 获取文档图标颜色分类。
function getDocumentIconKind(document) {
  const ext = getDocumentExt(document);
  if (ext === 'pdf') return 'pdf';
  if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) return 'word';
  if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'excel';
  if (['ppt', 'pptx', 'odp'].includes(ext)) return 'ppt';
  if (['md', 'markdown'].includes(ext)) return 'markdown';
  if (['html', 'htm'].includes(ext)) return 'file';
  if (['txt', 'text'].includes(ext)) return 'text';
  return 'file';
}

// 获取文档图标上的短文本。
function getDocumentIconText(document) {
  const ext = getDocumentExt(document);
  if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) return 'DOC';
  if (['xls', 'xlsx', 'ods', 'csv'].includes(ext)) return 'XLS';
  if (['ppt', 'pptx', 'odp'].includes(ext)) return 'PPT';
  if (['md', 'markdown'].includes(ext)) return 'MD';
  if (['html', 'htm'].includes(ext)) return 'HTML';
  if (['txt', 'text'].includes(ext)) return 'TXT';
  return (ext || 'FILE').slice(0, 4).toUpperCase();
}

// 判断是否为 Office 文档。
function isOfficeDocument(document) {
  return ['doc', 'docx', 'rtf', 'odt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp'].includes(getDocumentExt(document));
}

// 判断是否为 Markdown 文档。
function isMarkdownDocument(document) {
  return ['md', 'markdown'].includes(getDocumentExt(document));
}

function isHtmlDocument(document) {
  return ['html', 'htm'].includes(getDocumentExt(document));
}

// 获取消息可渲染文本，并进行 RAGFlow markdown 兼容处理。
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

// 解析图片片段地址。
function resolveImageUrl(segment) {
  return resolveImageSegmentUrl(segment, CHAT_PROXY_URL, imageUrlCache.value);
}

// 复制 SafeClaw 会话消息的可见文本内容。
function copyMessageContent(message) {
  const text = getRenderableMessageText(message);
  if (!text.trim()) {
    ElMessage.warning('没有可复制的内容');
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(
      () => ElMessage.success('复制成功'),
      () => fallbackCopyText(text)
    );
    return;
  }
  fallbackCopyText(text);
}

// 兼容旧浏览器或非安全上下文下的剪贴板复制。
function fallbackCopyText(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  ElMessage[ok ? 'success' : 'error'](ok ? '复制成功' : '复制失败');
}

// 打开图片片段预览。
function openImageSegment(segment) {
  openImageUrl(resolveImageUrl(segment), segment?.alt || segment?.name || '');
}

// 打开图片 URL 预览。
function openImageUrl(url, name = '') {
  if (!url) return;
  currentPreviewUrl.value = url;
  currentPreviewImageName.value = name || getImageNameFromUrl(url);
  imagePreviewVisible.value = true;
  nextTick(() => previewImageRef.value?.showPreview?.());
}

async function downloadCurrentPreviewImage() {
  if (!currentPreviewUrl.value) return;
  try {
    const response = await fetch(currentPreviewUrl.value, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`Image download failed: ${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = currentPreviewImageName.value || getImageNameFromUrl(currentPreviewUrl.value) || 'image';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error('SafeClaw download image failed:', error);
    ElMessage.error('图片下载失败');
  }
}

function getImageNameFromUrl(url) {
  try {
    const pathname = new URL(url, window.location.origin).pathname;
    return decodeURIComponent(pathname.split('/').filter(Boolean).pop() || 'image');
  } catch {
    return 'image';
  }
}

// 拉取 markdown 文档内容并打开预览。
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
    console.error('SafeClaw previewMarkdownDocument:', error);
    ElMessage.error('Markdown 文件预览失败');
    markdownPreviewVisible.value = false;
  } finally {
    markdownPreviewLoading.value = false;
  }
}

// 加载 SafeClaw 历史会话列表。
async function loadConversationList(options = {}) {
  // 历史列表只信任服务端返回；本地草稿会话不进入 sessions，防止空会话污染历史。
  isSessionLoading.value = true;
  try {
    await ensureSaveToken();
    const { sessions: historySessions, total } = await fetchClawHistoryPage(1);
    historyPage.value = 1;
    historyTotal.value = total;
    lastHistoryPageSize.value = historySessions.length;
    sessions.value = historySessions;
    if (options.openNewSession || !sessions.value.length) {
      createSession();
      return;
    }
    activeSessionId.value = sessions.value[0].id;
    loadClawModels(activeSessionId.value);
    await loadChatHistory(activeSessionId.value);
  } catch (error) {
    console.error('SafeClaw loadConversationList:', error);
    if (!sessions.value.length) createSession();
  } finally {
    isSessionLoading.value = false;
  }
}

async function refreshConversationList() {
  if (isSessionLoading.value) return;
  isSessionLoading.value = true;
  try {
    await ensureSaveToken();
    const { sessions: historySessions, total } = await fetchClawHistoryPage(1);
    historyPage.value = 1;
    historyTotal.value = total;
    lastHistoryPageSize.value = historySessions.length;
    const existingSessions = new Map(sessions.value.map((item) => [getSessionId(item), item]));
    sessions.value = sortPinnedSessions(
      dedupeSessions(
        historySessions.map((item) => {
          const current = existingSessions.get(getSessionId(item));
          if (!current) return item;
          return {
            ...current,
            ...item,
            messages: current.messages?.length ? current.messages : item.messages || [],
          };
        })
      )
    );
  } finally {
    isSessionLoading.value = false;
  }
}

// 切换历史会话并加载消息。
async function selectSession(sessionId, options = {}) {
  historyDrawerVisible.value = false;
  draftSession.value = null;
  activeSessionId.value = sessionId;
  isAtMessageBottom.value = !options.skipAutoBottom;
  pendingFiles.value = [];
  loadClawModels(sessionId);
  await loadChatHistory(sessionId, options);
}

async function fetchClawHistoryPage(page = 1) {
  const res = await getClawConversationList({
    dialog_id: conversationDialogId.value,
    mode: CLAW_MODE,
    page,
    page_size: SAFE_CLAW_SIDEBAR_HISTORY_LIMIT,
  });
  return {
    sessions: sortPinnedSessions(getConversationListData(res).filter(isSafeClawHistorySession).map(normalizeSession)),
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
  return 'safeClaw';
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
      mode: CLAW_MODE,
      page,
      page_size: SAFE_CLAW_SIDEBAR_HISTORY_LIMIT,
    });
    const nextSessions = getConversationListData(res).filter(isSafeClawHistorySession).map(normalizeSession);
    allHistorySearchPage.value = page;
    allHistorySearchTotal.value = getConversationTotal(res);
    lastAllHistorySearchPageSize.value = nextSessions.length;
    allHistorySearchSessions.value = replace ? nextSessions : [...allHistorySearchSessions.value, ...nextSessions];
    saveAllHistorySearchCache();
  } catch (error) {
    console.error('SafeClaw fetchAllHistorySearch:', error);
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
    const { sessions: nextSessions, total } = await fetchClawHistoryPage(nextPage);
    historyPage.value = nextPage;
    if (total) historyTotal.value = total;
    lastHistoryPageSize.value = nextSessions.length;
    sessions.value = dedupeSessions([...sessions.value, ...nextSessions]);
  } catch (error) {
    console.error('SafeClaw loadMoreAllHistory:', error);
  } finally {
    isAllHistoryLoadingMore.value = false;
  }
}

function handleAllHistoryScroll({ scrollTop }) {
  const wrap = document.querySelector('.safe-claw-history-dialog__scroll .el-scrollbar__wrap');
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

// 删除历史会话。
async function deleteSession(sessionId) {
  const target = sessions.value.find((session) => session.id === sessionId);
  if (!target) return;

  if (!target.isLocal) {
    await rmConversation({
      dialog_id: chatDialogId.value,
      conversation_ids: [sessionId],
      mode: CLAW_MODE,
    });
  }
  sessions.value = sessions.value.filter((session) => session.id !== sessionId);
  if (!sessions.value.length) {
    createSession();
    return;
  }
  if (activeSessionId.value === sessionId) {
    activeSessionId.value = sessions.value[0].id;
    await loadChatHistory(activeSessionId.value);
  }
}

// 加载单个会话历史消息。
async function loadChatHistory(sessionId, options = {}) {
  const target = sessions.value.find((session) => session.id === sessionId);
  if (!target || target.isLocal || target.messages?.length) return;
  isSessionLoading.value = true;
  try {
    const res = await getClawConversationDetail({
      conversation_id: String(target.id),
      dialog_id: chatDialogId.value,
    });
    const conversation = typeof res?.data === 'string' ? safeJsonParse(res.data) : res?.data || {};
    target.messages = (conversation.message || conversation.messages || []).map((message, index) =>
      normalizeMessage({ update_time: target.update_time, ...message }, index, conversation)
    );
    if (!options.skipAutoBottom) {
      await scrollMessagesToBottom('auto');
    }
  } catch (error) {
    console.error('SafeClaw loadChatHistory:', error);
    target.messages = [];
  } finally {
    isSessionLoading.value = false;
  }
}

// 确保草稿会话已创建为服务端真实会话。
async function ensureConversation(content) {
  const session = activeSession.value;
  if (!session) return null;
  if (!session.isLocal) return session;
  try {
    // 创建成功后把草稿提升为真实会话，并插入历史列表头部。
    const res = await createConversation({
      mode: CLAW_MODE,
      dialog_id: conversationDialogId.value,
      name: content,
      is_new: true,
      conversation_id: session.id,
      message: {
        role: 'assistant',
        content,
        conversationId: session.id,
      },
    });
    const data = typeof res?.data === 'string' ? JSON.parse(res.data) : res?.data || {};
    const nextId = String(data.id || session.id);
    session.id = nextId;
    session.title = content.slice(0, 20) || '新会话';
    session.isLocal = false;
    activeSessionId.value = nextId;
    if (!sessions.value.some((item) => getSessionId(item) === session.id)) {
      historyTotal.value = Number(historyTotal.value || 0) + 1;
    }
    insertSessionAfterPinned(session);
    draftSession.value = null;
    await applyClawModel(nextId);
    return session;
  } catch (error) {
    console.error('SafeClaw ensureConversation:', error);
    ElMessage.error('创建会话失败');
    return null;
  }
}

// 将待发送附件转换为聊天接口需要的 files 结构。
function buildUserFilesPayload() {
  return sendablePendingFiles.value.map((file) => {
    const { upload_status: uploadStatus, ...payloadFile } = file;
    void uploadStatus;
    return {
      ...payloadFile,
      id: String(file.id || file.uid || ''),
      name: String(file.name || ''),
      extension: file.extension || file.name?.split('.').pop() || '',
      mime_type: file.mime_type || '',
      size: Number(file.size || 0),
      created_at: Number(file.created_at || Date.now() / 1000),
      created_by: String(file.created_by || ''),
    };
  });
}

// 归一化历史会话列表项。
function cleanSearchSessionForHistory(session) {
  if (!session) return session;
  const { matched_content, matchedContent, hit_content, hitContent, highlight, highlight_content, highlightContent, ...cleanSession } = session;
  return {
    ...cleanSession,
    messages: [],
  };
}

function normalizeSession(item) {
  const id = String(item.id || item.conversation_id || madeUUIDidem());
  const isPinned = Boolean(item.is_pinned ?? item.isPinned);
  return {
    ...item,
    id,
    title: item.name || item.title || '新会话',
    type: item.type || 'safe-calw',
    mode: item.mode || CLAW_MODE,
    updateTimeText: formatSessionTime(
      item.update_time || item.updateTime || item.update_date || item.create_time || item.createTime || item.create_date
    ),
    is_pinned: isPinned,
    isPinned,
    messages: [],
    isLocal: false,
  };
}

// 归一化历史/流式消息结构。
function normalizeMessage(message, index, conversation) {
  const reference = message.reference || message.references || message.referenceData || conversation.reference || conversation.references;
  const traceItems = normalizeTraceItems(message.traceItems || message.trace || message.traces);
  return {
    ...message,
    id: message.id || `${conversation.id || 'safe-claw'}-${index}`,
    key: index,
    content: message.content || '',
    files: normalizeFiles(message.files || []),
    reference,
    traceItems,
    workflowItems: traceItems.length ? [] : normalizeReferenceWorkflowItems(reference),
    loading: false,
  };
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
  if (['xls', 'xlsx', 'ods', 'csv'].includes(ext) || mime.includes('sheet') || mime.includes('excel')) return 'excel';
  if (['ppt', 'pptx', 'odp'].includes(ext) || mime.includes('presentation')) return 'ppt';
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

function getMessageWorkflowItems(message) {
  if (Array.isArray(message?.traceItems) && message.traceItems.length) return message.traceItems;
  if (Array.isArray(message?.workflowItems) && message.workflowItems.length) return message.workflowItems;
  const items = normalizeReferenceWorkflowItems(message?.reference);
  if (message && items.length) {
    message.workflowItems = items;
  }
  return items;
}

function normalizeReferenceWorkflowItems(reference) {
  const rawItems = extractReferenceWorkflowItems(parseReferenceValue(reference));
  return normalizeToolCallWorkflowItems(rawItems);
}

function normalizeToolCallWorkflowItems(rawItems) {
  const items = Array.isArray(rawItems) ? rawItems : [];
  const visibleItems = [];
  const visibleIndexByToolCallId = new Map();

  items.forEach((item, index) => {
    const normalized = normalizeReferenceWorkflowItem(item, index);
    if (!normalized) return;
    const type = getReferenceWorkflowType(item);
    const toolCallId = getReferenceWorkflowToolCallId(item);

    if (type === 'tool_result') {
      const existingIndex = toolCallId ? visibleIndexByToolCallId.get(toolCallId) : -1;
      if (existingIndex == null || existingIndex < 0) return;
      visibleItems[existingIndex] = {
        ...visibleItems[existingIndex],
        status: normalized.status,
        statusText: normalized.statusText,
        summary: normalized.summary || visibleItems[existingIndex].summary,
      };
      return;
    }

    if (type && type !== 'tool_call') return;
    if (toolCallId) {
      visibleIndexByToolCallId.set(toolCallId, visibleItems.length);
    }
    visibleItems.push(normalized);
  });

  return visibleItems;
}

function getReferenceWorkflowType(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.type || item.event || '').trim();
}

function getReferenceWorkflowToolCallId(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.tool_call_id || item.toolCallId || item.id || '').trim();
}

// function compactReferenceWorkflowItems(items) {
//   const seen = new Set();
//   return items.filter((item) => {
//     const key = getReferenceWorkflowCompactKey(item);
//     if (!key || seen.has(key)) return false;
//     seen.add(key);
//     return true;
//   });
// }

// function getReferenceWorkflowCompactKey(item) {
//   const title = normalizeReferenceWorkflowText(item?.title);
//   const summary = normalizeReferenceWorkflowText(item?.summary);
//   const source = title || summary;
//   if (!source) return '';
//   return source
//     .replace(/(完成|调用|执行|run|call|execute)(exec|read|write|search|open|tool|工具)?$/i, '')
//     .replace(/(exec|read|write|search|open|tool|工具)$/i, '')
//     .trim();
// }

function parseReferenceValue(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return null;
    try {
      return parseReferenceValue(JSON.parse(text));
    } catch {
      return text;
    }
  }
  return value;
}

function extractReferenceWorkflowItems(value) {
  if (!value) return [];
  if (Array.isArray(value)) return [];
  if (typeof value === 'string') return [];
  if (typeof value !== 'object') return [];
  const toolCalls = parseReferenceValue(value.tool_calls);
  return Array.isArray(toolCalls) ? toolCalls : [];
}

function normalizeReferenceWorkflowItem(item, index) {
  if (item == null) return null;
  if (typeof item === 'string') {
    const summary = item.trim();
    const title = deriveToolCallTitle({}, summary);
    return title
      ? {
          id: `reference-${index}`,
          title,
          status: 'success',
          statusText: '已完成',
          summary: isRedundantReferenceWorkflowSummary(summary, title) ? '' : summary,
        }
      : null;
  }
  if (typeof item !== 'object') return null;
  const status = ['loading', 'error'].includes(String(item.status)) ? String(item.status) : 'success';
  const summary = stringifyReferenceSummary(
    item.summary ||
      item.description ||
      item.arguments ||
      item.args ||
      item.params ||
      item.function?.arguments ||
      item.output?.summary ||
      item.output ||
      item.result ||
      item.message
  );
  const title = deriveToolCallTitle(item, summary);
  return {
    id: String(item.id || item.key || item.tool_id || item.toolId || `reference-${index}`),
    title,
    status,
    statusText: String(item.statusText || item.status_text || item.action || item.event || (status === 'error' ? '失败' : '已完成')),
    summary: isRedundantReferenceWorkflowSummary(summary, title) ? '' : summary,
  };
}

function isRedundantReferenceWorkflowSummary(summary, title) {
  const summaryText = normalizeReferenceWorkflowText(summary);
  const titleText = normalizeReferenceWorkflowText(title);
  if (!summaryText || !titleText) return false;
  if (summaryText === titleText) return true;
  const summaryWithoutStatus = summaryText
    .replace(/(已完成|完成|已调用|调用完成|执行完成|done|completed|success|succeeded)$/i, '')
    .replace(/(工具|tool)$/i, '')
    .trim();
  const titleWithoutStatus = titleText.replace(/(工具|tool)$/i, '').trim();
  return Boolean(summaryWithoutStatus && titleWithoutStatus && summaryWithoutStatus === titleWithoutStatus);
}

function normalizeReferenceWorkflowText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[。．.！!，,、：:；;\s]+/g, '')
    .trim();
}

function deriveToolCallTitle(item, summary = '') {
  const argumentData = parseReferenceValue(item?.function?.arguments || item?.arguments || item?.args || item?.params);
  const candidates = [
    item?.title,
    item?.name,
    item?.tool_name,
    item?.toolName,
    item?.function?.name,
    item?.function_name,
    item?.skill_name,
    item?.skillName,
    argumentData?.title,
    argumentData?.name,
    argumentData?.tool_name,
    argumentData?.toolName,
    argumentData?.skill_name,
    argumentData?.skillName,
  ];
  const explicitTitle = candidates.map((value) => String(value || '').trim()).find(Boolean);
  if (explicitTitle) return explicitTitle;

  const summaryTitle = String(summary || '')
    .replace(/[。.!！\s]*$/, '')
    .replace(/(调用)?已?完成$/, '')
    .replace(/已调用$/, '')
    .trim();
  if (summaryTitle) return summaryTitle;
  return '工具调用';
}

function stringifyReferenceSummary(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return '';
  }
}

// 归一化消息中的附件列表。
function normalizeFiles(files) {
  let parsed = files || [];
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch (e) {
      console.error('Error parsing files string:', e);
      parsed = [];
    }
  }
  return (Array.isArray(parsed) ? parsed : []).map((file) => {
    const normalizedFile = {
      ...file,
      extension: getDocumentExt(file),
    };
    return {
      ...normalizedFile,
      local_preview_url: isImageFile(normalizedFile)
        ? normalizePreviewUrl(file.local_preview_url || file.preview_url || file.previewUrl || file.url)
        : '',
    };
  });
}

// 从不同响应结构中提取会话列表。
function getConversationListData(response) {
  const data = typeof response?.data === 'string' ? safeJsonParse(response.data) : response?.data || response?.rows || response || [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.rows)) return data.rows;
  if (Array.isArray(data.list)) return data.list;
  if (Array.isArray(data.records)) return data.records;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.sessions)) return data.sessions;
  if (Array.isArray(data.conversations)) return data.conversations;
  if (Array.isArray(data.data)) return data.data;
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

// 判断历史会话是否属于 SafeClaw。
function isSafeClawHistorySession(item) {
  const historyType = String(item?.type || item?.mode || '');
  return !historyType || CLAW_HISTORY_TYPES.includes(historyType);
}

// 格式化会话更新时间。
function formatSessionTime(value) {
  if (!value) return '';
  const numericValue = Number(value);
  const date = Number.isNaN(numericValue) ? new Date(value) : new Date(numericValue > 10000000000 ? numericValue : numericValue * 1000);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 格式化消息创建时间。
function getMessageCreatedAtText(message) {
  return formatSessionTime(
    message?.created_at || message?.createdAt || message?.create_time || message?.createTime || message?.update_time || message?.updateTime
  );
}

function handleAppOpenHistory() {
  if (isAppWebView.value) {
    historyDrawerVisible.value = true;
  }
}

onMounted(() => {
  window.addEventListener('ai-platform-open-history', handleAppOpenHistory);
  loadClawModels();
  loadConversationList({ openNewSession: true });
});

onBeforeUnmount(() => {
  emit('update:history-panel', null);
  window.removeEventListener('ai-platform-open-history', handleAppOpenHistory);
  window.clearTimeout(allHistorySearchTimer);
  clearStreamStatus();
});
</script>

<style scoped lang="scss" src="./SafeClawWorkspace.scss"></style>
