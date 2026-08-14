<template>
  <div class="">
    <!-- 人员变更详情 -->
    <DefaultDialog title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="40vw" @close="dialogClosed">
      <div>
        <el-scrollbar height="500px">
          <div class="detailBox" style="overflow-x: hidden">
            <el-row :gutter="40">
              <el-col :span="12">
                <div>变更岗位：{{ detailInfo.postName || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>变更前人员：{{ detailInfo.beforeUserName || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>变更后人员：{{ detailInfo.afterUserName || '-' }}</div>
              </el-col>
              <el-col :span="12">
                <div>交接日期：{{ detailInfo.handoverDate || '-' }}</div>
              </el-col>
              <el-col :span="24">
                <div>变更原因：{{ detailInfo.changeCause || '-' }}</div>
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
                    :form-label="'变更批复文件'"
                    :showUploadBtn="false"
                    :limit="detailInfo?.files?.length || 0"
                    :show-tips="false"
                    :file-type="['pdf']"
                    v-model="detailInfo.files">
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
          </div>
        </el-scrollbar>
      </div>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { detailPersonnelChangeService } from '@/data/responsibilitySystem/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const detailInfo = ref({});
function showDialog(row) {
  dialogVisible.value = true;
  getDetail(row.id);
}
function getDetail(id) {
  detailPersonnelChangeService({ id }).then((res) => {
    detailInfo.value = res.data || {};
  });
}
// 弹窗关闭
function dialogClosed() {
  detailInfo.value = {};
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
