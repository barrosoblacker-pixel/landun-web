<template>
  <div class="attachment-workbench h-full w-full">
    <el-scrollbar v-if="!isEmpty" class="overflow-auto w-full">
      <section class="attachment-panel">
        <!-- 卡片头部：标题 + 描述 -->
        <div class="attachment-card-header">
          <div class="attachment-card-title">
            <span class="attachment-card-icon">📎</span>
            <div>
              <div class="title">项目附件</div>
              <div class="subtitle">工可批文、施工许可证、施工图批复等法定审批材料</div>
            </div>
          </div>
        </div>

        <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-position="top" class="attach-form">
          <!-- 普通附件类型渲染 -->
          <el-form-item v-for="item in uploadConfigList" :key="item.prop" :prop="item.prop" class="attach-type-card" :data-prop="item.prop">
            <!-- 第一行：左侧类型图标与名字 + 右侧操作按钮 -->
            <!-- 第一行：类型标题 + 状态说明 + 右侧操作按钮 -->
            <div class="card-head-row">
              <div class="attach-type-label">
                <div class="attach-type-icon" :class="item.iconTone">{{ item.glyph }}</div>
                <div class="attach-type-info">
                  <div class="attach-type-head">
                    <span class="attach-type-name">{{ item.labelText }}</span>
                    <span v-if="item.required" class="attach-type-badge required">必填</span>
                    <span v-else class="attach-type-badge optional">选填</span>
                    <span class="attach-type-formats">支持 {{ item.formatsDisplay }}</span>

                    <!-- 挪到这里：紧跟在格式说明后面 -->
                    <span class="attach-type-status-inline">
                      <span class="status-dot" :class="fileListMap[item.prop]?.length ? 'ok' : 'missing'" />
                      <span v-if="fileListMap[item.prop]?.length" class="status-text ok">已上传 {{ fileListMap[item.prop].length }} 个文件</span>
                      <span v-else class="status-text missing">未上传</span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- 右上角按钮 -->
              <div class="attach-type-action">
                <button v-if="!fileListMap[item.prop]?.length && canUpload" type="button" class="btn btn-primary" @click="triggerUpload(item.prop)">
                  + 上传
                </button>
                <button v-if="fileListMap[item.prop]?.length && canUpload" type="button" class="btn btn-outline" @click="triggerUpload(item.prop)">
                  🔄 替换
                </button>
                <button v-if="fileListMap[item.prop]?.length" type="button" class="btn btn-text" @click="previewFirst(item)">📄 预览</button>
              </div>
            </div>
            <!-- 第二行：独占一行的文件展示区 & 拖拽上传框 -->
            <div class="card-content-row">
              <!-- 已上传文件列表（单行占满） -->
              <div v-if="fileListMap[item.prop]?.length" class="file-list-full">
                <div v-for="(file, idx) in fileListMap[item.prop]" :key="file.id || idx" class="file-item-bar">
                  <span class="file-ext-tag">{{ getFileExt(file.fileName) }}</span>
                  <span class="file-name" :title="file.fileName">{{ file.fileName }}</span>
                  <span v-if="file.fileSize" class="file-size">{{ formatSize(file.fileSize) }}</span>
                  <div class="file-actions">
                    <el-icon class="act-icon" title="预览" @click.stop="previewFile(file)"><View /></el-icon>
                    <el-icon class="act-icon" title="下载" @click.stop="downloadFile(file)"><Download /></el-icon>
                    <el-icon v-if="canDelete" class="act-icon del" title="删除" @click.stop="removeFile(item, idx)"><Delete /></el-icon>
                  </div>
                </div>
              </div>

              <!-- 拖拽上传框（独占一行占满） -->
              <div
                v-if="canUpload && (item.limit === 1 || fileListMap[item.prop]?.length < item.limit)"
                class="drop-zone-full"
                :class="{ 'is-dragging': draggingProp === item.prop }"
                @click="triggerUpload(item.prop)"
                @dragenter.prevent="draggingProp = item.prop"
                @dragover.prevent="draggingProp = item.prop"
                @dragleave.prevent="handleDragLeave($event, item.prop)"
                @drop.prevent="handleDrop($event, item.prop)">
                <el-icon size="18" color="#2563eb"><upload-filled /></el-icon>
                <span>{{ getDropZoneText(item) }}</span>
              </div>

              <!-- 隐藏真实上传组件 -->
              <div class="hidden-uploader">
                <FileUpload
                  v-model="fileListMap[item.prop]"
                  :disabled="!canUpload"
                  :showDel="false"
                  :showDownload="false"
                  :showFile="false"
                  :showUploadBtn="false"
                  :showTips="false"
                  :customModule="'PROJECTBASEINFO_FILEUPLOAD'"
                  :nameWidth="400"
                  :org-id="orgId || ''"
                  :project-id="getProjectId()"
                  :limit="item.limit === 1 && fileListMap[item.prop]?.length ? 2 : item.limit"
                  :file-type="item.fileTypeArr"
                  @on-delete="(files) => syncFilesAfterDelete(item, files)"
                  @on-success="(res) => handleUploadSuccess(res, item)" />
              </div>
            </div>
          </el-form-item>

          <!-- 效果图类型单独处理（同样独占一行） -->
          <el-form-item prop="RENDERING" class="attach-type-card" data-prop="RENDERING">
            <div class="card-head-row">
              <div class="attach-type-label">
                <div class="attach-type-icon green">🎨</div>
                <div class="attach-type-info">
                  <div class="attach-type-head">
                    <span class="attach-type-name">效果图</span>
                    <span class="attach-type-badge optional">选填</span>
                    <span class="attach-type-formats">支持 jpg / jpeg / pdf / png / gif / tif / psd / cdr</span>
                  </div>
                  <div class="attach-type-status">
                    <span class="status-dot" :class="renderedImage?.length ? 'ok' : 'missing'" />
                    <span v-if="renderedImage?.length">已上传 {{ renderedImage.length }} 个文件</span>
                    <span v-else>未上传</span>
                  </div>
                </div>
              </div>

              <div class="attach-type-action">
                <button v-if="!renderedImage?.length && canUpload" type="button" class="btn btn-primary" @click="triggerUpload('RENDERING')">
                  + 上传
                </button>
                <button v-if="renderedImage?.length && canUpload" type="button" class="btn btn-outline" @click="triggerUpload('RENDERING')">
                  🔄 替换
                </button>
                <button v-if="renderedImage?.length" type="button" class="btn btn-text" @click="previewRenderedFirst">📄 预览</button>
              </div>
            </div>

            <div class="card-content-row">
              <div v-if="renderedImage?.length" class="file-list-full">
                <div v-for="(file, idx) in renderedImage" :key="file.id || idx" class="file-item-bar">
                  <span class="file-ext-tag">{{ getFileExt(file.fileName) }}</span>
                  <span class="file-name" :title="file.fileName">{{ file.fileName }}</span>
                  <span v-if="file.fileSize" class="file-size">{{ formatSize(file.fileSize) }}</span>
                  <div class="file-actions">
                    <el-icon class="act-icon" title="预览" @click.stop="previewFile(file)"><View /></el-icon>
                    <el-icon class="act-icon" title="下载" @click.stop="downloadFile(file)"><Download /></el-icon>
                    <el-icon v-if="canDelete" class="act-icon del" title="删除" @click.stop="removeRenderedFile(idx)"><Delete /></el-icon>
                  </div>
                </div>
              </div>

              <div
                v-if="canUpload"
                class="drop-zone-full"
                :class="{ 'is-dragging': draggingProp === 'RENDERING' }"
                @click="triggerUpload('RENDERING')"
                @dragenter.prevent="draggingProp = 'RENDERING'"
                @dragover.prevent="draggingProp = 'RENDERING'"
                @dragleave.prevent="handleDragLeave($event, 'RENDERING')"
                @drop.prevent="handleDrop($event, 'RENDERING')">
                <el-icon size="18" color="#2563eb"><upload-filled /></el-icon>
                <span>{{ renderedImage?.length ? '继续添加文件' : '点击上传 或 拖拽文件到此处' }}</span>
              </div>

              <div class="hidden-uploader">
                <FileUpload
                  v-model="renderedImage"
                  :disabled="!canUpload"
                  :showDel="false"
                  :showDownload="false"
                  :showFile="false"
                  :showUploadBtn="false"
                  :showTips="false"
                  :customModule="'PROJECTBASEINFO_FILEUPLOAD'"
                  :nameWidth="400"
                  :org-id="orgId || ''"
                  :project-id="getProjectId()"
                  :limit="999"
                  :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']"
                  @on-success="(res) => handleUploadRendered(res, 'RENDERING')" />
              </div>
            </div>
          </el-form-item>
        </el-form>
      </section>
    </el-scrollbar>
    <el-empty v-else class="scroll-height" description="暂无数据" />
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { Delete, Download, UploadFilled, View } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import { usePermissionStore } from '@/store/permissionStore';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { useAppStore } from '@/store/app';
import { queryProjectFiles, relateProjectFiles } from '@/data/projectInfo/projectBaseInfo';
import { downloadFileByName, pdfViewByType } from '@/utils/utils';
import { previewDocx } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';

