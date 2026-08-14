<template>
  <div class="">
    <!-- 通知印发-详情 -->
    <DefaultDialog title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <el-scrollbar max-height="500px">
        <div class="detailBox" style="overflow-x: hidden">
          <el-row :gutter="40">
            <el-col :span="24">
              <div>名称：{{ detailInfo.name ?? '-' }}</div>
            </el-col>
            <el-col :span="24">
              通知文件：
              <el-button
                @click="handlePreview(detailInfo?.planFiles[0]?.filePath || null)"
                v-if="detailInfo?.planFiles?.length > 0"
                :type="'primary'"
                link
                >{{ detailInfo?.specPlan?.planName ?? '-' }}</el-button
              >
              <span v-else>-</span>
            </el-col>

            <!-- <el-col :span="24">
              <div @click="handlePreview(detailInfo?.planFiles[0]?.filePath || null)">
                下发文件：<el-button :type="'primary'" link>{{ detailInfo?.planFiles ? detailInfo?.planFiles[0]?.fileName : '-' }}</el-button>
              </div>
            </el-col> -->
            <el-col :span="24">
              <div>通知内容：{{ detailInfo.noticeContent || '-' }}</div>
            </el-col>
            <el-col :span="12">
              <div>通知时间：{{ detailInfo.createTime || '-' }}</div>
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
                  :form-label="'附件：'"
                  :showUploadBtn="false"
                  :limit="detailInfo?.files?.length || 0"
                  :show-tips="false"
                  :file-type="['pdf', 'jpg', 'png', 'jpeg']"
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
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { handlePreview } from '@/utils/file';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { detailNoticeService } from '@/data/productionCenter/specialWork/specialWorkApi';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const detailInfo = ref({
  files: [],
});

function showDialog(row) {
  dialogVisible.value = true;
  console.log(row, 'row11111');

  getDetail(row);
}
function getDetail(row) {
  detailNoticeService(row.id).then((res) => {
    detailInfo.value = res.data || {};
    detailInfo.value.planFiles = row?.planFiles || [];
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
