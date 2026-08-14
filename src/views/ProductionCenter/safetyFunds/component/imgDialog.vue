<template>
  <DefaultDialog :lock-scroll="false" title="图片" v-model="dialogVoucherVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div>
      <FileUpload
        :disabled="imageType === 'detail'"
        :multiple="true"
        :uploadType="'picture'"
        :nameWidth="430"
        :show-tips="true"
        :limit="imageType === 'detail' ? 0 : 5"
        :file-type="['jpg', 'jpeg', 'png']"
        v-model="voucherFileList">
        <template #default>
          <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
            <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
            <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
          </div>
        </template>
        <template #file="{ file }">
          <div>
            <!-- <span v-if="voucherFileList.length > 0"> -->
            <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
            <!-- </span> -->
            <span class="el-upload-list__item-actions">
              <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                <el-icon><ZoomIn /></el-icon>
              </span>
              <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                <el-icon><Download /></el-icon>
              </span>
              <span class="el-upload-list__item-delete" @click="handleDelete(file)" v-if="imageType === 'add'">
                <el-icon><Delete /></el-icon>
              </span>
            </span>
          </div>
        </template>
      </FileUpload>
    </div>
    <template #footer>
      <slot name="footer"></slot>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { computed, ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Download, UploadFilled, Delete, ZoomIn } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { handlePreview } from '@/utils/file';
// import { defile } from '@/utils/jsencrypt';
// import { downloadFileByName } from '@/utils/utils';

/**
 * imgType 图片类型. 详情 还是add detail
 */
const props = defineProps({
  imgType: {
    type: String,
    default: 'add',
  },
});
const imageType = computed(() => {
  return props.imgType;
});

const emit = defineEmits(['dialogClosed']);
// 发票凭证
const voucherFileList = ref([]);
const dialogVoucherVisible = ref(false);
// 关闭弹窗 抛出事件
const dialogClosed = async () => {
  dialogVoucherVisible.value = false;
  emit('dialogClosed', voucherFileList.value);
};
// 关闭弹框
const dialogClosedFunc = () => {
  dialogVoucherVisible.value = false;
};

// 打开弹窗
const dialogVoucherVisibleFunc = (row) => {
  voucherFileList.value = [];
  voucherFileList.value = row;
  dialogVoucherVisible.value = true;
};
// 预览
const handlePictureCardPreview = (file) => {
  handlePreview(file.filePath);
};
// 下载 图片
const handleDownload = (file) => {
  // downloadFileByName(file.url, file.fileName);
  let eleLink = document.createElement('a');
  eleLink.download = file.fileName;
  eleLink.href = file.url;
  eleLink.click();
  eleLink.remove();
};
// 删除附件
const handleDelete = (file) => {
  voucherFileList.value = voucherFileList.value.filter((item) => item.id !== file.id);
};

defineExpose({
  dialogVoucherVisibleFunc,
  dialogVoucherVisible,
  dialogClosedFunc,
  voucherFileList,
});
</script>

<style lang="scss" scoped></style>
