<template>
  <section class="file-manager" :class="{ 'is-app-webview': isAppWebView }">
    <input
      v-if="isAppWebView"
      ref="appUploadInputRef"
      class="file-manager__app-upload-input"
      type="file"
      multiple
      :accept="appUploadAccept"
      @change="handleAppUploadFileSelect" />
    <header v-if="isAppWebView" class="file-manager__app-toolbar">
      <el-input
        v-model="fileKeyword"
        class="file-manager__app-search"
        clearable
        placeholder="搜索文件"
        @keyup.enter="handleSearch"
        @clear="handleSearch">
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <div class="file-manager__app-tools">
        <el-dropdown v-permission="'system:aiFileAction'" trigger="click" :popper-class="fileActionPopperClass" @command="handleAddCommand">
          <button class="file-manager__app-action is-primary" type="button">
            <el-icon><Plus /></el-icon>
            <span>新增</span>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="upload">
                <el-icon><Upload /></el-icon>
                上传文件
              </el-dropdown-item>
              <el-dropdown-item command="folder">
                <el-icon><Folder /></el-icon>
                新增文件夹
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <button class="file-manager__app-action" type="button" @click="handleRefreshDataList">
          <el-icon><Refresh /></el-icon>
          <span>刷新</span>
        </button>
        <button
          v-permission="'system:aiFileAsync'"
          class="file-manager__app-action"
          type="button"
          :disabled="syncLoading"
          @click="handleSyncRagFlowFiles">
          <el-icon><Refresh /></el-icon>
          <span>同步</span>
        </button>
      </div>
    </header>

    <header v-else class="platform-section-header">
      <div>
        <h1>文件管理</h1>
        <p>集中管理评估报告、现场图片、训练资料和模型输出文件。</p>
      </div>
      <div class="platform-section-header__actions">
        <el-input v-model="fileKeyword" class="platform-search" clearable placeholder="搜索文件" @keyup.enter="handleSearch" @clear="handleSearch">
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-dropdown v-permission="'system:aiFileAction'" trigger="click" :popper-class="fileActionPopperClass" @command="handleAddCommand">
          <el-button type="primary" :icon="Plus">新增</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="upload">
                <el-icon><Upload /></el-icon>
                上传文件
              </el-dropdown-item>
              <el-dropdown-item command="folder">
                <el-icon><Folder /></el-icon>
                新增文件夹
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button :icon="Refresh" @click="handleRefreshDataList">刷新</el-button>
        <el-tooltip content="将 ragFlow 的文件同步至当前模块" placement="top" :show-after="300">
          <el-button v-permission="'system:aiFileAsync'" :icon="Refresh" :loading="syncLoading" @click="handleSyncRagFlowFiles">同步</el-button>
        </el-tooltip>
        <el-segmented
          v-model="viewMode"
          :options="[
            { label: '宫格', value: 'grid', icon: Grid },
            { label: '列表', value: 'list', icon: List },
          ]">
          <template #default="{ item }">
            <span class="file-manager__view-option" :title="item.label">
              <el-icon><component :is="item.icon" /></el-icon>
            </span>
          </template>
        </el-segmented>
      </div>
    </header>

    <div class="file-manager__crumbs">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item v-if="breadcrumbList.length > 0">
          <span class="cursor-pointer hover:text-blue-500" @click="handleBackToRoot">文件管理</span>
        </el-breadcrumb-item>
        <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="item.id">
          <el-tooltip :content="item.name" placement="top" :show-after="300">
            <span v-if="index === breadcrumbList.length - 1" class="text-gray-400 cursor-default">
              {{ item.name }}
            </span>
            <span v-else class="cursor-pointer hover:text-blue-500" @click="handleBackToFolder(index)">
              {{ item.name }}
            </span>
          </el-tooltip>
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div
      v-if="isAppWebView || viewMode === 'grid'"
      ref="appListRef"
      class="file-manager__grid"
      :class="{ 'is-app-card-list': isAppWebView }"
      v-loading="refreshLoading"
      element-loading-background="rgba(255, 255, 255, 0.4)"
      @scroll.passive="handleAppListScroll">
      <div v-if="!filteredFiles.length" class="file-manager__empty">
        <el-empty description="暂无文件" />
      </div>
      <article
        v-for="file in filteredFiles"
        :key="file.id"
        class="file-card"
        @click="file.type === 'folder' ? handleFolderClick(file) : handleFilePreview(file)">
        <div class="file-card__icon" :class="`is-${getFileKind(file)}`">
          <el-icon><component :is="getFileIcon(file)" /></el-icon>
        </div>
        <el-tooltip :content="getDisplayName(file)" placement="top" :show-after="300">
          <h2>{{ getDisplayName(file) }}</h2>
        </el-tooltip>
        <p class="file-card__meta">
          <span>{{ getGridFileTypeText(file) }}</span>
          <span>{{ formatFileCreatedAt(file, 'YYYY-MM-DD') }}</span>
        </p>
        <div class="file-card__actions" :class="{ 'is-app-visible': isAppWebView }">
          <el-button
            v-if="!isAppWebView"
            circle
            :icon="file.type === 'folder' ? Folder : View"
            :title="file.type === 'folder' ? '进入文件夹' : '预览'"
            @click.stop="file.type === 'folder' ? handleFolderClick(file) : handleFilePreview(file)" />
          <el-button v-permission="'system:aiFileAction'" circle :icon="EditPen" title="重命名" @click.stop="openRenameDialog(file)" />
          <el-button v-if="file.type !== 'folder'" circle :icon="Download" title="下载" @click.stop="handleFileDownload(file)" />
          <el-button v-permission="'system:aiFileDel'" circle :icon="Delete" title="删除" @click.stop="handleDeleteFileItem(file)" />
        </div>
      </article>
      <div v-if="isAppWebView && filteredFiles.length" class="file-manager__app-load-state">
        <span v-if="appLoadingMore">加载中...</span>
        <span v-else-if="!hasMoreFiles">已加载全部</span>
      </div>
    </div>

    <div v-else class="file-manager__table">
      <div class="file-manager__table-body">
        <el-table
          :data="filteredFiles"
          v-loading="refreshLoading"
          element-loading-background="rgba(255, 255, 255, 0.4)"
          height="100%"
          row-key="id"
          class="w-full file-manager__list"
          @row-click="handleRowClick"
          @sort-change="handleSortChange">
          <el-table-column align="center" label="序号" width="55" type="index" />
          <el-table-column align="center" label="名称" prop="name" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tooltip :content="getDisplayName(row)" placement="top" :show-after="300">
                <p v-if="row.type === 'folder'" class="file-manager__name-cell is-folder" @click.stop="handleFolderClick(row)">
                  {{ row.name || '-' }}
                </p>
                <p v-else class="file-manager__name-cell" @click.stop="handleFilePreview(row)">{{ row.name || '-' }}</p>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column align="center" label="上传日期" prop="create_time" width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatFileCreatedAt(row, 'YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="大小" prop="size" width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.type === 'folder' ? '-' : formatFileSize(row.size) }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="操作" width="92">
            <template #default="{ row }">
              <div class="file-manager__row-actions" @click.stop>
                <el-dropdown trigger="click" :popper-class="fileActionPopperClass" @command="(command) => handleRowCommand(command, row)">
                  <button class="file-manager__row-more" type="button" title="更多操作">
                    <el-icon><MoreFilled /></el-icon>
                  </button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-permission="'system:aiFileAction'" class="file-manager__primary-dropdown" command="rename"
                        >重命名</el-dropdown-item
                      >
                      <el-dropdown-item v-if="row.type !== 'folder'" class="file-manager__primary-dropdown" command="download">下载</el-dropdown-item>
                      <el-dropdown-item v-permission="'system:aiFileDel'" class="file-manager__danger-dropdown" command="delete" divided
                        >删除</el-dropdown-item
                      >
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination
        class="file-manager__pagination is-inside-table"
        v-show="!isAppWebView && total > 0"
        v-model:current-page="paginationParams.page"
        v-model:page-size="paginationParams.page_size"
        :page-sizes="[15, 30, 50, 100]"
        layout="total, sizes, prev, pager, next"
        :total="total"
        @size-change="handlePageSizeChange"
        @current-change="getDataList" />
    </div>

    <el-pagination
      class="file-manager__pagination"
      v-show="!isAppWebView && viewMode === 'grid' && total > 0"
      v-model:current-page="paginationParams.page"
      v-model:page-size="paginationParams.page_size"
      :page-sizes="[15, 30, 50, 100]"
      layout="total, sizes, prev, pager, next"
      :total="total"
      @size-change="handlePageSizeChange"
      @current-change="getDataList" />

    <FileUploadDialog ref="uploadDialogRef" :parent-id="currentParentId" @success="handleFileChanged" />
    <FileDocumentPreview
      v-model:visible="documentPreviewVisible"
      :title="documentPreviewTitle"
      :url="documentPreviewUrl"
      :file-type="documentPreviewFileType"
      :is-office="documentPreviewIsOffice" />
    <MarkdownDocumentPreview
      v-model:visible="markdownPreviewVisible"
      :title="markdownPreviewTitle"
      :content="markdownPreviewContent"
      :url="markdownPreviewUrl"
      :loading="markdownPreviewLoading" />

    <el-dialog
      v-model="folderDialogVisible"
      title="新增文件夹"
      width="420px"
      append-to-body
      :class="fileEditDialogClass"
      destroy-on-close
      @keydown.enter.prevent.stop="submitCreateFolder">
      <el-form ref="folderFormRef" :model="folderForm" :rules="folderRules" label-position="top" @submit.prevent>
        <el-form-item label="文件夹名称" prop="name">
          <el-input v-model="folderForm.name" maxlength="50" show-word-limit placeholder="请输入文件夹名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="folderDialogVisible = false">取消</el-button>
        <el-button v-permission="'system:aiFileAction'" type="primary" :loading="submitLoading" @click="submitCreateFolder">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="renameDialogVisible"
      title="重命名"
      width="420px"
      append-to-body
      :class="fileEditDialogClass"
      destroy-on-close
      @keydown.enter.prevent.stop="submitRename">
      <el-form ref="renameFormRef" :model="renameForm" :rules="renameRules" label-position="top" @submit.prevent>
        <el-form-item label="名称" prop="name">
          <el-input v-model="renameForm.name" maxlength="50" show-word-limit placeholder="请输入名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renameDialogVisible = false">取消</el-button>
        <el-button v-permission="'system:aiFileAction'" type="primary" :loading="submitLoading" @click="submitRename">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>
<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Delete,
  Document,
  Download,
  EditPen,
  Folder,
  Grid,
  List,
  MoreFilled,
  Picture,
  Plus,
  Refresh,
  Search,
  Upload,
  VideoCamera,
  View,
} from '@element-plus/icons-vue';
import { chatGetFileList, chatSearchFileList } from '@/api/chat';
import { usePermissionStore } from '@/store/permissionStore';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import { ensureSaveToken } from '@/utils/chat/auth';
import FileDocumentPreview from './FileDocumentPreview.vue';
import FileUploadDialog from './FileUploadDialog.vue';
import MarkdownDocumentPreview from './MarkdownDocumentPreview.vue';
import { createFileFolder, deleteFileItem, downloadFileItem, renameFileItem, syncRagFlowFiles, uploadFileToManager } from './fileManager.service';

