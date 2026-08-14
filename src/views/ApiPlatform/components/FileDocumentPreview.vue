<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title || '文件预览'"
    width="min(1440px, 96vw)"
    append-to-body
    destroy-on-close
    class="file-document-preview">
    <template #header>
      <div class="file-document-preview__header">
        <span class="file-document-preview__title">{{ title || '文件预览' }}</span>
        <div class="file-document-preview__actions">
          <el-button class="file-document-preview__download" :icon="Download" text :disabled="!url" @click="downloadCurrentFile"> 下载 </el-button>
          <el-button :icon="Printer" text :disabled="!url" @click="printCurrentFile">打印</el-button>
        </div>
      </div>
    </template>
    <div class="file-document-preview__body">
      <div v-if="isDocxPreview" v-loading="docxLoading" class="file-document-preview__docx-wrap">
        <div v-show="!docxError" ref="docxPreviewRef" class="file-document-preview__docx" />
        <el-empty v-if="docxError" :description="docxError" />
      </div>
      <div v-else-if="isHtmlPreview" v-loading="htmlLoading" class="file-document-preview__html-wrap">
        <iframe
          v-if="htmlPreviewSrcdoc && !htmlError"
          sandbox=""
          referrerpolicy="no-referrer"
          :srcdoc="htmlPreviewSrcdoc"
          :title="title || 'HTML preview'" />
        <el-empty v-if="htmlError" :description="htmlError" />
      </div>
      <DocumentEditor
        v-else-if="isOffice && url"
        :key="editorKey"
        id="apiPlatformDocEditor"
        :documentServerUrl="documentServerUrl"
        :config="officeConfig"
        :onLoadComponentError="handleOfficeLoadError" />
      <iframe v-else-if="url" :src="url" :title="title || '文件预览'" />
      <el-empty v-else description="暂无可预览内容" />
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { Download, Printer } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { DocumentEditor } from '@onlyoffice/document-editor-vue';
import { renderAsync } from 'docx-preview';
import { useUserStore } from '@/store/userStore';
import { getDocTypeByExtension } from '@/components/biz/OnlyOfficeEditor/file';

const userStore = useUserStore();
const { token, userIdentity } = storeToRefs(userStore);

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  url: {
    type: String,
    default: '',
  },
  fileType: {
    type: String,
    default: '',
  },
  isOffice: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:visible']);

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value),
});

const normalizedFileType = computed(() => props.fileType.toLowerCase().replace(/^\./, '') || 'docx');
const isDocxPreview = computed(() => props.isOffice && normalizedFileType.value === 'docx' && Boolean(props.url));
const isHtmlPreview = computed(() => ['html', 'htm'].includes(normalizedFileType.value) && Boolean(props.url));
const editorKey = computed(() => `apiPlatform_${normalizedFileType.value}_${hashString(props.url)}`);
const documentServerUrl = `${import.meta.env.VITE_SERVICE_API}/office/`;
const docxLoading = ref(false);
const docxError = ref('');
const docxPreviewRef = ref();
const htmlLoading = ref(false);
const htmlError = ref('');
const htmlPreviewSrcdoc = ref('');
// Office 文件默认交给 OnlyOffice；docx 另走 docx-preview，可在移动端/内网预览服务不可用时更稳。
const officeConfig = computed(() => ({
  type: 'desktop',
  width: '100%',
  height: '100%',
  documentType: getDocTypeByExtension(normalizedFileType.value),
  document: {
    fileType: normalizedFileType.value,
    key: editorKey.value,
    title: props.title || '文件预览',
    url: props.url,
    permissions: {
      chat: false,
      comment: false,
      copy: true,
      download: false,
      edit: false,
      fillForms: false,
      print: false,
      review: false,
    },
  },
  editorConfig: {
    lang: 'zh-CN',
    mode: 'view',
    customization: {
      about: false,
      compactFooter: true,
      compactToolbar: true,
      feedback: false,
      help: false,
      hideRightMenu: true,
      toolbarNoClose: true,
    },
    user: {
      id: userIdentity.value?.id || '',
      name: userIdentity.value?.name || '',
    },
  },
}));

function handleOfficeLoadError(errorCode) {
  console.error('ApiPlatform OnlyOffice load error:', errorCode);
}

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
    link.download = props.title || `download.${normalizedFileType.value || 'file'}`;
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
  if (!props.url) return;
  if (isDocxPreview.value && docxPreviewRef.value) {
    printHtmlContent(docxPreviewRef.value.outerHTML);
    return;
  }
  window.print();
}

