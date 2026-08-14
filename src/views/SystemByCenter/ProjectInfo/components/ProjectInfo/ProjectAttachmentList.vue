<template>
  <section class="panel project-attachment-list">
    <div class="base-info-card-head attachment-list-head">
      <div class="base-info-card-title">
        <span class="base-info-icon purple">📎</span>
        <strong>项目附件</strong>
      </div>
      <button v-if="showUpload" class="ghost-btn primary" type="button" @click="emit('upload')">+ 上传附件</button>
    </div>

    <div v-if="attachmentRows.length" class="attachment-list-body">
      <article v-for="file in visibleRows" :key="file.id || `${file.type}-${file.fileName}`" class="attachment-row" :class="{ active: file.active }">
        <span class="attachment-ext" :class="file.tone">{{ file.ext }}</span>
        <div class="attachment-main">
          <strong :title="file.fileName">{{ file.fileName }}</strong>
          <p>{{ file.meta }}</p>
        </div>
        <span class="type-tag" :class="file.tagTone">{{ file.typeLabel }}</span>
        <div class="attachment-actions">
          <button class="ghost-btn" type="button" @click="previewFile(file)">👁 预览</button>
          <button class="ghost-btn" type="button" @click="downloadFile(file)">📥 下载</button>
        </div>
      </article>
    </div>
    <el-empty v-else :image-size="90" description="暂无附件" />
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';
import { fileTypeLabels } from './ProjectWorkbenchConstants';
import './ProjectAttachmentList.scss';

const props = defineProps({
  files: {
    type: Array,
    default: () => [],
  },
  limit: {
    type: Number,
    default: 0,
  },
  showUpload: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['upload']);

const display = (value) => {
  if (value === undefined || value === null || value === '') return '-';
  return value;
};

const getFileName = (name = '') => (name.lastIndexOf('/') > -1 ? name.slice(name.lastIndexOf('/') + 1) : name);
const getExt = (file = {}) =>
  (
    file.ext ||
    getFileName(file.fileName || file.filePath || '')
      .split('.')
      .pop() ||
    'FILE'
  ).toUpperCase();

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const getTone = (ext) => {
  if (['PDF'].includes(ext)) return 'red';
  if (['DOC', 'DOCX'].includes(ext)) return 'blue';
  if (['XLS', 'XLSX'].includes(ext)) return 'green';
  if (['JPG', 'JPEG', 'PNG', 'GIF', 'TIF'].includes(ext)) return 'purple';
  return 'gray';
};

const getTagTone = (type) => (['EFFECT_PIC', 'RENDERING'].includes(type) ? 'green' : 'blue');

const attachmentRows = computed(() => {
  return props.files.flatMap((group, groupIndex) => {
    const files = Array.isArray(group.files) ? group.files : [];
    return files.map((file, fileIndex) => {
      const ext = getExt(file);
      const uploader = file.createBy?.name || file.createByName || file.createName || file.createBy || '系统';
      return {
        ...file,
        ext,
        tone: getTone(ext),
        type: group.type,
        typeLabel: fileTypeLabels[group.type] || group.type || '附件',
        tagTone: getTagTone(group.type),
        fileName: getFileName(file.fileName || file.filePath || '未命名附件'),
        meta: `${formatDate(file.createTime)} · ${display(uploader)} 上传`,
        active: groupIndex === 0 && fileIndex === 1,
      };
    });
  });
});

const visibleRows = computed(() => (props.limit > 0 ? attachmentRows.value.slice(0, props.limit) : attachmentRows.value));

const previewFile = (file) => {
  handlePreview(file.filePath || file.fileUrl || '', file.fileName);
};

const downloadFile = (file) => {
  downloadFileByName(file.filePath || file.fileUrl || '', file.fileName);
};
</script>