const props = defineProps({
  projectId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update']);

const sectionStore = useSectionStore();
const userStore = useUserStore();
const appStore = useAppStore();
const { updateUrlList, updateIsShowViewer } = appStore;
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const { orgId, projectId: identityProjectId } = userIdentity.value;
const { loading, wrapLoading } = useLoading();
const { permissions } = storeToRefs(usePermissionStore());

const fileListMap = reactive({
  workApproval: [],
  constructionList: [],
  approvedConstructionList: [],
  effectList: [],
  RENDERING: [],
});

const uploadConfigList = ref([
  {
    labelText: '工可批文',
    prop: 'workApproval',
    fileType: 'APPROVAL_FILE',
    required: true,
    glyph: '📋',
    iconTone: 'red',
    limit: 1,
    formatsDisplay: 'pdf / jpg / png / gif / tif / psd / cdr',
    fileTypeArr: ['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr'],
  },
  {
    labelText: '施工许可证',
    prop: 'constructionList',
    fileType: 'CONSTRUCT_LICENSE',
    required: false,
    glyph: '🚧',
    iconTone: 'orange',
    limit: 1,
    formatsDisplay: 'pdf / jpg / png / gif / tif / psd / cdr',
    fileTypeArr: ['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr'],
  },
  {
    labelText: '施工图批复',
    prop: 'approvedConstructionList',
    fileType: 'CONSTRUCT_DESIGN_APPROVAL',
    required: false,
    glyph: '🖼️',
    iconTone: 'purple',
    limit: 1,
    formatsDisplay: 'pdf / jpg / png / gif / tif / psd / cdr',
    fileTypeArr: ['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr'],
  },
  {
    labelText: '总平面图',
    prop: 'effectList',
    fileType: 'EFFECT_PIC',
    required: false,
    glyph: '🗺️',
    iconTone: 'blue',
    limit: 1,
    formatsDisplay: 'pdf / jpg / png / gif / tif / psd / cdr',
    fileTypeArr: ['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr'],
  },
]);

const renderedImage = ref([]);
const draggingProp = ref('');
const isEmpty = ref(true);
const form = reactive({
  projectId: '',
  vos: [],
});
const queryProjectId = ref('');

const rules = computed(() => {
  const dynamicRules = {};
  uploadConfigList.value.forEach((item) => {
    if (item.required) {
      dynamicRules[item.prop] = [
        {
          required: true,
          message: `请上传${item.labelText}附件`,
          trigger: 'blur',
        },
      ];
    }
  });
  return dynamicRules;
});

const upsertProjectFileVos = (type, fileIds = []) => {
  const nextFileIds = fileIds.filter(Boolean);
  const existingItemIndex = form.vos.findIndex((item) => item.type === type);

  if (existingItemIndex > -1) {
    form.vos[existingItemIndex].fileIds = nextFileIds;
  } else {
    form.vos.push({ type, fileIds: nextFileIds });
  }
};

const handleUploadSuccess = async (file, item) => {
  form.projectId = currentProjectId.value;
  // 单文件类型在新文件上传成功后再替换关联，避免选择取消或上传失败时丢失旧文件。
  if (item.limit === 1) {
    fileListMap[item.prop] = [file];
    // 上传组件会先回写旧、新文件列表，下一轮更新后再次收敛为新文件，保证替换结果稳定。
    await nextTick();
    fileListMap[item.prop] = [file];
  }
  upsertProjectFileVos(
    item.fileType,
    fileListMap[item.prop].map((currentFile) => currentFile.id)
  );
  await saveFileChanges('upload');
};

const handleUploadRendered = async (file, type) => {
  form.projectId = currentProjectId.value;
  const fileList = renderedImage.value.map((item) => item.id);
  upsertProjectFileVos(type, fileList);
  await saveFileChanges('upload');
};

const handleDeleteRendered = (type, files = renderedImage.value) => {
  form.projectId = currentProjectId.value;
  const fileList = files.map((item) => item.id);
  upsertProjectFileVos(type, fileList);
  saveFileChanges('delete');
};

const saveFileChanges = async (type) => {
  relateProjectFiles(form).then(() => {
    ElMessage.success(type === 'delete' ? '删除成功' : '上传成功');
    emit('update');
  });
};

const getProjectFiles = (id) => {
  wrapLoading(async () => {
    const targetId = id || currentProjectId.value;
    if (!targetId) return;
    const { data } = await queryProjectFiles(targetId);
    handleFileData(Array.isArray(data) ? data : []);
  });
};

const handleFileData = (data) => {
  Object.keys(fileListMap).forEach((key) => (fileListMap[key] = []));
  form.vos = [];
  renderedImage.value = [];
  data.forEach((item) => {
    const configItem = uploadConfigList.value.find((config) => config.fileType === item.type);
    if (configItem && item.files) {
      fileListMap[configItem.prop].push(...item.files);
      form.vos.push({
        type: item.type,
        fileIds: item.files.map((file) => file.id).filter(Boolean),
      });
    } else if (item.type === 'RENDERING' && item.files?.length > 0) {
      renderedImage.value = item.files;
      form.vos.push({
        type: item.type,
        fileIds: item.files.map((file) => file.id).filter(Boolean),
      });
    }
  });
};

const removeFile = async (item, index) => {
  const prop = item.prop;
  fileListMap[prop].splice(index, 1);

  form.projectId = currentProjectId.value;
  const fileIds = fileListMap[prop].map((file) => file.id).filter(Boolean);
  if (fileIds.length) {
    upsertProjectFileVos(item.fileType, fileIds);
  } else {
    form.vos = form.vos.filter((v) => v.type !== item.fileType);
  }
  await saveFileChanges('delete');
};

const removeRenderedFile = async (index) => {
  renderedImage.value.splice(index, 1);
  handleDeleteRendered('RENDERING', renderedImage.value);
};

const syncFilesAfterDelete = (item, files) => {
  fileListMap[item.prop] = files || [];
};

const previewFile = (file) => {
  if (!file?.filePath) return ElMessage.warning('文件不存在或损坏');
  const url = defile(file.filePath);
  const fileType = (url.match(/\.([^.]*)$/)?.[1] || '').toLowerCase();

  if (fileType === 'pdf') {
    pdfViewByType({ file: url, page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(fileType)) {
    updateUrlList([url + '?' + new Date().getTime()]);
    updateIsShowViewer(true);
  } else if (['docx', 'xls', 'xlsx', 'doc', 'pptx', 'ppt'].includes(fileType)) {
    previewDocx(url, file.fileName);
  } else if (['mp4', 'm4v', 'mov'].includes(fileType)) {
    ElMessage.info('视频预览功能待配置');
  } else {
    ElMessage.warning('暂不支持预览');
  }
};

const previewFirst = (item) => {
  const files = fileListMap[item.prop];
  if (files?.length) previewFile(files[0]);
};

const previewRenderedFirst = () => {
  if (renderedImage.value?.length) previewFile(renderedImage.value[0]);
};

const downloadFile = (file) => {
  if (file?.filePath && file?.fileName) {
    downloadFileByName(file.filePath, file.fileName);
  }
};

const getFileExt = (name = '') => {
  const ext = name.split('.').pop()?.toUpperCase() || '';
  return ext.slice(0, 4);
};

const formatSize = (bytes) => {
  if (!bytes) return '';
  const mb = bytes / 1024 / 1024;
  if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${mb.toFixed(1)} MB`;
};

const getProjectId = () => {
  return form.projectId || currentProjectId.value || identityProjectId || '';
};

const canDelete = computed(() => permissions.value?.includes('systemCenter:projectBaseInfo:fileDel'));
const canUpload = computed(() => permissions.value?.includes('systemCenter:projectBaseInfo:fileUpload'));

const currentProjectId = computed(() => props.projectId || queryProjectId.value || sectionProjectId.value);

const getDropZoneText = (item) => {
  const hasFile = Boolean(fileListMap[item.prop]?.length);
  if (!hasFile) return '点击上传 或 拖拽文件到此处';
  return item.limit === 1 ? '点击选择 或 拖拽文件到此处替换' : '继续添加文件';
};

const triggerUpload = async (prop) => {
  await nextTick();
  const row = document.querySelector(`.attach-type-card[data-prop="${prop}"]`);
  const input = row?.querySelector('.el-upload input[type="file"]');
  if (input) {
    input.click();
  }
};

const handleDragLeave = (event, prop) => {
  if (!event.currentTarget.contains(event.relatedTarget)) draggingProp.value = draggingProp.value === prop ? '' : draggingProp.value;
};

const handleDrop = async (event, prop) => {
  draggingProp.value = '';
  const configItem = uploadConfigList.value.find((item) => item.prop === prop);
  const droppedFiles = Array.from(event.dataTransfer?.files || []);
  // 单文件附件一次只接收一个文件，其余类型仍沿用上传组件原有数量校验。
  const files = configItem?.limit === 1 ? droppedFiles.slice(0, 1) : droppedFiles;
  if (!files.length) return;
  await nextTick();
  const row = document.querySelector(`.attach-type-card[data-prop="${prop}"]`);
  const input = row?.querySelector('.el-upload input[type="file"]');
  if (!input) return ElMessage.warning('当前附件暂不可上传');
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

// const triggerBatchUpload = async () => {
//   await nextTick();
//   const firstEmpty = uploadConfigList.value.find((item) => (fileListMap[item.prop]?.length || 0) < item.limit);
//   if (firstEmpty) {
//     await triggerUpload(firstEmpty.prop);
//   } else if (!renderedImage.value?.length) {
//     await triggerUpload('RENDERING');
//   } else {
//     ElMessage.info('所有类型附件均已上传');
//   }
// };

watch(
  () => currentProjectId.value,
  (val) => {
    if (val) {
      isEmpty.value = false;
      queryProjectId.value = val;
      getProjectFiles(val);
    } else {
      isEmpty.value = true;
      Object.keys(fileListMap).forEach((key) => (fileListMap[key] = []));
      renderedImage.value = [];
      form.vos = [];
    }
  },
  { immediate: true, deep: true }
);
</script>

<style scoped lang="scss">
.attachment-workbench {
  min-height: 0;
  background: transparent;

  .attachment-panel {
    background: #ffffff;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    padding: 0;
    overflow: hidden;
  }

  // 卡片头部
  .attachment-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid #f1f5f9;
  }

  .attachment-card-title {
    display: flex;
    align-items: center;
    gap: 10px;

    .attachment-card-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #eff6ff;
      color: #2563eb;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .title {
      font-size: 15px;
      font-weight: 700;
      color: #1f2937;
      line-height: 1.4;
    }

    .subtitle {
      font-size: 12px;
      color: #8c8c8c;
      margin-top: 2px;
    }
  }

  .attachment-card-actions {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  // 全局拖拽区
  .global-dropzone {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 8px;
    margin: 20px;
    padding: 28px 20px;
    border: 2px dashed #cbd5e1;
    border-radius: 12px;
    background: linear-gradient(180deg, #ffffff, #f8fafc);
    text-align: center;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      border-color: #2563eb;
      background: #eff6ff;
    }

    .dropzone-title {
      font-size: 14px;
      color: #4b5563;

      b {
        color: #2563eb;
      }
    }

    .dropzone-hint {
      font-size: 12px;
      color: #8c8c8c;
    }
  }

  // 按钮
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid transparent;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    padding: 7px 14px;
    line-height: 1;

    .el-icon {
      font-size: 14px;
    }
  }

  .btn-primary {
    background: #2563eb;
    color: #ffffff;
    border-color: #2563eb;

    &:hover {
      background: #1d4ed8;
      border-color: #1d4ed8;
    }
  }

  .btn-outline {
    background: #ffffff;
    color: #2563eb;
    border-color: #dbeafe;

    &:hover {
      background: #eff6ff;
    }
  }

  .btn-text {
    background: transparent;
    color: #6b7280;
    border-color: transparent;
    padding: 4px 8px;

    &:hover {
      color: #2563eb;
    }
  }

  // 表单重置
  .attach-form {
    display: block;
    padding: 8px 20px 20px;
  }

  :deep(.attach-type-item) {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    column-gap: 16px;
    align-items: start;
    padding: 16px 0;
    border-bottom: 1px solid #f1f5f9;
    margin-bottom: 0 !important;

    &:last-child {
      border-bottom: none;
    }

    .el-form-item__label {
      width: auto !important;
      text-align: left;
      padding: 0 !important;
      line-height: 1.4;
    }

    .el-form-item__content {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 110px;
      column-gap: 16px;
      align-items: start;
      margin-left: 0 !important;
      min-width: 0;
    }

    .el-form-item__error {
      padding-top: 4px;
      grid-column: 1 / -1;
    }
  }

  // 左侧类型信息
  .attach-type-label {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    column-gap: 12px;
    align-items: start;
  }

  .attach-type-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    background: #eff6ff;
    color: #2563eb;

    &.red {
      background: #fef2f2;
      color: #ef4444;
    }

    &.orange {
      background: #fff7ed;
      color: #f59e0b;
    }

    &.purple {
      background: #faf5ff;
      color: #7c3aed;
    }

    &.blue {
      background: #eff6ff;
      color: #2563eb;
    }

    &.green {
      background: #ecfdf5;
      color: #16a34a;
    }
  }

  .attach-type-info {
    min-width: 0;
  }

  .attach-type-head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .attach-type-name {
    font-size: 14px;
    font-weight: 700;
    color: #1f2937;
  }

  .attach-type-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 999px;
    line-height: 1.4;

    &.required {
      background: #fee2e2;
      color: #dc2626;
    }

    &.optional {
      background: #f3f4f6;
      color: #6b7280;
    }
  }

  .attach-type-formats {
    font-size: 12px;
    color: #8c8c8c;
  }

  .attach-type-status {
    margin-top: 6px;
    font-size: 12px;
    color: #6b7280;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
    display: inline-block;

    &.missing {
      background: #dc2626;
    }
  }

  // 中间内容区：列方向，已上传 Chip 与上传条各自独占一行
  .attach-type-content {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    min-width: 0;
  }

  .file-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 10px 5px 5px;
    border: 1px solid #e5e7eb;
    border-radius: 999px;
    background: #ffffff;
    font-size: 12px;
    color: #4b5563;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;

    &:hover {
      border-color: #93c5fd;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.08);
    }

    .chip-ext {
      width: 22px;
      height: 22px;
      border-radius: 4px;
      background: #eff6ff;
      color: #2563eb;
      font-size: 9px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .chip-name {
      max-width: 220px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .chip-size {
      color: #8c8c8c;
      font-size: 11px;
      flex-shrink: 0;
    }

    .chip-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding-left: 6px;
      border-left: 1px solid #f1f5f9;
    }

    .chip-action {
      font-size: 13px;
      color: #8c8c8c;
      cursor: pointer;
      transition: color 0.15s ease;

      &:hover {
        color: #2563eb;
      }

      &.chip-del:hover {
        color: #dc2626;
      }
    }
  }

  .drop-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    padding: 10px 14px;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
    background: #fafbfc;
    color: #2563eb;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    box-sizing: border-box;

    &:hover {
      border-color: #2563eb;
      background: #eff6ff;
    }

    span {
      white-space: nowrap;
    }
  }

  // 隐藏 FileUpload 的 UI，只保留上传能力
  .hidden-uploader {
    height: 0;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    margin: 0;

    :deep(.el-upload) {
      display: block !important;
    }
  }

  // 右侧操作
  .attach-type-action {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
    min-width: 110px;

    .btn {
      height: 30px;
      padding: 0 12px;
      font-size: 12px;
    }
  }
}

.scroll-height {
  height: calc(100vh - 200px);
  margin: 0 auto;
}

@media (max-width: 900px) {
  .attachment-workbench {
    .attachment-card-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }

    :deep(.attach-type-item) {
      grid-template-columns: 1fr;
      gap: 12px;

      .el-form-item__content {
        grid-template-columns: 1fr;
      }
    }

    .attach-type-action {
      flex-direction: row;
      justify-content: flex-end;
      width: 100%;
    }
  }
}
</style>

<style scoped lang="scss">
.attachment-workbench {
  min-height: 0;
  background: transparent;

  .attachment-panel {
    background: #ffffff;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
    padding: 0;
    overflow: hidden;
  }

  /* 顶部 Header */
  .attachment-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 24px;
    border-bottom: 1px solid #f1f5f9;

    .attachment-card-title {
      display: flex;
      align-items: center;
      gap: 12px;

      .attachment-card-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: #eff6ff;
        color: #2563eb;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }

      .title {
        font-size: 16px;
        font-weight: 700;
        color: #0f172a;
        line-height: 1.3;
      }

      .subtitle {
        font-size: 12px;
        color: #94a3b8;
        margin-top: 2px;
      }
    }
  }

  /* 表单跟外层 */
  .attach-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 24px 24px;
  }

  /* 每一个配置项卡片 */
  :deep(.attach-type-card) {
    display: flex;
    flex-direction: column;
    padding: 16px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #ffffff;
    margin-bottom: 0 !important;
    transition: all 0.2s ease;

    &:hover {
      border-color: #cbd5e1;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }

    .el-form-item__content {
      display: flex !important;
      flex-direction: column;
      width: 100%;
      margin-left: 0 !important;
    }
  }

  /* ------------------- 第一行：类型标题 + 操作按钮 ------------------- */
  /* 第一行顶部样式更新 */
  .card-head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 12px;

    .attach-type-label {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .attach-type-info {
      display: flex;
      align-items: center;
    }

    /* 标题与格式、状态同行排列 */
    .attach-type-head {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .attach-type-name {
      font-size: 14px;
      font-weight: 700;
      color: #1e293b;
    }

    .attach-type-badge {
      font-size: 10px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;

      &.required {
        background: #fef2f2;
        color: #ef4444;
      }
      &.optional {
        background: #f1f5f9;
        color: #64748b;
      }
    }

    .attach-type-formats {
      font-size: 11.5px;
      color: #94a3b8;
    }

    /* 行内内嵌状态提示（跟在格式后面） */
    .attach-type-status-inline {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin-left: 8px;
      padding-left: 10px;
      border-left: 1px solid #e2e8f0; /* 分隔细线 */
      font-size: 11.5px;

      .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;

        &.ok {
          background: #10b981;
        }
        &.missing {
          background: #ef4444;
        }
      }

      .status-text {
        font-weight: 500;
        &.ok {
          color: #10b981;
        }
        &.missing {
          color: #ef4444;
        }
      }
    }
  }

  /* ------------------- 第二行：独占全宽的容器 ------------------- */
  .card-content-row {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  /* 已上传文件条（单行全宽） */
  .file-list-full {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .file-item-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 42px;
    padding: 0 12px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: #f8fafc;
    box-sizing: border-box;
    transition: all 0.15s ease;

    &:hover {
      border-color: #93c5fd;
      background: #ffffff;
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.05);
    }

    .file-ext-tag {
      padding: 2px 6px;
      border-radius: 4px;
      background: #eff6ff;
      color: #2563eb;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      flex-shrink: 0;
    }

    .file-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 500;
      color: #1e293b;
    }

    .file-size {
      font-size: 11px;
      color: #94a3b8;
      flex-shrink: 0;
    }

    .file-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      padding-left: 10px;
      border-left: 1px solid #e2e8f0;
      flex-shrink: 0;

      .act-icon {
        font-size: 14px;
        color: #64748b;
        cursor: pointer;
        padding: 3px;
        border-radius: 4px;
        transition: all 0.15s ease;

        &:hover {
          color: #2563eb;
          background: #eff6ff;
        }

        &.del:hover {
          color: #ef4444;
          background: #fef2f2;
        }
      }
    }
  }

  /* 拖拽上传框（单行全宽占满） */
  .drop-zone-full {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    height: 48px;
    border: 1.5px dashed #cbd5e1;
    border-radius: 6px;
    background: #f8fafc;
    color: #475569;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    box-sizing: border-box;
    transition: all 0.15s ease;

    &:hover {
      border-color: #2563eb;
      background: #eff6ff;
      color: #1d4ed8;
    }

    &.is-dragging {
      border-color: #2563eb;
      background: #dbeafe;
      color: #1d4ed8;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  /* 隐藏文件真实 input */
  .hidden-uploader {
    height: 0;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    margin: 0;
  }
}

.scroll-height {
  height: calc(100vh - 200px);
  margin: 0 auto;
}
</style>