function printHtmlContent(content) {
  const iframe = document.createElement('iframe');
  iframe.className = 'file-document-preview__print-frame';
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
        <title>${escapeHtml(props.title || '文件预览')}</title>
        ${collectPrintableStyles()}
        <style>
          body { margin: 0; background: #e5e7eb; }
          .file-document-preview__docx { min-height: 100%; padding: 24px 0; }
          .docx-wrapper { padding: 24px 0 !important; background: #e5e7eb !important; }
          .docx { margin-bottom: 16px !important; box-shadow: none !important; }
          @media print {
            body, .docx-wrapper { background: #fff !important; }
            .file-document-preview__docx, .docx-wrapper { padding: 0 !important; }
          }
        </style>
      </head>
      <body>
        ${content}
      </body>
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

async function loadDocxPreview() {
  // 每次打开都重新拉取 blob，避免预览同名不同 URL 文件时复用旧 DOM。
  if (!dialogVisible.value || !isDocxPreview.value) return;
  await nextTick();
  if (!docxPreviewRef.value) return;
  docxLoading.value = true;
  docxError.value = '';
  docxPreviewRef.value.innerHTML = '';
  try {
    const response = await fetch(props.url, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`DOCX preview failed: ${response.status}`);
    const blob = await response.blob();
    await renderAsync(blob, docxPreviewRef.value, docxPreviewRef.value, {
      className: 'api-platform-docx',
      ignoreFonts: false,
      ignoreHeight: false,
      ignoreWidth: false,
      inWrapper: true,
    });
  } catch (error) {
    console.error('loadDocxPreview:', error);
    docxError.value = 'DOCX 文档预览失败';
  } finally {
    docxLoading.value = false;
  }
}

async function loadHtmlPreview() {
  // HTML 附件只放进 sandbox iframe，禁止脚本、表单和顶层跳转，避免把用户文件当作页面代码执行。
  if (!dialogVisible.value || !isHtmlPreview.value) return;
  htmlLoading.value = true;
  htmlError.value = '';
  htmlPreviewSrcdoc.value = '';
  try {
    const response = await fetch(props.url, {
      headers: token.value ? { Authorization: token.value } : {},
    });
    if (!response.ok) throw new Error(`HTML preview failed: ${response.status}`);
    htmlPreviewSrcdoc.value = buildSafeHtmlPreview(await response.text());
  } catch (error) {
    console.error('loadHtmlPreview:', error);
    htmlError.value = 'HTML 文件预览失败';
  } finally {
    htmlLoading.value = false;
  }
}

function buildSafeHtmlPreview(content) {
  const html = String(content || '');
  const safeMeta = `<meta http-equiv="Content-Security-Policy" content="default-src http: https: data: blob:; script-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'">`;
  if (/<head[\s>]/i.test(html)) {
    return html.replace(/<head([^>]*)>/i, `<head$1>${safeMeta}`);
  }
  if (/<html[\s>]/i.test(html)) {
    return html.replace(/<html([^>]*)>/i, `<html$1><head>${safeMeta}</head>`);
  }
  return `<!doctype html><html><head>${safeMeta}</head><body><pre>${escapeHtml(html)}</pre></body></html>`;
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

watch(
  () => [dialogVisible.value, props.url, normalizedFileType.value],
  () => {
    if (isDocxPreview.value) {
      loadDocxPreview();
    } else if (isHtmlPreview.value) {
      loadHtmlPreview();
    } else {
      docxError.value = '';
      htmlError.value = '';
      htmlPreviewSrcdoc.value = '';
      if (docxPreviewRef.value) docxPreviewRef.value.innerHTML = '';
    }
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.file-document-preview__body {
  height: min(86vh, 900px);
  overflow: hidden;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 10px;
  background: #f8fafc;
}

:global(.file-document-preview.el-dialog) {
  margin-top: 3vh !important;
}

:global(.file-document-preview .el-dialog__header) {
  padding: 12px 18px 8px;
}

.file-document-preview__header {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-right: 34px;
}

.file-document-preview__title {
  overflow: hidden;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-document-preview__actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
}

.file-document-preview__actions :deep(.el-button) {
  margin-left: 0;
  padding: 4px 8px;
}

.file-document-preview__download {
  flex: 0 0 auto;
}

:global(.file-document-preview .el-dialog__body) {
  padding: 8px 14px 14px;
}

.file-document-preview__body iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  background: #fff;
}

.file-document-preview__docx-wrap {
  height: 100%;
  overflow: auto;
  background: #e5e7eb;
}

.file-document-preview__html-wrap {
  height: 100%;
  overflow: hidden;
  background: #fff;
}

.file-document-preview__docx {
  min-height: 100%;
  padding: 24px 0;
}

.file-document-preview__docx :deep(.docx-wrapper) {
  padding: 24px 0;
  background: #e5e7eb;
}

.file-document-preview__docx :deep(.docx) {
  margin-bottom: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
}

.file-document-preview__body :deep(#apiPlatformDocEditor) {
  width: 100%;
  height: 100%;
}

:global(.file-document-preview__print-frame) {
  position: fixed;
  right: 0;
  bottom: 0;
  width: 0;
  height: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}
</style>
