<template>
  <div class="upload-file">
    <div class="flex" :style="{ marginBottom: showUploadBtn ? '12px' : '0' }">
      <div v-if="showLabel">
        <span class="c-[#f78c8c] mr-6px" v-if="labelRequired">*</span> <span style="font-size: 14px">{{ formLabel }}</span>
      </div>
      <div v-if="showTips" class="acceptTypeTips c-[#b7b6b7]">
        {{ `支持上传${fileType?.join('、')}文件格式` }}<span> {{ showPrompt }}</span>
      </div>
    </div>
    <el-upload
      v-if="showUpload && (uploadType === 'picture' ? true : fileList.length < limit)"
      :disabled="disabled"
      :action="uploadFileUrl"
      :accept="fileType?.map((item) => `.${item}`).join(',')"
      :before-upload="handleBeforeUpload"
      :before-remove="handleRemove"
      :list-type="uploadType == 'picture' ? 'picture-card' : undefined"
      :headers="headers"
      :limit="limit"
      :file-list="fileListWithType"
      :on-error="handleUploadError"
      :on-exceed="handleExceed"
      :on-success="handleUploadSuccess"
      :multiple="multiple"
      :data="{ ...uploadParams, ...defaultParams, module: customModule || uploadModule || null }"
      :show-file-list="uploadType == 'picture'"
      :class="{ hide: fileList.length >= limit, myHidden: disabled && fileList.length >= limit, uploadFileUploader: true }"
      :on-preview="previewPicture"
      ref="fileUploadRef">
      <!-- 上传按钮 -->

      <UploadPageType :file-type="fileType ?? []" :upload-type="uploadType" :show-tips="showTips" />
      <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
        <slot v-if="showUploadBtn" :name="slotName" v-bind="slotProps"></slot>
      </template>
    </el-upload>
    <transition-group
      class="upload-file-list el-upload-list el-upload-list--text overflow-hidden"
      name="el-fade-in-linear"
      tag="ul"
      v-if="uploadType != 'picture' && showFile">
      <li class="el-upload-list__item_box w-full" :key="file.id || index" :style="{ backgroundColor: listBac }" v-for="(file, index) in fileList">
        <div class="el-upload-list__item ele-upload-list__item-content w-full flex gap-x-24px overflow-hidden">
          <el-link
            underline="never"
            @click="handlePreview(file?.filePath ?? '', getFileName(file?.fileName ?? ''))"
            class="flex-1 justify-start customLink overflow-hidden">
            <span class="el-icon-document fileName flex-1">
              <div v-if="getFileIcon(file?.filePath)">
                <img class="w-25px h-auto" :src="getFileIcon(file.filePath) || ''" alt="" />
              </div>
              <el-tooltip class="box-item" effect="dark" :content="getFileName(file?.fileName ?? '')" placement="top-start">
                <el-text class="w-90% color-[#4d9afb]" truncated>
                  {{ getFileName(file?.fileName ?? '') }}
                </el-text>
              </el-tooltip>
            </span>
          </el-link>
          <div class="ele-upload-list__item-content-action">
            <el-link underline="never" v-if="showDownload" @click="handleDownload(file.filePath!, file.fileName!)" type="primary">下载</el-link>
            <el-link underline="never" v-if="showDel" @click="handleDelete(index)" type="danger">删除</el-link>
          </div>
        </div>
        <!-- 附属字段 -->
        <div class="ml-[10px]">
          <slot name="Affiliated" :file="file"></slot>
        </div>
      </li>
    </transition-group>
    <PlayVideoComponent ref="PlayVideoComponentRef" />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import { ElLoading, ElMessage, type UploadFile, type UploadRawFile, type UploadUserFile } from 'element-plus';
import { pdfViewByType, downloadFileByName } from '@/utils/utils';
import pdfIcon from '@/assets/icons/pdfIcon.svg?url';
import docIcon from '@/assets/icons/docIcon.svg?url';
import xlsxIcon from '@/assets/icons/xlsxIcon.svg?url';
import picIcon from '@/assets/icons/picIcon.svg?url';
import videoIcon from '@/assets/icons/videoIcon.svg?url';
import pptIcon from '@/assets/icons/pptIcon.svg?url';

