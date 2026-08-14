<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { onMounted, ref } from 'vue';

import { defile } from '@/utils/jsencrypt';

interface Props {
  url: string; // pdf文件地址
  open: boolean;
}
const props = defineProps<Props>();
const pdfUrl = ref(''); // pdf文件地址
const iframeRef = ref();
const apiEnv = import.meta.env.VITE_SERVICE_API;
const baseUrl = `${apiEnv}/preview/web/viewer.html?file=`;

onMounted(() => {
  if (props.open && props.url) {
    if ((defile(props.url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
      pdfUrl.value = baseUrl + defile(props.url);
    } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(props.url).match(/\.([^.]*)$/)?.[1] || '')) {
      iframeRef.value.srcdoc = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                      <title>Dynamic Image Preview</title>
                      <style>
                        body { margin: 0; padding: 0; display: flex; height: 100%; justify-content: center; align-items: center; }
                        html{height: 100%;width: 100%;}
                        img { max-width: 100%; max-height: 100%; }
                      </style>
                    </head>
                    <body>
                      <img src="${defile(props.url)}" alt="Dynamic Preview Image">
                    </body>
                    </html>`;
    } else ElMessage.warning('暂不支持预览');
  }
});
</script>

<template>
  <div class="container w-full h-full">
    <iframe v-if="pdfUrl" ref="iframeRef" :src="pdfUrl" sandbox="allow-scripts allow-same-origin" style="width: 100%; height: 100%"></iframe>
    <el-empty class="w-full h-full" v-else />
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  overflow: auto hidden;
}

.empty {
  width: 100%;
  height: 100%;
  text-align: center;
  font-size: 20px;
  color: #ccc;
}
</style>
