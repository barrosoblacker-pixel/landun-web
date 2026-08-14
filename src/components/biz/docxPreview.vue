<template>
  <div class="docxPreview">
    <OnlyOfficeEditor ref="OnlyOfficeEditorRef" />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { defile } from '@/utils/jsencrypt';
import OnlyOfficeEditor from './OnlyOfficeEditor/OnlyOfficeEditor.vue';
import { getDocTypeByExtension } from './OnlyOfficeEditor/file';
const OnlyOfficeEditorRef = ref(null);

onMounted(() => {
  window.name = 'DOCX_PREVIEW';
  const urlParams = new URLSearchParams(window.location.search);
  let filePath = urlParams.get('filePath') || null;
  let title = urlParams.get('fileName') || '预览';
  let fileType = (defile(filePath).match(/\.([^.]*)$/)?.[1] || '').toLowerCase();
  let documentType = getDocTypeByExtension(fileType);
  OnlyOfficeEditorRef.value.initDocxConfig({ model: 'view', fileInfo: { filePath }, title, documentType, fileType });
});
</script>
<style lang="scss" scoped>
.docxPreview {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 0 10px 15px;
}
</style>