import audioIcon from '@/assets/icons/audioIcon.svg?url'; // 加这行
import UploadPageType from './uploadPageType.vue';
import { defile } from '@/utils/jsencrypt';
import { useAppStore } from '@/store/app';
import { storeToRefs } from 'pinia';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
import { useUserStore } from '@/store/userStore';
import { useRoute } from 'vue-router';
import { ClientType } from '@/enums/auth';
import { clientId, language } from '@/constants/app';
import type { UploadItem } from './composable';
import { useSectionStore } from '@/store/sectionStore';
import { previewDocx } from '@/utils/file';
interface UploadFileCustom extends UploadFile {
  id: string;
}
const props = withDefaults(
  defineProps<{
    // 自定义上传module
    customModule?: string;
    // 文件列表背景色
    listBac?: string;
    // label必选
    labelRequired?: boolean;
    // 上传业务项目id
    projectId?: string;
    // 上传业务单位id
    orgId?: string;
    modelValue?: UploadItem[];
    formLabel?: string;
    showLabel?: boolean;
    // 是否禁用
    disabled?: boolean;
    //文件多选
    multiple?: boolean;
    // 是否显示上传按钮
    showUploadBtn?: boolean;
    // 是否自动上传
    autoUpload?: boolean;
    // 数量限制
    limit?: number;
    // 大小限制(MB)
    fileSize?: number;
    fileType?: Array<string>;
    //文件名长度显示限制
    nameWidth?: number;
    // 是否显示提示
    isShowTip?: boolean;
    // 是否显示文件列表删除按钮
    showDel?: boolean;
    // 是否显示文件列表下载按钮
    showDownload?: boolean;
    // 是否显示文件列表提示按钮
    showTips?: boolean;
    // 提示自定义语
    showPrompt?: string;
    // 是否显示文件列表
    showFile?: boolean;
    // 上传按钮类型
    uploadType?: UpLoadButtonType;
    // 按钮尺寸
    size?: string; // "default" | "small" | "large"
    request?: string;
    btnText?: string;
    plain?: boolean;
    link?: boolean;
    uploadParams?: Record<string, unknown>;
    // 是否显示上传按钮
    showUpload?: boolean;
    // 上传本地还是oss 1:本地 2:oss
    storageType?: string;
  }>(),
  {
    showPrompt: '',
    labelRequired: false,
    formLabel: '',
    showLabel: false,
    autoUpload: true,
    disabled: false,
    projectId: '',
    orgId: '',
    multiple: false,
    limit: Infinity,
    fileSize: 5,
    nameWidth: 180,
    isShowTip: true,
    showDel: true,
    showTips: false,
    showFile: true,
    uploadType: 'button',
    size: 'default',
    request: '/file/upload',
    btnText: '上传',
    plain: false,
    link: false,
    showDownload: true,
    showUploadBtn: true,
    showUpload: true,
    listBac: '#fafbfb',
    storageType: '2',
  } as const
);
const userStore = useUserStore();
const { token, userIdentity } = storeToRefs(userStore);
const route = useRoute();
// 上传文件业务模块
let uploadModule = ref(String(route.name || '').toUpperCase());
// updatePreview, updateDialogPreviewUrl
const { updateIsShowViewer, updateUrlList } = useAppStore();
const { projectId: pId, sectionId } = storeToRefs(useSectionStore());
// 构建上传projectId,orgID
function createFileParams() {
  let params: { orgId?: string; projectId?: string } = {};
  if (userIdentity.value?.orgId && userIdentity.value?.projectId) {
    params = { orgId: userIdentity.value?.orgId, projectId: userIdentity.value?.projectId };
  } else if (userIdentity.value?.type == 'INDUSTRY_SUPERVISION') {
    params = { orgId: userIdentity.value.supervisionId, projectId: userIdentity.value.supervisionId };
  } else {
    params = { orgId: sectionId.value, projectId: pId.value };
  }
  if (params?.orgId && params?.projectId) {
    return params;
  } else {
    return { orgId: '0000000', projectId: '0000000' };
  }
}

const defaultParams = reactive({ storageType: props.storageType, ...createFileParams(), module: props.customModule || uploadModule.value || null });
// 文件上传请求头
const headers = ref({
  ContentType: 'application/json;charset=utf-8',
  ContentLanguage: language,
  // Token: token.value,
  Authorization: token.value,
  Clientid: clientId,
  ClientType: ClientType.PC,
});
// const headers = ref(globalHeaders());
const number = ref(0);
const uploadList = ref<UploadItem[]>([]);
const loadingInstance = ref();

