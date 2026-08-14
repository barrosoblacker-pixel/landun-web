<template>
  <div class="">
    <!-- 证件详情 -->
    <DefaultDialog title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="40vw" @close="dialogClosed" class="min-h-3/5">
      <el-scrollbar max-height="500px" v-loading="loading">
        <div class="detailBox" style="overflow-x: hidden">
          <el-row :gutter="40">
            <el-col :span="12">
              <div>姓名：{{ detailInfo.userName || '-' }}</div>
            </el-col>
            <el-col :span="12">
              <div>证件名称：{{ detailInfo.name || '-' }}</div>
            </el-col>
            <el-col :span="12">
              <div>证件有效期：{{ detailInfo.validDateStart || '-' }} 至 {{ detailInfo.validDateEnd || '-' }}</div>
            </el-col>
            <!-- <el-col :span="12">
              <div>批准/发证/初领日期：{{ detailInfo.conferDate || '-' }}</div>
            </el-col> -->
            <el-col :span="12">
              <div>证件号/管理号/执业证号：{{ detailInfo.number || '-' }}</div>
            </el-col>
            <el-col :span="12">
              <div>下次复审日期：{{ detailInfo.recheckDate || '-' }}</div>
            </el-col>
            <el-col :span="12">
              <div>发证机关：{{ detailInfo.certificateAuthority || '-' }}</div>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <div style="line-height: 1.2; width: 100%">
                <FileUpload
                  :show-label="true"
                  :labelRequired="false"
                  :show-del="false"
                  :listBac="'#ffffff'"
                  :form-label="'证件照片：'"
                  :showUploadBtn="false"
                  :limit="files?.length || 0"
                  :show-tips="false"
                  :file-type="['pdf', 'jpg', 'png', 'jpeg']"
                  v-model="files">
                  <template #default>
                    <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <div style="line-height: 1.2; width: 100%" v-if="detailInfo?.fileList?.length > 0">
                <FileUpload
                  :show-label="true"
                  :labelRequired="false"
                  :show-del="false"
                  :listBac="'#ffffff'"
                  :form-label="'证件核查截图：'"
                  :showUploadBtn="false"
                  :limit="detailInfo?.fileList?.length || 0"
                  :show-tips="false"
                  :file-type="['pdf', 'jpg', 'png', 'jpeg']"
                  v-model="detailInfo.fileList">
                  <template #default>
                    <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
              <span v-else>证件核查截图：-</span>
            </el-col>
          </el-row>
        </div>
      </el-scrollbar>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { detailCertificateService } from '@/data/responsibilitySystem/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const detailInfo = ref({});
const loading = ref(false);
const files = ref([]);
function showDialog(row) {
  dialogVisible.value = true;
  getDetail(row.id);
}
function getDetail(id) {
  loading.value = true;
  detailCertificateService({ id }).then((res) => {
    detailInfo.value = res.data || {};
    if (res.data.copyFile) {
      files.value = [
        {
          ...res.data.copyFile,
        },
        {
          ...res.data.file,
        },
      ];
    } else if (res.data.file) {
      files.value = [
        {
          ...res.data.file,
        },
      ];
    }
    loading.value = false;
  });
}
// 弹窗关闭
function dialogClosed() {
  detailInfo.value = {};
  files.value = [];
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.detailBox {
  background-color: #f9f9f9;
  border-radius: 10px;
  //   overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
</style>
