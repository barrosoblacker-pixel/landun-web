<template>
  <el-dialog
    v-model="visible"
    title="上传文件"
    width="640px"
    append-to-body
    destroy-on-close
    @closed="resetState"
    @keydown.enter.capture.prevent.stop="handleUploadEnter">
    <div class="file-upload-dialog__tabs">
      <button :class="{ 'is-active': uploadMode === 'file' }" type="button" @click="switchMode('file')">
        <el-icon><Document /></el-icon>
        文件
      </button>
      <button :class="{ 'is-active': uploadMode === 'folder' }" type="button" @click="switchMode('folder')">
        <el-icon><Folder /></el-icon>
        文件夹
      </button>
    </div>

    <template v-if="uploadMode === 'file'">
      <div class="file-upload-dialog__label"><span>*</span>上传文件</div>
      <el-upload
        class="file-upload-dialog__drop"
        drag
        multiple
        :accept="uploadAccept"
        :auto-upload="false"
        :file-list="fileList"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove">
        <el-icon class="file-upload-dialog__icon"><UploadFilled /></el-icon>
        <div class="el-upload__text">拖拽文件到此处，或<em>点击选择文件</em></div>
        <template #tip>
          <div class="file-upload-dialog__tip">仅支持上传 doc、docx、pdf、xls、xlsx、txt、csv、ppt 等文档类文件，图片会被过滤。</div>
        </template>
      </el-upload>
    </template>

    <template v-else>
      <input
        ref="folderInputRef"
        class="file-upload-dialog__folder-input"
        type="file"
        webkitdirectory
        directory
        multiple
        @change="handleFolderSelect" />
      <div class="file-upload-dialog__folder-drop" @click="triggerFolderSelect">
        <el-icon class="file-upload-dialog__folder-icon"><Folder /></el-icon>
        <strong>上传文件夹</strong>
        <p>选择文件夹后会自动创建目录层级，仅上传文档类文件，图片和其他不支持格式会自动过滤。</p>
      </div>
      <div class="file-upload-dialog__tip">支持单次批量上传，文件夹中的 doc、docx、pdf、xls、xlsx、txt、csv、ppt 等文档会被保留。</div>
    </template>

    <div v-if="selectedFiles.length" class="file-upload-dialog__list">
      <div v-for="item in selectedFiles" :key="item.uid" class="file-upload-dialog__item">
        <el-icon><Document /></el-icon>
        <div>
          <strong>{{ item.name }}</strong>
          <span>{{ item.relativePath || formatFileSize(item.size) }}</span>
        </div>
        <button type="button" title="移除" @click="removeSelectedFile(item.uid)">
          <el-icon><Delete /></el-icon>
        </button>
      </div>
    </div>

    <div v-if="fileError" class="file-upload-dialog__error">{{ fileError }}</div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="uploading" @click="submitUpload">上传</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Delete, Document, Folder, UploadFilled } from '@element-plus/icons-vue';
import { createFileFolder, uploadFileToManager } from './fileManager.service';