const baseUrl = import.meta.env.VITE_APP_BASE_API;
const uploadFileUrl = computed(() => baseUrl + props.request);
interface FileRule {
  fileName: string;
  type: string[];
  maxSize: number;
}
// 文件上传类型及尺寸规则
let FILE_RULES: FileRule[] = [
  {
    fileName: '图片',
    type: ['jpg', 'png', 'jpeg', 'tif', 'gif', 'svg'],
    maxSize: 5,
  },
  {
    fileName: '文件',
    type: ['pdf', 'psd', 'cdr', 'doc', 'docx', 'pptx'],
    maxSize: 100,
  },
  {
    fileName: '表格文件',
    type: ['xls', 'xlsx'],
    maxSize: 5,
  },
  {
    fileName: '视频',
    type: ['MP4', 'mp4', 'mov', 'MOV', 'M4V', 'm4v'],
    maxSize: 300,
  },
  {
    fileName: 'apk',
    type: ['apk', 'app'],
    maxSize: 2000,
  },
  { fileName: '音频', type: ['mp3', 'MP3'], maxSize: 50 }, // 新增音频规则
];
// 校验文件大小
function checkFileSize(type: string, size: number) {
  let res = FILE_RULES.filter((item) => item.type.includes(type.toLowerCase()));
  let flag = true;
  let maxSize = res[0].maxSize || props.fileSize;
  if (res[0]) {
    if (maxSize < size) {
      flag = false;
      ElMessage({
        message: `${res[0].fileName}大小不能超过${res[0].maxSize}MB`,
        type: 'error',
      });
    }
  } else {
    flag = false;
    ElMessage({
      message: `暂不支持该类型文件，请联系管理员！`,
      type: 'error',
    });
  }
  return flag;
}
const emit = defineEmits(['update:modelValue', 'on-success', 'handleFileChange', 'change', 'on-delete']);

const fileList = ref<UploadList[]>([]);
const fileListWithType = computed<UploadUserFile[]>(() => {
  return fileList.value.map((item) => ({
    // 手动映射字段，确保类型安全
    ...item,
    //       url: item.fileUrl,
  })) as UploadUserFile[]; // 如果结构确实兼容，可加 as；否则应显式转换
});
const fileUploadRef = ref<ElUploadInstance>();
function previewPicture(file: UploadFile) {
  const uploadFile = file as unknown as UploadList;
  if (uploadFile.filePath) {
    updateUrlList([defile(uploadFile.filePath!)]);
    updateIsShowViewer(true);
  }
}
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
  M4V: videoIcon,
  MOV: videoIcon,
  GIF: picIcon,
  PPTX: pptIcon,
  PPT: pptIcon,
  MP3: audioIcon, // 音频图标
};
type IconType = 'PDF' | 'DOCX' | 'XLSX' | 'XLS' | 'DOC' | 'MP4' | 'PPTX' | 'PPT' | 'M4V' | 'MOV';
function getFileIcon(path?: string) {
  if (path) {
    let type = defile(path || '').match(/\.([^.]*)$/)?.[1];
    return type ? iconMap[type.toUpperCase() as IconType] || null : null;
  }

  return null;
}
watch(
  () => props.modelValue,
  async (val) => {
    if (val) {
      fileList.value = val.map((item) => {
        return { ...item, url: defile(item.filePath || '') + '?' + new Date().getTime() };
      });
    } else {
      fileList.value = [];
      return [];
    }
  },
  { deep: true, flush: 'post', immediate: true }
);
function clearFileList() {
  fileList.value = [];
}
// 上传前校检格式和大小
const handleBeforeUpload = (file: UploadRawFile) => {
  // 校检文件类型
  if (props.fileType?.length) {
    const fileName = file.name.split('.');
    const fileExt: string = fileName[fileName.length - 1] || '';
    const isTypeOk = props.fileType.indexOf(fileExt?.toLocaleLowerCase()) >= 0;
    if (!isTypeOk) {
      ElMessage.error(`文件格式不正确, 请上传${props.fileType.join('/')}格式文件!`);
      return false;
    }
  }
  // 校检文件大小
  let size = Number(file.size / 1024 / 1024);
  let type = file.name.split('.').at(-1) ?? '';
  if (!checkFileSize(type, size)) {
    return false;
  }
  loadingInstance.value = ElLoading.service({ body: true, lock: true, text: '正在上传文件，请稍候...' });
  number.value++;
  // 不需要上传服务器则直接关闭
  if (!props.autoUpload) {
    loadingInstance.value?.close();
  }
  emit('handleFileChange', file);
  return props.autoUpload;
};

// 文件个数超出
const handleExceed = () => {
  ElMessage.error(`上传文件数量不能超过 ${props.limit} 个!`);
};

// 上传失败
const handleUploadError = () => {
  ElMessage.error('上传文件失败');
  loadingInstance.value?.close();
};