const props = defineProps({
  isAppWebView: { type: Boolean, default: false },
  themeMode: { type: String, default: 'day' },
});
const route = useRoute();
const { permissions } = storeToRefs(usePermissionStore());
const fileKeyword = ref('');
const viewMode = ref('grid');
const isAppWebView = computed(() => {
  if (typeof window === 'undefined') return false;
  const sourceType = String(route.query?.sourceType || new URLSearchParams(window.location.search).get('sourceType') || '');
  const userAgent = window.navigator?.userAgent || '';
  return (
    props.isAppWebView ||
    sourceType === 'App' ||
    sourceType === 'App_harmony' ||
    window.sessionStorage?.getItem('isZhiJiH5') === 'true' ||
    typeof window.plus !== 'undefined' ||
    /Html5Plus|DCloud|uni-app/i.test(userAgent)
  );
});
const isHarmonyAppWebView = computed(() => {
  if (typeof window === 'undefined') return false;
  const sourceType = String(route.query?.sourceType || new URLSearchParams(window.location.search).get('sourceType') || '');
  return sourceType === 'App_harmony' || getAuthSyncSourceType() === 'App_harmony' || isHarmonyUserAgent();
});
const fileActionPopperClass = computed(() => `file-manager-action-popper${props.themeMode === 'night' ? ' is-night-mode' : ''}`);
const fileEditDialogClass = computed(() => ['file-manager__edit-dialog', props.themeMode === 'night' ? 'is-night-mode' : '']);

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
const refreshLoading = ref(false);
const syncLoading = ref(false);
const total = ref(0);
const tableList = ref([]);
const rawTableList = ref([]);
const appListRef = ref();
const appLoadingMore = ref(false);
const lastLoadedFileCount = ref(0);
const hasReliableTotal = ref(true);
const breadcrumbList = ref([]);
const searchParams = ref({ keywords: '', parent_id: '' });
const paginationParams = ref({ page: 1, page_size: 15 });
const sortParams = ref({ prop: '', order: '' });
const uploadDialogRef = ref();
const appUploadInputRef = ref();
const folderFormRef = ref();
const renameFormRef = ref();
const folderDialogVisible = ref(false);
const renameDialogVisible = ref(false);
const submitLoading = ref(false);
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
const folderForm = ref({ name: '' });
const renameForm = ref({ name: '' });
const renameTarget = ref(null);
const folderRules = {
  name: [
    { required: true, message: '请输入文件夹名称', trigger: 'blur' },
    { max: 50, message: '名称不能超过50字', trigger: 'blur' },
  ],
};
const renameRules = {
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' },
    { max: 50, message: '名称不能超过50字', trigger: 'blur' },
  ],
};
// 控制文件管理新增入口，开启后可使用上传文件和新增文件夹流程；便于后续按环境快速关闭写操作。
const ENABLE_FILE_MANAGER_ADD = true;
const SEARCH_DEBOUNCE_DELAY = 500;
const allowedUploadExts = [
  'doc',
  'docx',
  'pdf',
  'xls',
  'xlsx',
  'txt',
  'text',
  'csv',
  'ppt',
  'pptx',
  'rtf',
  'odt',
  'ods',
  'odp',
  'html',
  'htm',
  'md',
  'markdown',
];
const appUploadAccept = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/rtf',
  'application/vnd.oasis.opendocument.text',
  'application/vnd.oasis.opendocument.spreadsheet',
  'application/vnd.oasis.opendocument.presentation',
  'text/html',
  'text/plain',
  'text/csv',
  '.doc',
  '.docx',
  '.pdf',
  '.xls',
  '.xlsx',
  '.txt',
  '.text',
  '.md',
  '.markdown',
  '.csv',
  '.ppt',
  '.pptx',
  '.rtf',
  '.odt',
  '.ods',
  '.odp',
  '.html',
  '.htm',
].join(',');

