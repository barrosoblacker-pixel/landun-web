<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { useCssVar } from '@vueuse/core';
import localeZhCN from 'element-plus/es/locale/lang/zh-cn';
import { storeToRefs } from 'pinia';
import { useRequestProvider } from 'vue-request';
import { useRoute } from 'vue-router';

import PdfPreview from './components/biz/PdfPreview.vue';
import LoadingOverlay from './components/biz/LoadingOverlay.vue';
import { appTitle } from './constants/app';
import { RouteProgress } from '@/components/base';
import { useAppStore } from '@/store/app';
import { useUserStore } from './store/userStore';
import { watch } from 'vue';

window.name = 'LANDUN_SYSTEM';
const appStore = useAppStore();
const { initWebSocket } = useUserStore();
const { userAccount, token } = storeToRefs(useUserStore());
const { isShowViewer, urlList, preview, dialogPreviewUrl } = storeToRefs(appStore);
const { updateIsShowViewer, updateUrlList, updateDialogPreviewUrl, updatePreview } = appStore;
const route = useRoute();
useHead({
  title: () => (route.meta.title as string) || appTitle,
});

useRequestProvider({
  cacheTime: 1000 * 60 * 2,
});

const closeViewer = () => {
  updateIsShowViewer(false);
  updateUrlList([]);
};

watch(
  [() => userAccount.value?.id, () => token.value],
  () => {
    if (userAccount.value && token.value) {
      initWebSocket(true);
    }
  },
  { deep: true, immediate: true } // 深度监听，立即执行，使用后置调度器
);

const primaryColor = useCssVar('--el-color-primary');
</script>

<template>
  <el-config-provider :locale="localeZhCN" :message="{ max: 1 }">
    <router-view #default="{ Component }">
      <component :is="Component" />
    </router-view>
    <LoadingOverlay />
    <RouteProgress :color="primaryColor" :stroke-width="2" />
    <el-image-viewer v-if="isShowViewer" @close="closeViewer" :url-list="urlList" />
    <div class="preview-dialog">
      <el-dialog
        id="preview_dialog"
        :show-close="false"
        v-model="preview"
        :before-close="
          () => {
            updateDialogPreviewUrl('');
            updatePreview(false);
          }
        ">
        <PdfPreview v-if="preview" :url="dialogPreviewUrl || ''" :open="preview" />
      </el-dialog>
    </div>
  </el-config-provider>
</template>

<style lang="scss" scoped>
.preview-dialog {
  :deep(.el-overlay) {
    .el-overlay-dialog {
      display: flex;
      align-items: center;
      justify-content: flex-end; // 修改为居中对齐
      width: 100%;

      // height: 100%;
      .el-dialog {
        margin: 0 30px 0 0 !important; // 移除默认边距
        // margin: 0 !important; // 拖动使用
        height: 95vh !important;
        min-width: 700px; // 设置一个合理的最小宽度
        max-width: 800px; // 设置一个合理的最大宽度
        .el-dialog__body {
          padding: 15px;
          height: 100%;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .preview-dialog {
    :deep(.el-overlay) {
      .el-overlay-dialog {
        display: flex;
        align-items: center;
        justify-content: center; // 修改为居中对齐
        width: 100%;

        // height: 100%;
        .el-dialog {
          margin: 0 !important; // 拖动使用
          height: 90vh !important;
          min-width: 90%; // 设置一个合理的最小宽度
          max-width: 100%; // 设置一个合理的最大宽度
          .el-dialog__body {
            padding: 15px;
            height: 100%;
          }
        }
      }
    }
  }
}
</style>