// 上传成功回调
const handleUploadSuccess = (res: { code: number; data: FileInfo; msg: string }, file: UploadFile) => {
  if (res.code === 200) {
    // url:defile(res.data.filePath||'')
    let idRes = fileList.value.filter((item) => item.id == res.data.id);
    // 同批次不允许上传相同文件
    if (idRes[0]) {
      number.value--;
      loadingInstance.value?.close();
      ElMessage.warning(`${res.data.fileName}文件已上传过`);
      fileUploadRef.value?.handleRemove(file);
      uploadedSuccessfully();
    } else {
      uploadList.value.push({
        fileName: res.data.fileName,
        fileUrl: res.data.fileUrl,
        id: res.data.id,
        filePath: res.data.filePath,
        createTime: res.data.createTime,
        // 增加时间戳, 解决缓存问题
        url: res.data.filePath,
        orgId: res.data.orgId,
        projectId: res.data.projectId,
      });
      uploadedSuccessfully();
      emit('on-success', res.data);
    }
  } else {
    number.value--;
    loadingInstance.value?.close();
    ElMessage.error(res.msg);
    fileUploadRef.value?.handleRemove(file);
    uploadedSuccessfully();
  }
};
// 图片删除
function handleRemove(uploadFile: UploadFile) {
  const file = uploadFile as unknown as UploadFileCustom;
  const list = fileList.value.filter((f) => f?.id !== file?.id);
  fileList.value = list;
  emit('update:modelValue', fileList.value);
  emit('on-delete', fileList.value);
  return true;
}
// const {ref:PlayVideoComponentRef} =createRef
const PlayVideoComponentRef = useTemplateRef('PlayVideoComponentRef');

// 预览文件
const handlePreview = (url: string, fileName?: string) => {
  if (!url) return ElMessage.warning('文件不存在或损坏');
  // 文件类型转小写
  let fileType = (defile(url).match(/\.([^.]*)$/)?.[1] || '').toLowerCase();
  if (['pdf'].includes(fileType || '')) {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(fileType || '')) {
    updateUrlList([defile(url) + '?' + new Date().getTime()]);
    updateIsShowViewer(true);
  } else if (['docx', 'xls', 'xlsx', 'doc', 'pptx', 'ppt'].includes(fileType || '')) {
    previewDocx(url || '', fileName);
  } else if (['mp4', 'm4v', 'mov'].includes(fileType || '')) {
    // 视频播放
    PlayVideoComponentRef.value?.showDialog(url);
  } else ElMessage.warning('暂不支持预览');
};
// 删除文件
const handleDelete = (index: number) => {
  let fileValue = fileList.value[index] || null;
  fileList.value.splice(index, 1);
  emit('update:modelValue', fileList.value);
  emit('on-delete', fileList.value, fileValue);
};
function handleDownload(filePath: string, fileName: string) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
// 上传结束处理
const uploadedSuccessfully = () => {
  if (number.value > 0 && uploadList.value.length === number.value) {
    fileList.value = fileList.value
      .filter((f) => f.fileUrl !== undefined)
      ?.concat(uploadList.value)
      .map((i) => {
        return { ...i, url: defile(i.filePath || '') };
      });
    uploadList.value = [];
    number.value = 0;
    emit('update:modelValue', fileList.value);
    emit('change', fileList.value);
    loadingInstance.value?.close();
  }
};

// 获取文件名称
const getFileName = (name: string) => {
  // 如果是url那么取最后的名字 如果不是直接返回
  if (name.lastIndexOf('/') > -1) {
    return name.slice(name.lastIndexOf('/') + 1);
  } else {
    return name;
  }
};

// 对象转成指定字符串分隔
// const listToString = (list, separator?: string) => {
//   let strs = '';
//   separator = separator || ',';
//   list.forEach((item) => {
//     if (item.ossId) {
//       strs += item.ossId + separator;
//     }
//   });
//   return strs != '' ? strs.substring(0, strs.length - 1) : '';
// };
defineExpose({
  clearFileList,
});
</script>

<style scoped lang="scss">
:deep(.hide .el-upload--picture-card) {
  display: none;
}

:deep(.myHidden) {
  .el-upload--picture-card {
    display: none;
  }
}
.fileName {
  margin: 0 0 0 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: flex;
  gap: 5px;
  align-items: center;
  flex: 1;
}

.button {
  display: flex;
  align-items: center;
}

.upload-file-uploader {
  margin-bottom: 5px;
}

.upload-file-list .el-upload-list__item {
  // border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 0px;
  padding: 10px 2px;
  position: relative;
  display: flex;
}
.upload-file-list .el-upload-list__item_box {
  border-radius: 6px;
  background-color: #fafbfb;
  margin-bottom: 10px;
}

.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}

.ele-upload-list__item-content-action .el-link {
  margin-left: 10px;
  margin-right: 10px;
  flex-shrink: 0;
}

.acceptTypeTips {
  color: #999999;
  font-size: 13px;
  font-weight: 400;
  margin-left: 10px;
}
:deep(.customLink) {
  .el-link__inner {
    width: 100%;
  }
}
</style>