const filteredFiles = computed(() => tableList.value);
const currentParentId = computed(() => searchParams.value.parent_id || '');
const hasFileActionPermission = computed(() => permissions.value?.includes('system:aiFileAction'));
const hasFileDeletePermission = computed(() => permissions.value?.includes('system:aiFileDel'));
const hasFileSyncPermission = computed(() => permissions.value?.includes('system:aiFileAsync'));
const hasMoreFiles = computed(() => {
  if (!isAppWebView.value) return false;
  if (hasReliableTotal.value) return tableList.value.length < total.value;
  return lastLoadedFileCount.value >= paginationParams.value.page_size;
});
let searchDebounceTimer = null;

function warnNoPermission() {
  ElMessage.warning('暂无操作权限');
}

// 文件管理复用 chat 的文件中心接口，这里只做 ApiPlatform 视图层适配。
// 获取文件/文件夹展示名称。
function getDisplayName(row) {
  return row?.name || '-';
}

// 将字节大小格式化为 B/KB/MB/G。
function formatFileSize(size) {
  if (size === null || size === undefined || size === '') return '-';
  const sizeNum = Number(size);
  if (Number.isNaN(sizeNum)) return '-';
  if (sizeNum >= 1073741824) return `${(sizeNum / 1073741824).toFixed(1)}G`;
  if (sizeNum >= 1048576) return `${(sizeNum / 1048576).toFixed(1)}MB`;
  if (sizeNum >= 1024) return `${(sizeNum / 1024).toFixed(1)}KB`;
  return `${sizeNum.toFixed(1)}B`;
}

// 支持以数字开头的文件名自然排序。
function getFileCreatedAt(row) {
  const value = row?.create_time ?? row?.createDate ?? row?.create_date ?? row?.createTime;
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number' || /^\d+$/.test(String(value))) {
    const timestamp = Number(value);
    return timestamp > 0 && timestamp < 100000000000 ? timestamp * 1000 : timestamp;
  }
  return value;
}

function formatFileCreatedAt(row, format = 'YYYY-MM-DD HH:mm:ss') {
  const createdAt = getFileCreatedAt(row);
  if (!createdAt) return '-';
  const date = dayjs(createdAt);
  return date.isValid() ? date.format(format) : '-';
}

function getGridFileTypeText(row) {
  return row?.type === 'folder' ? '文件夹' : formatFileSize(row?.size);
}

function naturalCompare(a, b) {
  const regex = /^(\d+)(.*)$/;
  const aMatch = String(a).match(regex);
  const bMatch = String(b).match(regex);
  const aNum = aMatch ? parseInt(aMatch[1], 10) : null;
  const bNum = bMatch ? parseInt(bMatch[1], 10) : null;
  const aRest = aMatch ? aMatch[2] : String(a);
  const bRest = bMatch ? bMatch[2] : String(b);
  if (aNum !== null && bNum !== null) {
    if (aNum !== bNum) return aNum - bNum;
    return aRest.localeCompare(bRest, 'zh-CN');
  }
  if (aNum !== null) return 1;
  if (bNum !== null) return -1;
  return String(a).localeCompare(String(b), 'zh-CN');
}

// 从文件记录中解析扩展名。
function getFileExtFromRow(row) {
  if (row.extension) return String(row.extension).toLowerCase().replace(/^\./, '');
  if (row.name && typeof row.name === 'string') {
    const match = row.name.match(/\.([^./]+)$/);
    return match ? match[1].toLowerCase() : 'pdf';
  }
  return 'pdf';
}

// 获取重命名弹窗中不含扩展名的可编辑文件名。
function getRenameDisplayName(row) {
  const name = getDisplayName(row);
  if (row?.type === 'folder') return name;
  const ext = getFileExtFromRow(row);
  const suffix = ext ? `.${ext}` : '';
  if (suffix && name.toLowerCase().endsWith(suffix.toLowerCase())) {
    return name.slice(0, -suffix.length);
  }
  return name.replace(/\.(docx?|xlsx?|pptx?|pdf|txt|text|csv|md|markdown|rtf|odt|ods|odp|html?|htm)$/i, '');
}

// 根据文件类型补回扩展名，避免重命名丢失后缀。
function normalizeRenameName(name, row) {
  const trimmedName = name.trim();
  if (row?.type === 'folder') return trimmedName;
  const baseName = getRenameDisplayName({ ...row, name: trimmedName });
  const ext = getFileExtFromRow(row);
  return ext ? `${baseName}.${ext}` : baseName;
}

// 判断文件卡片类型，用于图标和颜色样式。
function getFileKind(row) {
  if (!row || row.type === 'folder') return 'folder';
  const ext = getFileExtFromRow(row);
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) return 'image';
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) return 'video';
  return 'file';
}

// 根据文件类型返回对应图标组件。
function getFileIcon(row) {
  const kind = getFileKind(row);
  if (kind === 'folder') return Folder;
  if (kind === 'image') return Picture;
  if (kind === 'video') return VideoCamera;
  return Document;
}

// 保持文件夹优先，同时让中文和数字文件名排序更接近资源管理器体验。
function sortTableData(data, prop, order) {
  return [...data].sort((a, b) => {
    if (a.type === 'folder' && b.type !== 'folder') return order === 'ascending' ? -1 : 1;
    if (a.type !== 'folder' && b.type === 'folder') return order === 'ascending' ? 1 : -1;

    const aVal = prop === 'create_time' || prop === 'create_date' ? getFileCreatedAt(a) : a[prop];
    const bVal = prop === 'create_time' || prop === 'create_date' ? getFileCreatedAt(b) : b[prop];
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    const comparison = prop === 'name' ? naturalCompare(String(aVal), String(bVal)) : aVal < bVal ? -1 : 1;
    return order === 'ascending' ? comparison : -comparison;
  });
}

function mergeFileList(currentFiles, nextFiles) {
  const fileMap = new Map();
  [...currentFiles, ...nextFiles].forEach((file, index) => {
    const key = file?.id ?? `${file?.name || ''}_${file?.type || ''}_${index}`;
    fileMap.set(key, file);
  });
  return Array.from(fileMap.values());
}

