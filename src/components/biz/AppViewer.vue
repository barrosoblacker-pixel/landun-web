<template>
  <div class="h-full" :style="{ width: autoWidth ? 'auto' : '100%' }">
    <el-button v-if="viewerType === 'button'" link type="primary" @click="() => showViewer()" :disabled="props.disabled">{{ text }}</el-button>
    <div class="image__preview" v-else-if="viewerType === 'picture'">
      <el-image
        v-for="(item, index) in EpFileList"
        :key="item?.url"
        style="width: 100px; height: 100px"
        :src="defile(item.url)"
        :zoom-rate="1.2"
        :max-scale="7"
        :min-scale="0.2"
        :preview-src-list="EpFileList.map((item) => defile(item.url))"
        show-progress
        :initial-index="index"
        fit="cover" />
    </div>
    <ul class="file__preview" v-else-if="viewerType === 'file'">
      <li v-for="item in EpFileList" :key="item.url" class="w-full border-1 border-[#FAFBFB] rounded-5px bg-[#FAFBFB] p-10px">
        <div class="flex items-center justify-between gap-x-10px">
          <div v-if="getFileIcon(defile(item?.url))" class="flex-1 flex items-center gap-x-5px">
            <img :src="getFileIcon(defile(item.url)) || ''" alt="" />
            <span class="flex-1 truncate">{{ item.fileName ?? '-' }}</span>
          </div>
          <div>
            <el-button link :type="'primary'" @click="() => showViewer(item?.url)">{{ text }}</el-button>
          </div>
        </div>
      </li>
    </ul>
    <div class="cursor-pointer" v-else-if="viewerType === 'custom'" @click="() => showViewer()">
      <slot name="custom" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { useAppStore } from '@/store/app';
import { defile } from '@/utils/jsencrypt';
import { computed, reactive } from 'vue';
import { getFileExtension } from '@/utils/utils';
import pdfIcon from '@/assets/icons/pdfIcon.svg?url';
import docIcon from '@/assets/icons/docIcon.svg?url';
import xlsxIcon from '@/assets/icons/xlsxIcon.svg';
import picIcon from '@/assets/icons/picIcon.svg?url';
import videoIcon from '@/assets/icons/videoIcon.svg?url';
import { previewDocx } from '@/utils/file';
type ViewerTypeEp = 'button' | 'custom' | 'picture' | 'video' | 'file';
const appStore = useAppStore();
const { updateIsShowViewer, updateUrlList, updatePreview, updateDialogPreviewUrl } = appStore;
const props = withDefaults(
  defineProps<{
    fileUrl?: string;
    disabled?: boolean;
    viewerType?: ViewerTypeEp;
    text?: string;
    fileList?: UploadList[];
    autoWidth?: boolean;
    fileName?: string;
  }>(),
  {
    fileUrl: '',
    disabled: false,
    viewerType: 'button',
    text: '预览',
    autoWidth: false,
    fileName: '预览',
  }
);

let iconMap = {
  PDF: pdfIcon,
  DOCX: docIcon,
  DOC: docIcon,
  XLSX: xlsxIcon,
  XLS: xlsxIcon,
  PNG: picIcon,
  JPG: picIcon,
  JPEG: picIcon,
  MP4: videoIcon,
  GIF: picIcon,
};

type IconType = 'PDF' | 'DOCX' | 'XLSX' | 'XLS' | 'DOC' | 'MP4';
function getFileIcon(path?: string) {
  if (path) {
    let type = getFileExtension(path);
    return type ? iconMap[type.toUpperCase() as IconType] || null : null;
  }

  return null;
}

const pictureType = reactive(['jpg', 'jpeg', 'png']); // 'gif', 'tif',

const EpFileList = computed(() => {
  const newList = props.fileList?.reduce(
    (acc, prev) => {
      if (props.viewerType === 'picture') {
        if (pictureType.includes(getFileExtension(defile(prev?.filePath ?? '')) ?? '')) {
          acc.push({ fileName: prev?.fileName ?? '', url: prev?.filePath ?? '' });
        }
      } else if (props.viewerType === 'file') {
        acc.push({ fileName: prev?.fileName ?? '', url: prev?.filePath ?? '' });
      }
      return acc ?? [];
    },
    [] as { fileName: string; url: string }[]
  );
  return newList ?? [];
});
const showViewer = (url?: string) => {
  const _url = url ?? props.fileUrl;
  if (!defile(_url)) return ElMessage.warning('文件不存在或损坏');
  if ((defile(_url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    updateDialogPreviewUrl(_url);
    updatePreview(true);
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(_url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(_url)]);
    updateIsShowViewer(true);
  } else if ((defile(_url).match(/\.([^.]*)$/)?.[1] || '') === 'docx') {
    previewDocx(_url || '', props?.fileName);
  } else ElMessage.warning('暂不支持预览');
};
</script>
<style scoped lang="scss">
.image__preview {
  cursor: pointer;
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  flex-shrink: 0;
  gap: 3px;
  width: 100%;
}

.file__preview {
  width: 100%;
  max-height: 150px;
  overflow-y: auto;
  padding: 10px 5px;
  display: flex;
  flex-direction: column;
  row-gap: 10px;
}
</style>