const props = defineProps({
  parentId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['success']);

const visible = ref(false);
const uploading = ref(false);
const uploadMode = ref('file');
const fileList = ref([]);
const folderInputRef = ref();
const selectedFiles = ref([]);
const fileError = ref('');
const allowedFileExts = [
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
const uploadAccept = computed(() => allowedFileExts.map((ext) => `.${ext}`).join(','));

// 打开上传弹窗。
function open() {
  visible.value = true;
}

// 切换普通文件上传/文件夹上传模式，并清空上一模式的选择结果。
function switchMode(mode) {
  if (uploadMode.value === mode) return;
  uploadMode.value = mode;
  clearSelectedFiles();
}

// 处理 Element Plus 上传组件选择文件后的列表同步。
function handleFileChange(_file, files) {
  const normalizedFiles = files.map((file) => normalizeUploadFile(file.raw || file, file.name));
  setSelectedFiles(normalizedFiles);
  fileList.value = selectedFiles.value.map((item) => ({
    name: item.name,
    raw: item.raw,
    uid: item.uid,
    size: item.size,
  }));
}

// 移除单个待上传文件。
function handleFileRemove(file, files) {
  selectedFiles.value = selectedFiles.value.filter((item) => item.uid !== file.uid);
  fileList.value = files;
  if (!selectedFiles.value.length) fileError.value = '请上传文件';
}

// 触发隐藏的文件夹选择 input。
function triggerFolderSelect() {
  folderInputRef.value?.click();
}

// 读取文件夹选择结果并保留相对路径信息。
function handleFolderSelect(event) {
  const files = Array.from(event.target.files || []);
  event.target.value = '';
  setSelectedFiles(files.map((file) => normalizeUploadFile(file, file.webkitRelativePath || file.name)));
}

// 设置待上传文件列表，并过滤不支持的文件类型。
function setSelectedFiles(files) {
  // 文件管理只收文档类文件；图片等素材会在这里统一过滤，避免传到后端后再失败。
  const validFiles = files.filter((file) => isAllowedDocumentFile(file));
  const filteredCount = files.length - validFiles.length;
  selectedFiles.value = dedupeFiles(validFiles);
  if (filteredCount > 0) {
    fileError.value = `已过滤 ${filteredCount} 个非文档类文件，仅支持：${allowedFileExts.map((ext) => `.${ext}`).join('、')}`;
    ElMessage.warning(fileError.value);
  } else if (validFiles.length) {
    fileError.value = '';
  }
}

// 从自定义文件列表中移除文件。
function removeSelectedFile(uid) {
  selectedFiles.value = selectedFiles.value.filter((item) => item.uid !== uid);
  fileList.value = fileList.value.filter((item) => item.uid !== uid);
  if (!selectedFiles.value.length) fileError.value = '请上传文件';
}

// 清空所有待上传文件和错误提示。
function clearSelectedFiles() {
  fileList.value = [];
  selectedFiles.value = [];
  fileError.value = '';
}

// 恢复弹窗初始状态。
function resetState() {
  uploading.value = false;
  uploadMode.value = 'file';
  clearSelectedFiles();
}

// 提交上传，根据当前模式分发到普通文件或文件夹上传流程。
async function submitUpload() {
  if (uploading.value) return;
  if (!selectedFiles.value.length) {
    fileError.value = uploadMode.value === 'folder' ? '请选择包含文档类文件的文件夹' : '请上传文件';
    return;
  }
  uploading.value = true;
  try {
    if (uploadMode.value === 'folder') {
      await uploadFolderFiles();
    } else {
      await uploadPlainFiles();
    }
    ElMessage.success('上传成功');
    visible.value = false;
    emit('success');
  } catch (error) {
    ElMessage.error(error?.message || '上传失败');
  } finally {
    uploading.value = false;
  }
}

// 回车触发上传；未选择文件时只给出提示。
function handleUploadEnter() {
  if (selectedFiles.value.length) {
    submitUpload();
    return;
  }
  fileError.value = uploadMode.value === 'folder' ? '请选择包含文档类文件的文件夹' : '请上传文件';
}

// 上传普通文件列表到当前目录。
async function uploadPlainFiles() {
  for (const item of selectedFiles.value) {
    await uploadFileToManager({
      file: item.raw,
      parentId: props.parentId,
      relativePath: item.relativePath,
    });
  }
}

// 上传文件夹内的文件，并保持原目录结构。
async function uploadFolderFiles() {
  // 文件夹上传需要先逐级创建目录，再把每个文件上传到对应的最终 parent_id。
  const folderIdCache = new Map();
  for (const item of selectedFiles.value) {
    const parentId = await ensureFolderPath(item.folderParts, folderIdCache);
    await uploadFileToManager({
      file: item.raw,
      parentId,
      relativePath: item.relativePath,
    });
  }
}

// 确保文件所在目录链已创建，返回最终父目录 ID。
async function ensureFolderPath(folderParts, folderIdCache) {
  // 使用 pathKey 缓存同一路径的目录 ID，避免同一文件夹下多文件重复创建目录。
  let parentId = props.parentId || '';
  let pathKey = '';
  for (const folderName of folderParts) {
    pathKey = pathKey ? `${pathKey}/${folderName}` : folderName;
    if (!folderIdCache.has(pathKey)) {
      const result = await createFileFolder({
        name: folderName,
        parentId,
      });
      const folderId = getCreatedFolderId(result);
      if (!folderId) {
        throw new Error(`文件夹「${folderName}」创建后未返回目录 ID，无法保留文件夹层级`);
      }
      folderIdCache.set(pathKey, folderId);
    }
    parentId = folderIdCache.get(pathKey) || parentId;
  }
  return parentId;
}

// 从后端创建目录响应中提取文件夹 ID。
function getCreatedFolderId(result) {
  const data = result?.data || result?.rows || result;
  return String(findFolderId(data) || '');
}

// 递归查找创建文件夹接口返回中的目录 ID，兼容不同字段命名和嵌套结构。
function findFolderId(value) {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (Array.isArray(value)) {
    for (const item of value) {
      const id = findFolderId(item);
      if (id) return id;
    }
    return '';
  }
  if (typeof value !== 'object') return '';

  const directId = value.id || value.file_id || value.fileId || value.folder_id || value.folderId || value.uuid || value.key;
  if (directId) return directId;

  for (const key of ['data', 'rows', 'record', 'item', 'file', 'folder', 'result']) {
    const id = findFolderId(value[key]);
    if (id) return id;
  }
  return '';
}

// 将浏览器 File 对象归一为上传列表项。
function normalizeUploadFile(file, relativePath) {
  // webkitRelativePath 只在文件夹上传时存在，归一后可同时服务普通文件和目录文件。
  const cleanPath = String(relativePath || file.name || '').replace(/\\/g, '/');
  const pathParts = cleanPath.split('/').filter(Boolean);
  const name = pathParts.at(-1) || file.name || '';
  return {
    uid: `${cleanPath}-${file.size}-${file.lastModified}`,
    raw: file,
    name,
    size: file.size || 0,
    relativePath: pathParts.length > 1 ? cleanPath : '',
    folderParts: pathParts.slice(0, -1),
  };
}

// 按 uid 去重，避免重复选择同一个文件。
function dedupeFiles(files) {
  const cache = new Map();
  files.forEach((file) => {
    cache.set(file.uid, file);
  });
  return Array.from(cache.values());
}

// 校验文件是否属于文件管理允许的文档类型。
function isAllowedDocumentFile(file) {
  const ext = String(file?.name || '')
    .split('.')
    .pop()
    ?.toLowerCase();
  return allowedFileExts.includes(ext || '');
}

// 格式化文件大小。
function formatFileSize(size) {
  if (!size) return '0 B';
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
  if (size >= 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${size} B`;
}

defineExpose({
  open,
});
</script>

<style scoped lang="scss">
.file-upload-dialog__tabs {
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  margin-bottom: 10px;
  border-radius: 8px;
  background: #f3f4f6;

  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 6px;
    color: #1f2937;
    background: transparent;
    cursor: pointer;

    &.is-active {
      background: #fff;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
    }
  }
}

.file-upload-dialog__drop {
  :deep(.el-upload-dragger) {
    border-radius: 8px;
    background: #f8fafc;
  }
}

.file-upload-dialog__label {
  margin-bottom: 8px;
  color: #334155;
  font-size: 14px;
  font-weight: 600;

  span {
    margin-right: 4px;
    color: #f56c6c;
  }
}

.file-upload-dialog__folder-input {
  display: none;
}

.file-upload-dialog__folder-drop {
  display: flex;
  min-height: 210px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28px;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  text-align: center;
  cursor: pointer;

  strong {
    margin-top: 14px;
    color: #334155;
    font-size: 16px;
    font-weight: 600;
  }

  p {
    max-width: 420px;
    margin: 12px 0 0;
    line-height: 1.7;
  }
}

.file-upload-dialog__folder-icon,
.file-upload-dialog__icon {
  color: #1f2937;
  font-size: 42px;
}

.file-upload-dialog__tip {
  margin-top: 8px;
  color: #94a3b8;
  font-size: 12px;
}

.file-upload-dialog__list {
  max-height: 190px;
  margin-top: 14px;
  overflow-y: auto;
}

.file-upload-dialog__item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 42px;
  padding: 8px 2px;
  color: #64748b;

  > .el-icon {
    flex: 0 0 auto;
    color: #64748b;
    font-size: 24px;
  }

  div {
    min-width: 0;
    flex: 1;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: #1f2937;
    font-size: 13px;
    font-weight: 600;
  }

  span {
    margin-top: 2px;
    font-size: 12px;
  }

  button {
    display: inline-grid;
    width: 28px;
    height: 28px;
    place-items: center;
    border: 0;
    color: #64748b;
    background: transparent;
    cursor: pointer;

    &:hover {
      color: #ef4444;
    }
  }
}

.file-upload-dialog__error {
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
}
</style>