function applyFileList(files, append = false) {
  const mergedFiles = append ? mergeFileList(rawTableList.value, files) : files;
  rawTableList.value = mergedFiles;
  tableList.value =
    sortParams.value.prop && sortParams.value.order
      ? sortTableData(mergedFiles, sortParams.value.prop, sortParams.value.order)
      : sortTableData(mergedFiles, 'name', 'ascending');
}

function reloadFirstPage(options = {}) {
  paginationParams.value.page = 1;
  return getDataList(options);
}

function reloadAfterFileMutation(options = {}) {
  return isAppWebView.value ? reloadFirstPage(options) : getDataList(options);
}

function clearSearchDebounceTimer() {
  if (!searchDebounceTimer) return;
  window.clearTimeout(searchDebounceTimer);
  searchDebounceTimer = null;
}

function scheduleKeywordSearch() {
  clearSearchDebounceTimer();
  searchDebounceTimer = window.setTimeout(() => {
    searchDebounceTimer = null;
    handleSearch();
  }, SEARCH_DEBOUNCE_DELAY);
}

// 清空搜索关键字状态。
function resetKeywords() {
  clearSearchDebounceTimer();
  searchParams.value.keywords = '';
  fileKeyword.value = '';
}

// 面包屑只保留当前路径状态，真实列表仍由 parent_id 重新请求。
function handleBackToRoot() {
  searchParams.value.parent_id = '';
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  breadcrumbList.value = [];
  resetKeywords();
  getDataList();
}

// 点击面包屑回到指定层级。
function handleBackToFolder(index) {
  if (index === breadcrumbList.value.length - 1) return;
  breadcrumbList.value = breadcrumbList.value.slice(0, index + 1);
  searchParams.value.parent_id = breadcrumbList.value[index].id;
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  resetKeywords();
  getDataList();
}

// 执行关键词搜索并回到第一页。
function handleSearch() {
  clearSearchDebounceTimer();
  paginationParams.value.page = 1;
  searchParams.value.keywords = fileKeyword.value.trim();
  getDataList();
}

// 切换分页大小后重新加载第一页。
function handlePageSizeChange() {
  paginationParams.value.page = 1;
  getDataList();
}

// 进入文件夹并更新面包屑路径。
function handleFolderClick(row) {
  const hadKeyword = !!searchParams.value.keywords;
  resetKeywords();
  searchParams.value.parent_id = row.id;
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  if (hadKeyword) {
    breadcrumbList.value = [{ id: row.id, name: row.name }];
  } else {
    if (breadcrumbList.value.at(-1)?.id === row.id) {
      getDataList();
      return;
    }
    breadcrumbList.value.push({ id: row.id, name: row.name });
  }
  getDataList();
}

// 列表行点击：文件夹进入，文件打开预览。
function handleRowClick(row, _column, event) {
  if (event?.target?.closest?.('.file-manager__row-actions')) return;
  if (row.type === 'folder') {
    handleFolderClick(row);
    return;
  }
  handleFilePreview(row);
}

// 处理表格行更多菜单命令。
function handleRowCommand(command, row) {
  if (command === 'open') {
    if (row.type === 'folder') {
      handleFolderClick(row);
    } else {
      handleFilePreview(row);
    }
    return;
  }
  if (command === 'rename') {
    if (!hasFileActionPermission.value) {
      warnNoPermission();
      return;
    }
    openRenameDialog(row);
    return;
  }
  if (command === 'download') {
    handleFileDownload(row);
    return;
  }
  if (command === 'delete') {
    if (!hasFileDeletePermission.value) {
      warnNoPermission();
      return;
    }
    handleDeleteFileItem(row);
  }
}

// 处理新增按钮下拉命令。
function handleAddCommand(command) {
  if (!hasFileActionPermission.value) {
    warnNoPermission();
    return;
  }
  if (!ENABLE_FILE_MANAGER_ADD) {
    ElMessage.info('功能开发中');
    return;
  }

  if (command === 'upload') {
    if (isAppWebView.value) {
      appUploadInputRef.value?.click();
      return;
    }
    uploadDialogRef.value?.open();
    return;
  }
  folderForm.value.name = '';
  folderDialogVisible.value = true;
}

// App 端选择文件后立即上传。
async function handleAppUploadFileSelect(event) {
  // App WebView 没有桌面端拖拽上传体验，使用隐藏 input 直接上传单个文件。
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  if (!files.length) return;

  const validFiles = files.filter(isAllowedFileManagerUploadFile);
  const filteredCount = files.length - validFiles.length;
  if (filteredCount > 0) {
    ElMessage.warning(`已过滤 ${filteredCount} 个非文档类文件`);
  }
  if (!validFiles.length) {
    ElMessage.error('请选择文档类文件');
    return;
  }

  refreshLoading.value = true;
  try {
    await ensureSaveToken();
    for (const file of validFiles) {
      await uploadFileToManager({
        file,
        parentId: currentParentId.value,
      });
    }
    ElMessage.success('上传成功');
    await reloadFirstPage({ showRefreshLoading: false });
  } catch (error) {
    console.error('FileManager app upload failed:', error);
    ElMessage.error(error?.message || '上传失败');
  } finally {
    refreshLoading.value = false;
  }
}

// 校验 App 端直接上传的文件类型。
function isAllowedFileManagerUploadFile(file) {
  const ext = String(file?.name || '')
    .split('.')
    .pop()
    ?.toLowerCase();
  return allowedUploadExts.includes(ext || '');
}

// 提交新建文件夹表单。
async function submitCreateFolder() {
  if (!hasFileActionPermission.value) {
    warnNoPermission();
    return;
  }
  if (submitLoading.value) return;
  const valid = await folderFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  const name = folderForm.value.name.trim();
  submitLoading.value = true;
  try {
    await ensureSaveToken();
    await createFileFolder({
      name,
      parentId: currentParentId.value,
    });
    ElMessage.success('新增文件夹成功');
    folderDialogVisible.value = false;
    reloadAfterFileMutation();
  } catch (error) {
    ElMessage.error(error?.message || '新增文件夹失败');
  } finally {
    submitLoading.value = false;
  }
}

// 打开重命名弹窗并填充当前名称。
function openRenameDialog(row) {
  if (!hasFileActionPermission.value) {
    warnNoPermission();
    return;
  }
  renameTarget.value = row;
  renameForm.value.name = getRenameDisplayName(row);
  renameDialogVisible.value = true;
}

// 提交重命名。
async function submitRename() {
  if (!hasFileActionPermission.value) {
    warnNoPermission();
    return;
  }
  if (submitLoading.value) return;
  const valid = await renameFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  const name = normalizeRenameName(renameForm.value.name, renameTarget.value);
  submitLoading.value = true;
  try {
    await ensureSaveToken();
    await renameFileItem({
      id: renameTarget.value?.id,
      name,
    });
    ElMessage.success('重命名成功');
    renameDialogVisible.value = false;
    reloadAfterFileMutation();
  } catch (error) {
    ElMessage.error(error?.message || '重命名失败');
  } finally {
    submitLoading.value = false;
  }
}
// 打开文件预览，按文件类型选择 markdown、office、普通文档或 App 原生预览。
async function handleFilePreview(row) {
  const ext = getFileExtFromRow(row);
  const isOffice = isOfficeFile(row);
  const previewUrl = new URL(isOffice ? `/api/file/download/${row.id}` : `/api/file/preview/${row.id}`, CHAT_PROXY_URL);
  previewUrl.searchParams.set('ext', ext);
  previewUrl.searchParams.set('resource', 'files');

  await ensureSaveToken();
  if (isMarkdownFile(row)) {
    await previewMarkdownFile(previewUrl.toString(), row);
    return;
  }
  if (isHtmlFile(row)) {
    openDocumentPreview(previewUrl.toString(), row);
    return;
  }
  if (isAppWebView.value && (await openAppFilePreview(row, previewUrl.toString()))) return;
  openDocumentPreview(previewUrl.toString(), row);
}

