<template>
  <DefaultDialog :lock-scroll="false" title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div v-loading="visibleLoading">
      <el-row :gutter="20" class="pb-4">
        <el-col :span="12" class="mb-4">
          <div>
            <span>项目名称：</span>
            <span>{{ deltaInfo.projectName || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="12" class="mb-4">
          <div>
            <span>标段号：</span>
            <span>{{ deltaInfo.orgCode || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="12" class="mb-4">
          <div>
            <span>文件名称：</span>
            <span>{{ deltaInfo.name || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="12" class="mb-4">
          <div>
            <span>论证结论：</span>
            <span>{{ resultContents[deltaInfo.reviewResult] || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="12" class="mb-4">
          <div>
            <span>提交人：</span>
            <span>{{ deltaInfo.createBy?.name || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="12" class="mb-4">
          <div>
            <span>提交时间：</span>
            <span>{{ deltaInfo.createTime || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="24">
          <span>{{ title }}</span>
        </el-col>
        <el-col :span="24" class="mb-4">
          <div class="fileRow mt-4">
            <div class="fileName" @click="handlePreview(deltaInfo?.attachment?.filePath)">{{ deltaInfo?.attachment?.fileName }}</div>
            <div class="action" @click="downloadFn">下载</div>
          </div>
        </el-col>
      </el-row>
    </div>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import { defile } from '@/utils/jsencrypt';
import { resultContents } from '@/enums/riskManagementAndContents';
import { pdfViewByType, downloadFileByName } from '@/utils/utils';
import { riskAssessDetail } from '@/data/productionCenter/riskManagementAndControl';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useAppStore } from '@/store/app';
const dialogVisible = ref(false);
const visibleLoading = ref(false);
const dialogClosed = () => {
  dialogVisible.value = false;
};
const { updateIsShowViewer, updateUrlList } = useAppStore();
// 预览文件
const handlePreview = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
// 下载文件
function downloadFn() {
  let { filePath, fileName } = deltaInfo.value.attachment;
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
//定义详情接口字段
const deltaInfo = ref({});
const title = ref('--');
//调用详情接口
const showDialog = (row, value) => {
  title.value = value;
  visibleLoading.value = true;
  dialogVisible.value = true;
  riskAssessDetail(row.id).then((res) => {
    visibleLoading.value = false;
    deltaInfo.value = res.data;
  });
};
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped>
.fileRow {
  background-color: #f9fafa;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  color: #3d92ff;
  cursor: pointer;
  .fileName {
    flex: 1;
  }
}
</style>
