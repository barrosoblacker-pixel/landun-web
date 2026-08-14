<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title || 'Markdown 预览'"
    width="min(1440px, 96vw)"
    append-to-body
    destroy-on-close
    class="markdown-document-preview">
    <template #header>
      <div class="markdown-document-preview__header">
        <span class="markdown-document-preview__title">{{ title || 'Markdown 预览' }}</span>
        <div class="markdown-document-preview__actions">
          <el-button class="markdown-document-preview__download" :icon="Download" text :disabled="!url" @click="downloadCurrentFile">
            下载
          </el-button>
          <el-button :icon="Printer" text :disabled="!content" @click="printCurrentFile">打印</el-button>
        </div>
      </div>
    </template>
    <div v-loading="loading" class="markdown-document-preview__body">
      <XMarkdown v-if="content" ref="markdownContentRef" allow-html :markdown="content" class="markdown-document-preview__content" />
      <el-empty v-else-if="!loading" description="暂无可预览内容" />
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Download, Printer } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';

const userStore = useUserStore();
const { token } = storeToRefs(userStore);

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  content: {
    type: String,
    default: '',
  },
  url: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:visible']);

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

const markdownContentRef = ref();

async function downloadCurrentFile() {
  if (!props.url) return;
  try {
    const response = await fetch(props.url, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = props.title || 'download.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch (error) {
    console.error('downloadCurrentFile:', error);
    ElMessage.error('文件下载失败');
  }
}

function printCurrentFile() {
  if (!props.content) return;
  const html = markdownContentRef.value?.$el?.outerHTML || `<pre>${escapeHtml(props.content)}</pre>`;
  printHtmlContent(html);
}

function printHtmlContent(content) {
  const iframe = document.createElement('iframe');
  iframe.className = 'markdown-document-preview__print-frame';
  document.body.appendChild(iframe);

  const printDocument = iframe.contentDocument || iframe.contentWindow?.document;
  const printWindow = iframe.contentWindow;
  if (!printDocument || !printWindow) {
    iframe.remove();
    ElMessage.error('无法打开打印面板');
    return;
  }
  printDocument.open();
  printDocument.write(`
    <!doctype html>
    <html>
      <head>
        <title>${escapeHtml(props.title || 'Markdown 预览')}</title>
        ${collectPrintableStyles()}
        <style>
          body { margin: 0; padding: 32px; background: #fff; color: #1f2937; }
          .markdown-document-preview__content { max-width: 1080px; margin: 0 auto; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${content}</body>
    </html>
  `);
  printDocument.close();
  window.setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    window.setTimeout(() => iframe.remove(), 300);
  }, 300);
}

function collectPrintableStyles() {
  return Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
    .map((node) => node.outerHTML)
    .join('\n');
}

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
</script>

<style scoped lang="scss">
:global(.markdown-document-preview .markdown-document-preview__body) {
  height: min(86vh, 900px);
  overflow: auto;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 10px;
  background: #f8fafc;
}

:global(.markdown-document-preview.el-dialog) {
  margin-top: 3vh !important;
}

:global(.markdown-document-preview .el-dialog__header) {
  padding: 12px 18px 8px;
}

:global(.markdown-document-preview .el-dialog__body) {
  padding: 8px 14px 14px;
}

:global(.markdown-document-preview .markdown-document-preview__header) {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-right: 34px;
}

:global(.markdown-document-preview .markdown-document-preview__title) {
  display: block;
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.markdown-document-preview .markdown-document-preview__actions) {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

:global(.markdown-document-preview .markdown-document-preview__actions .el-button) {
  margin-left: 0;
  padding: 4px 8px;
}

:global(.markdown-document-preview .markdown-document-preview__download) {
  flex: 0 0 auto;
}

:global(.markdown-document-preview .markdown-document-preview__content) {
  display: block;
  min-height: 100%;
  padding: 24px;
  background: #ffffff;
}

:global(.markdown-document-preview .markdown-document-preview__content .elx-xmarkdown-container) {
  padding: 0;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.75;
}

:global(.markdown-document-preview .markdown-document-preview__content table) {
  display: block;
  overflow-x: auto;
}

:global(.markdown-document-preview .markdown-document-preview__content pre) {
  overflow-x: auto;
}

:global(.markdown-document-preview__print-frame) {
  position: fixed;
  right: 0;
  bottom: 0;
  width: 0;
  height: 0;
  border: 0;
}
</style>