// 通过 App scheme 或 uni bridge 唤起原生文件预览。
async function openAppFilePreview(row, previewUrl) {
  // 优先走原生 App 协议预览，失败时仍保留 H5 弹窗预览作为兜底。
  const id = row?.id;
  if (!id) return false;
  const payload = {
    type: 'aiPlatformFilePreview',
    id,
    name: getDisplayName(row) || '',
    extension: getFileExtFromRow(row),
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

// 确保 App WebView 的 uni bridge 可用。
async function ensureUniWebviewBridge() {
  if (window.uni?.postMessage) return window.uni;
  try {
    const uniModule = await import('@/utils/chat/uni.webview.1.5.6.js');
    if (!window.uni) {
      window.uni = uniModule?.default || uniModule;
    }
  } catch (error) {
    console.error('FileManager load uni webview bridge failed:', error);
  }
  return window.uni;
}

// 判断是否为 markdown 文件。
function isMarkdownFile(row) {
  return ['md', 'markdown'].includes(getFileExtFromRow(row));
}

// HTML/HTM 文件走沙箱预览，避免在业务页面上下文中执行附件里的脚本。
function isHtmlFile(row) {
  return ['html', 'htm'].includes(getFileExtFromRow(row));
}

// 判断是否为 Office 文件。
function isOfficeFile(row) {
  return ['doc', 'docx', 'rtf', 'odt', 'xls', 'xlsx', 'ods', 'csv', 'ppt', 'pptx', 'odp'].includes(getFileExtFromRow(row));
}

// 打开通用文档预览弹窗。
function openDocumentPreview(url, row) {
  documentPreviewTitle.value = getDisplayName(row);
  documentPreviewUrl.value = url;
  documentPreviewFileType.value = getFileExtFromRow(row);
  documentPreviewIsOffice.value = isOfficeFile(row);
  documentPreviewVisible.value = true;
}

// 拉取 markdown 内容并打开 markdown 预览弹窗。
async function previewMarkdownFile(url, row) {
  markdownPreviewVisible.value = true;
  markdownPreviewLoading.value = true;
  markdownPreviewTitle.value = getDisplayName(row);
  markdownPreviewContent.value = '';
  markdownPreviewUrl.value = url;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Markdown preview failed: ${response.status}`);
    markdownPreviewContent.value = await response.text();
  } catch (error) {
    console.error('previewMarkdownFile:', error);
    ElMessage.error('Markdown 文件预览失败');
    markdownPreviewVisible.value = false;
  } finally {
    markdownPreviewLoading.value = false;
  }
}

// 下载文件到浏览器本地。
async function handleFileDownload(row) {
  if (row.type === 'folder') return;
  try {
    await ensureSaveToken();
    const fileName = getDisplayName(row);
    const blob = await downloadFileItem({ id: row.id });
    const downloadBlob = blob instanceof Blob ? blob : new Blob([blob]);
    const url = URL.createObjectURL(downloadBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('handleFileDownload:', error);
    ElMessage.error(error?.message || '文件下载失败');
  }
}

// 删除文件或文件夹，删除前弹出确认。
async function handleDeleteFileItem(row) {
  if (!hasFileDeletePermission.value) {
    warnNoPermission();
    return;
  }
  const name = getDisplayName(row);
  const typeText = row.type === 'folder' ? '文件夹' : '文件';
  try {
    await ElMessageBox.confirm(`确定删除${typeText}“${name}”吗？删除后不可恢复。`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
      confirmButtonClass: 'el-button--danger',
    });
  } catch {
    return;
  }

  try {
    await ensureSaveToken();
    await deleteFileItem({ id: row.id });
    ElMessage.success('删除成功');
    reloadAfterFileMutation();
  } catch (error) {
    console.error('handleDeleteFileItem:', error);
    ElMessage.error(error?.message || '删除失败');
  }
}

// 处理表格排序变化。
function handleSortChange({ prop, order }) {
  sortParams.value = { prop, order };
  if (prop && order) {
    tableList.value = sortTableData(rawTableList.value, prop, order);
  } else {
    tableList.value = sortTableData(rawTableList.value, 'name', 'ascending');
  }
}

// 加载文件列表或搜索结果。
async function getDataList(options = {}) {
  // 搜索接口和普通列表接口返回字段不同，统一归一为 files/total 后再驱动视图。
  const shouldShowRefreshLoading = options.showRefreshLoading === true;
  const shouldAppend = options.append === true && isAppWebView.value;
  if (shouldShowRefreshLoading) {
    refreshLoading.value = true;
  }
  try {
    const keyword = searchParams.value.keywords.trim();
    const res = keyword
      ? await chatSearchFileList({
          keywords: keyword,
          parent_id: searchParams.value.parent_id || undefined,
          include_folders: true,
          ...paginationParams.value,
        })
      : await chatGetFileList({
          parent_id: searchParams.value.parent_id,
          keywords: '',
          ...paginationParams.value,
          general: '1',
        });
    const responseData = res?.data || {};
    const files = responseData.files || responseData.records || responseData.list || responseData.rows || [];
    const responseTotal = responseData.total ?? responseData.count ?? responseData.totalCount;
    hasReliableTotal.value = responseTotal !== undefined && responseTotal !== null;
    lastLoadedFileCount.value = files.length;
    applyFileList(files, shouldAppend);
    total.value = hasReliableTotal.value ? Number(responseTotal) || 0 : tableList.value.length;
  } finally {
    if (shouldShowRefreshLoading) {
      refreshLoading.value = false;
    }
  }
}

async function loadNextAppPage() {
  if (!isAppWebView.value || appLoadingMore.value || refreshLoading.value || !hasMoreFiles.value) return;
  const previousPage = paginationParams.value.page;
  appLoadingMore.value = true;
  paginationParams.value.page += 1;
  try {
    await getDataList({ append: true });
    await nextTick();
  } catch (error) {
    paginationParams.value.page = previousPage;
    console.error('loadNextAppPage:', error);
    ElMessage.error(error?.message || '加载更多失败');
  } finally {
    appLoadingMore.value = false;
  }
}

function handleAppListScroll(event) {
  if (!isAppWebView.value) return;
  const target = event?.target;
  if (!target) return;
  const distanceToBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
  if (distanceToBottom <= 96) {
    loadNextAppPage();
  }
}

// 点击刷新按钮重新拉取列表。
function handleRefreshDataList() {
  if (refreshLoading.value) return;
  reloadAfterFileMutation({ showRefreshLoading: true });
}

// 同步 RAGFlow 文件并刷新列表。
async function handleSyncRagFlowFiles() {
  // 将 RAGFlow 知识库文件同步到当前文件管理模块，成功后回到第一页刷新。
  if (!hasFileSyncPermission.value) {
    warnNoPermission();
    return;
  }
  if (syncLoading.value) return;
  syncLoading.value = true;
  try {
    await ensureSaveToken();
    await syncRagFlowFiles();
    ElMessage.success('文件同步成功');
    paginationParams.value.page = 1;
    await getDataList({ showRefreshLoading: true });
  } catch (error) {
    console.error('handleSyncRagFlowFiles:', error);
    ElMessage.error(error?.message || '文件同步失败');
  } finally {
    syncLoading.value = false;
  }
}

function handleFileChanged() {
  reloadAfterFileMutation();
}

watch(fileKeyword, (value) => {
  const nextKeyword = String(value || '').trim();
  if (nextKeyword === searchParams.value.keywords) {
    clearSearchDebounceTimer();
    return;
  }
  scheduleKeywordSearch();
});

onMounted(async () => {
  try {
    await ensureSaveToken();
  } finally {
    reloadFirstPage();
  }
});

onBeforeUnmount(() => {
  clearSearchDebounceTimer();
});
</script>
<style scoped lang="scss">
.file-manager {
  display: flex;
  height: 100%;
  flex-direction: column;
  padding: 24px 32px 14px;
  overflow: hidden;
}

.file-manager__app-upload-input {
  display: none;
}

.file-manager__app-toolbar {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 8px;
}

.file-manager__app-search {
  width: 100%;

  :deep(.el-input__wrapper) {
    min-height: 40px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.82);
    box-shadow: 0 8px 20px rgba(15, 23, 42, 0.05);
  }
}

.file-manager__app-tools {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  align-items: center;

  :deep(.el-dropdown) {
    width: 100%;
    min-width: 0;
  }
}

.file-manager__app-action,
.file-manager__app-view-switch button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
}

.file-manager__app-action {
  display: inline-flex;
  width: 100%;
  height: 38px;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 10px;
  border: 1px solid rgba(226, 232, 240, 0.86);
  border-radius: 999px;
  color: #334155;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.04);

  span {
    overflow: hidden;
    font-size: 13px;
    font-weight: 700;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.62;
  }

  &.is-primary {
    border-color: rgba(22, 119, 255, 0.28);
    color: #fff;
    background: #1677ff;
    box-shadow: 0 10px 22px rgba(22, 119, 255, 0.18);
  }
}

.file-manager__app-view-switch {
  display: inline-flex;
  height: 38px;
  padding: 3px;
  border: 1px solid rgba(226, 232, 240, 0.86);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.04);

  button {
    display: grid;
    width: 32px;
    height: 30px;
    place-items: center;
    border-radius: 999px;
    color: #64748b;
    font-size: 16px;

    &.is-active {
      color: #fff;
      background: #1677ff;
      box-shadow: 0 6px 14px rgba(22, 119, 255, 0.18);
    }
  }
}

.platform-section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-shrink: 0;
  margin-bottom: 10px;

  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #64748b;
  }
}

.platform-section-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

:deep(.platform-section-header__actions .el-button + .el-button) {
  margin-left: 0;
}

.file-manager__view-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 17px;
}

.platform-search {
  width: 320px;
}

.file-manager.is-app-webview {
  padding: 10px 12px 8px;

  .platform-section-header {
    gap: 8px;
    margin-bottom: 6px;
    padding: 8px 10px;
    border: 1px solid rgba(226, 232, 240, 0.78);
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.68);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);

    h1 {
      font-size: 18px;
      line-height: 1.25;
    }

    p {
      display: none;
    }
  }

  .platform-section-header__actions {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }

  .platform-section-header__actions > * {
    min-width: 0;
  }

  .platform-search {
    grid-column: 1 / -1;
    width: 100%;
  }

  :deep(.platform-section-header__actions .el-dropdown),
  :deep(.platform-section-header__actions .el-tooltip__trigger) {
    display: block;
    width: 100%;
    min-width: 0;
  }

  :deep(.platform-section-header__actions .el-button),
  :deep(.platform-section-header__actions .el-tooltip__trigger) {
    width: 100%;
  }

  :deep(.platform-section-header__actions .el-button) {
    height: 32px;
    margin-left: 0;
    padding: 0 8px;
    justify-content: center;
  }

  :deep(.platform-section-header__actions .el-button + .el-button) {
    margin-left: 0;
  }

  :deep(.platform-section-header__actions .el-segmented) {
    grid-column: span 2;
    width: 100%;
  }

  :deep(.platform-section-header__actions .el-segmented__item) {
    min-width: 0;
    padding: 0 8px;
  }

  .file-manager__crumbs {
    padding: 6px 2px 8px;
  }

  .file-manager__grid {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 2px 2px 18px;
  }

  .file-card {
    display: grid;
    height: auto;
    min-height: 86px;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    grid-template-areas:
      'icon title actions'
      'icon meta actions';
    column-gap: 10px;
    align-items: center;
    padding: 12px 10px;
    border-radius: 12px;
    text-align: left;
  }

  .file-card__icon {
    grid-area: icon;
    width: 44px;
    height: 44px;
    flex-basis: 44px;
    margin-bottom: 0;
    font-size: 23px;
  }

  .file-card h2 {
    grid-area: title;
    min-height: 0;
    font-size: 13px;
    line-height: 1.45;
  }

  .file-card p {
    margin-top: 4px;
  }

  .file-card__meta {
    grid-area: meta;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
  }

  .file-card__actions {
    position: static;
    grid-area: actions;
    gap: 5px;
    min-height: 34px;
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
    transform: none;

    :deep(.el-button) {
      width: 28px;
      height: 28px;
      box-shadow: none;
    }
  }

  .file-manager__pagination {
    justify-content: center;
    padding-top: 6px;
  }

  .file-manager__app-load-state {
    padding: 8px 0 12px;
  }
}

.file-manager__crumbs {
  flex-shrink: 0;
  padding: 8px 0 16px;
}

.file-manager__grid {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 20px;
  align-content: flex-start;
  overflow-y: auto;
  padding: 2px 4px 8px 0;
}

.file-manager__app-load-state {
  grid-column: 1 / -1;
  display: flex;
  min-height: 24px;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 12px;
}

.file-manager__empty {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 280px;
}

.file-card,
.file-manager__table {
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.6);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.04);
  backdrop-filter: blur(20px);
}

.file-card {
  position: relative;
  display: flex;
  height: 184px;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 18px 14px 58px;
  text-align: center;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    background: rgba(255, 255, 255, 0.8);
    box-shadow: 0 8px 32px rgba(31, 38, 135, 0.08);
  }

  &:hover .file-card__actions {
    opacity: 1;
    pointer-events: auto;
  }
}

.file-card__icon,
.file-manager__name span {
  display: grid;
  place-items: center;
  border-radius: 16px;
}

.file-card__icon {
  width: 62px;
  height: 62px;
  flex: 0 0 62px;
  margin-bottom: 16px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  font-size: 31px;

  &.is-folder {
    color: #1677ff;
    background: #eff6ff;
  }

  &.is-image {
    color: #0f766e;
    background: #ecfdf5;
  }

  &.is-video {
    color: #7c3aed;
    background: #f5f3ff;
  }

  &.is-file {
    color: #334155;
    background: #fff;
  }
}

.file-card h2 {
  display: -webkit-box;
  width: 100%;
  min-height: 42px;
  margin: 0;
  overflow: hidden;
  color: #334155;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.5;
  word-break: break-all;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.file-card p {
  width: 100%;
  margin: 10px 0 0;
  overflow: hidden;
  color: #94a3b8;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-card__meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.35;
}

.file-manager__name-cell {
  margin: 0;
  color: #334155;
  text-align: center;
  cursor: pointer;

  &:hover,
  &.is-folder {
    color: #1677ff;
  }
}

.file-card__actions {
  position: absolute;
  right: 12px;
  bottom: 12px;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 38px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 999px;
  opacity: 0;
  pointer-events: none;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(10px);
  transform: translateY(6px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;

  .file-card:hover & {
    transform: translateY(0);
  }

  :deep(.el-button) {
    width: 30px;
    height: 30px;
    border: 0;
    color: #334155;
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);

    &:hover {
      color: #fff;
      background: #1677ff;
    }
  }

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.file-card__actions.is-app-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.file-manager__table {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
}

.file-manager__table-body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.file-manager__row-actions {
  display: flex;
  align-items: center;
  justify-content: center;
}

.file-manager__row-more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  color: #334155;
  background: transparent;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    color 0.18s ease,
    box-shadow 0.18s ease;
}

.file-manager__row-more {
  width: 30px;
  height: 30px;
  border-color: rgba(148, 163, 184, 0.2);
  border-radius: 9px;
  background: rgba(248, 250, 252, 0.72);

  &:hover {
    border-color: rgba(51, 65, 85, 0.18);
    color: #0f172a;
    background: #fff;
    box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
  }
}

:deep(.file-manager__danger-dropdown) {
  color: #ef4444;
}

:deep(.file-manager__primary-dropdown) {
  color: #1677ff;
}

.file-manager__pagination {
  flex-shrink: 0;
  justify-content: flex-end;
  padding-top: 10px;
}

.file-manager__pagination.is-inside-table {
  min-height: 44px;
  align-items: center;
  padding: 4px 16px 8px;
  border-top: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.32), rgba(248, 250, 252, 0.48));
}

:deep(.file-manager__list .el-table__cell) {
  padding-top: 12px;
  padding-bottom: 12px;
}

:deep(.file-manager__list .el-table__row) {
  cursor: pointer;
}

:deep(.file-manager__list .el-table__row:hover .el-table__cell) {
  background: rgba(22, 119, 255, 0.04);
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-button:not(.el-button--primary)),
:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-tooltip__trigger.el-button) {
  border-color: rgba(255, 255, 255, 0.14) !important;
  color: #d8e3f2 !important;
  background: rgba(31, 31, 31, 0.72) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-button:not(.el-button--primary):hover),
:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-tooltip__trigger.el-button:hover) {
  border-color: rgba(96, 165, 250, 0.38) !important;
  color: #ffffff !important;
  background: rgba(43, 43, 43, 0.92) !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-button--primary) {
  border-color: rgba(37, 99, 235, 0.84) !important;
  color: #ffffff !important;
  background: #2563eb !important;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.18) !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-search .el-input__wrapper) {
  border-color: rgba(96, 165, 250, 0.24) !important;
  background: rgba(15, 23, 42, 0.44) !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.035) !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-search .el-input__wrapper.is-focus),
:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-search .el-input__wrapper:hover) {
  border-color: rgba(96, 165, 250, 0.48) !important;
  box-shadow:
    inset 0 0 0 1px rgba(96, 165, 250, 0.16),
    0 0 0 3px rgba(37, 99, 235, 0.1) !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented) {
  --el-segmented-bg-color: rgba(31, 31, 31, 0.72);
  --el-segmented-item-selected-bg-color: #3b82f6;
  --el-segmented-item-selected-color: #ffffff;
  --el-segmented-item-hover-bg-color: rgba(255, 255, 255, 0.08);
  --el-segmented-item-hover-color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  border-radius: 4px !important;
  background: rgba(31, 31, 31, 0.72) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__group) {
  gap: 2px !important;
  padding: 2px !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__item) {
  border-radius: 3px !important;
  color: #aebdd0 !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__item:hover) {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.08) !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__item.is-selected) {
  color: #ffffff !important;
  background: #3b82f6 !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__item-selected) {
  background: #3b82f6 !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .file-manager:not(.is-app-webview) .platform-section-header__actions .el-segmented__item-label) {
  color: inherit !important;
}

:global(
  .ai-home-page.is-night-mode
    .file-manager:not(.is-app-webview)
    .platform-section-header__actions
    .el-segmented__item.is-selected
    .file-manager__view-option
) {
  color: #ffffff !important;
}

:global(.ai-home-page.is-night-mode .file-manager__table) {
  border-color: rgba(96, 165, 250, 0.2) !important;
  background: rgba(15, 23, 42, 0.24) !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.24) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination.is-inside-table) {
  border-top-color: rgba(148, 163, 184, 0.14) !important;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.08), rgba(15, 23, 42, 0.2)) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination) {
  color: #9fb0c8 !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pagination__total),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pagination__jump),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pagination__goto),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pagination__classifier) {
  color: #9fb0c8 !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-prev),
:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-next),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pager li) {
  color: #b9c7da !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-prev:not(:disabled):hover),
:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-next:not(:disabled):hover),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pager li:hover) {
  color: #ffffff !important;
  background: rgba(255, 255, 255, 0.07) !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .el-pager li.is-active) {
  color: #60a5fa !important;
  font-weight: 800 !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-prev:disabled),
:global(.ai-home-page.is-night-mode .file-manager__pagination .btn-next:disabled) {
  color: #4b5563 !important;
  background: transparent !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .el-select__wrapper) {
  border-color: rgba(255, 255, 255, 0.14) !important;
  color: #d8e3f2 !important;
  background: rgba(31, 31, 31, 0.82) !important;
  box-shadow: none !important;
}

:global(.ai-home-page.is-night-mode .file-manager__pagination .el-select__selected-item),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-select__placeholder),
:global(.ai-home-page.is-night-mode .file-manager__pagination .el-select .el-icon) {
  color: #d8e3f2 !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-search .el-input__wrapper) {
  border: 1px solid rgba(148, 163, 184, 0.22) !important;
  background: rgba(24, 24, 27, 0.72) !important;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-search .el-input__inner),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-search .el-input__prefix),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-search .el-input__suffix) {
  color: #e5e7eb !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action) {
  border-color: rgba(148, 163, 184, 0.24) !important;
  color: #e5e7eb !important;
  background: rgba(24, 24, 27, 0.8) !important;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action span),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action .el-icon) {
  color: inherit !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-toolbar .file-manager__app-action:not(:disabled)) {
  border-color: rgba(96, 165, 250, 0.42) !important;
  color: #ffffff !important;
  background: linear-gradient(180deg, #2563eb, #1d4ed8) !important;
  box-shadow: 0 12px 26px rgba(37, 99, 235, 0.28) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__app-action.is-primary) {
  border-color: rgba(96, 165, 250, 0.42) !important;
  color: #ffffff !important;
  background: linear-gradient(180deg, #2563eb, #1d4ed8) !important;
  box-shadow: 0 12px 26px rgba(37, 99, 235, 0.28) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card) {
  border-color: rgba(148, 163, 184, 0.18) !important;
  background: rgba(15, 15, 17, 0.52) !important;
  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card h2) {
  color: #f3f4f6 !important;
  text-shadow: 0 1px 10px rgba(0, 0, 0, 0.28);
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card__meta),
:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card__meta span) {
  color: #d1d5db !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card__icon) {
  border: 1px solid rgba(148, 163, 184, 0.22) !important;
  color: #dbeafe !important;
  background: rgba(30, 41, 59, 0.88) !important;
  box-shadow:
    0 10px 22px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card__actions .el-button) {
  color: #e5e7eb !important;
  background: rgba(31, 41, 55, 0.82) !important;
}

:global(.ai-home-page.is-app-webview.is-night-mode .file-manager__grid.is-app-card-list .file-card__actions .el-button:hover) {
  color: #ffffff !important;
  background: #2563eb !important;
}

:global(.file-manager-action-popper.el-popper.is-night-mode) {
  --el-dropdown-menuItem-hover-color: #ffffff;
  --el-dropdown-menuItem-hover-fill: rgba(37, 99, 235, 0.24);
  --el-dropdown-menuItem-disabled-color: #6f8298;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.22) !important;
  border-radius: 12px;
  background: rgba(24, 24, 27, 0.96) !important;
  box-shadow:
    0 20px 48px rgba(0, 0, 0, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
  backdrop-filter: blur(18px);
}

:global(.file-manager-action-popper.is-night-mode .el-popper__arrow::before) {
  border-color: rgba(148, 163, 184, 0.22) !important;
  background: rgba(24, 24, 27, 0.96) !important;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu) {
  background: transparent !important;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item) {
  color: #e5e7eb !important;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item .el-icon) {
  color: inherit !important;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled.hover),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled:hover),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled:focus),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled:active),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true']),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true'].hover),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true']:hover),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true']:focus),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true']:active) {
  color: #6f8298 !important;
  background: rgba(24, 24, 27, 0.72) !important;
  cursor: not-allowed;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item.is-disabled .el-icon),
:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item[aria-disabled='true'] .el-icon) {
  color: #52657b !important;
}

:global(.file-manager-action-popper.is-night-mode .el-dropdown-menu__item:hover) {
  color: #ffffff !important;
  background: rgba(37, 99, 235, 0.24) !important;
}

:global(.ai-platform-app-scroll-lock .el-dialog__wrapper:has(.file-manager__edit-dialog)),
:global(.ai-platform-app-scroll-lock .el-overlay-dialog:has(.file-manager__edit-dialog)),
:global(body.ai-platform-keyboard-active .el-overlay-dialog:has(.file-manager__edit-dialog)),
:global(body.ai-platform-keyboard-active .el-dialog__wrapper:has(.file-manager__edit-dialog)) {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}

:global(body.ai-platform-keyboard-active .el-overlay-dialog:has(.file-manager__edit-dialog)),
:global(body.ai-platform-keyboard-active .el-dialog__wrapper:has(.file-manager__edit-dialog)) {
  align-items: flex-start;
  padding-top: max(56px, calc(env(safe-area-inset-top) + 42px));
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog.el-dialog),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog.el-dialog) {
  width: min(360px, calc(100vw - 32px)) !important;
  max-width: calc(100vw - 32px);
  margin: 0 !important;
  overflow: hidden;
  border-radius: 20px;
  box-shadow: 0 22px 54px rgba(15, 23, 42, 0.18);
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__header),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__header) {
  margin-right: 0;
  padding: 18px 18px 8px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__title),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__title) {
  color: #0f172a;
  font-size: 17px;
  font-weight: 800;
  line-height: 24px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__body),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__body) {
  padding: 10px 18px 4px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-form-item),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-form-item) {
  margin-bottom: 12px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-input__wrapper),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-input__wrapper) {
  min-height: 42px;
  border-radius: 12px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__footer),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__footer) {
  padding: 10px 18px 18px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .dialog-footer),
:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__footer),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .dialog-footer),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__footer) {
  display: flex;
  gap: 10px;
}

:global(.ai-platform-app-scroll-lock .file-manager__edit-dialog .el-dialog__footer .el-button),
:global(body.ai-platform-keyboard-active .file-manager__edit-dialog .el-dialog__footer .el-button) {
  min-width: 0;
  height: 40px;
  flex: 1 1 0;
  margin-left: 0;
  border-radius: 12px;
  font-weight: 700;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog.el-dialog),
:global(.file-manager__edit-dialog.el-dialog.is-night-mode) {
  --el-dialog-bg-color: #202124;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  background: #202124 !important;
  background-color: #202124 !important;
  background-image: none !important;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.42),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-dialog__header),
:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-dialog__body),
:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-dialog__footer),
:global(.file-manager__edit-dialog.is-night-mode .el-dialog__header),
:global(.file-manager__edit-dialog.is-night-mode .el-dialog__body),
:global(.file-manager__edit-dialog.is-night-mode .el-dialog__footer) {
  background: #202124 !important;
  background-color: #202124 !important;
  background-image: none !important;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-dialog__title),
:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-form-item__label),
:global(.file-manager__edit-dialog.is-night-mode .el-dialog__title),
:global(.file-manager__edit-dialog.is-night-mode .el-form-item__label) {
  color: #f3f4f6;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-input__wrapper),
:global(.file-manager__edit-dialog.is-night-mode .el-input__wrapper) {
  background: #17181b !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12) inset !important;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-input__inner),
:global(.file-manager__edit-dialog.is-night-mode .el-input__inner) {
  color: #f3f4f6;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-input__count),
:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-input__count-inner),
:global(.file-manager__edit-dialog.is-night-mode .el-input__count),
:global(.file-manager__edit-dialog.is-night-mode .el-input__count-inner) {
  color: #9ca3af !important;
  background: transparent !important;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-button:not(.el-button--primary)),
:global(.file-manager__edit-dialog.is-night-mode .el-button:not(.el-button--primary)) {
  border-color: rgba(255, 255, 255, 0.14) !important;
  color: #d1d5db !important;
  background: #2b2c30 !important;
}

:global(body.ai-platform-night-mode .file-manager__edit-dialog .el-button:not(.el-button--primary):hover),
:global(.file-manager__edit-dialog.is-night-mode .el-button:not(.el-button--primary):hover) {
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: #ffffff !important;
  background: #34363a !important;
}

@media (max-width: 960px) {
  .file-manager {
    padding: 18px;
  }

  .platform-section-header {
    flex-direction: column;

    h1 {
      font-size: 21px;
    }
  }

  .platform-section-header__actions,
  .platform-search {
    width: 100%;
  }
}

@media (max-width: 640px) {
  .file-manager:not(.is-app-webview) .file-manager__grid {
    grid-template-columns: 1fr;
  }

  .file-manager:not(.is-app-webview) .platform-section-header__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .file-manager.is-app-webview .platform-section-header__actions {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
