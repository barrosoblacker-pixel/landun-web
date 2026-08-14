<template>
  <!-- 持证信息 -->
  <div class="p-20px h-full" style="flex: 1">
    <slot></slot>
    <el-table :data="holdCertificateTable" style="height: 100%" row-key="id" class="w-full">
      <!-- 序号 -->
      <el-table-column align="center" label="序号" type="index" width="50" />
      <el-table-column align="center" label="证件类型" prop="typeName" min-width="180" show-overflow-tooltip />
      <el-table-column align="center" label="证书编号" prop="code" show-overflow-tooltip />
      <el-table-column align="center" label="发证机关" prop="issuingAuthority" min-width="180" show-overflow-tooltip />
      <el-table-column align="center" label="证件有效期至" prop="validPeriodDate">
        <template #default="{ row }">
          {{ row.issueDate ? dayjs(row.validPeriodDate).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="下次复审日期" prop="nextAuditDate">
        <template #default="{ row }">
          {{ row.issueDate ? dayjs(row.nextAuditDate).format('YYYY-MM-DD') : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="downloadTemplate(row)">下载</el-button>
          <el-button link type="primary" @click="holdCertificateDrawerVisible('detail', row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 详情  -->
    <DefaultDialog v-model="dialogVisible" :lock-scroll="false" title="详情" destroy-on-close width="800px">
      <div v-loading="submitLoading" class="mx-[20px]">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 证件类型：{{ detailInfo.typeName || '-' }} </el-col>
          <el-col :span="12"> 批准/发证/初领日期： {{ dayjs(detailInfo.issueDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 证件有效期至：{{ dayjs(detailInfo.validPeriodDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12"> 证件编号：{{ detailInfo.code || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 下次复审日期：{{ dayjs(detailInfo.nextAuditDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 发证机关：{{ detailInfo.issuingAuthority || '-' }} </el-col>
          <el-col :span="12"> 创建人：{{ detailInfo.createBy?.name || '-' }} </el-col>
          <el-col :span="12" class="mb-4">创建时间：{{ detailInfo.createTime }} </el-col>

          <!-- 区分证件照正反面显示 -->
          <el-col :span="12">
            <p class="mb-4">证件照片（正本）</p>
            <div
              v-if="detailInfo.frontPhoto?.length > 0"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.frontPhoto[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('detail', detailInfo.frontPhoto[0]?.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
          </el-col>
          <el-col :span="12">
            <p class="mb-4">证件照片（副本）</p>
            <div
              v-if="detailInfo.backPhoto?.length > 0"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.backPhoto[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFunc('detail', detailInfo.backPhoto[0]?.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
            <div v-else class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex items-center justify-center">
              <span class="text-gray-400">暂无数据</span>
            </div>
          </el-col>

          <el-col :span="12">
            <p class="mb-4">核查记录文件</p>
            <div v-if="detailInfo.files?.length > 0 && detailInfo.files[0]?.ext == 'pdf'">
              <FileUpload
                :customModule="'HCJL:SHOW'"
                :showUpload="false"
                :showUploadBtn="true"
                :showDel="false"
                v-model="detailInfo.files"
                :org-id="orgId"
                :showDownload="false"
                :project-id="projectId || ''"
                :show-tips="false"
                :limit="1"
                :file-type="['jpg', 'jpeg', 'png']">
              </FileUpload>
            </div>
            <div
              v-if="detailInfo.files?.length > 0 && detailInfo.files[0]?.ext != 'pdf'"
              class="frontPictureImg w-[343px] bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden">
              <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(detailInfo.files[0]?.filePath)"></el-image>
              <div
                class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                <span class="text-white font-bold text-lg">
                  <el-icon @click="previewFuncImg(detailInfo.files)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                </span>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
    </DefaultDialog>
    <!-- 预览 -->
    <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
  </div>
</template>

<script setup>
import { download } from '@/utils/utils';
import { defile } from '@/utils/jsencrypt';
import { ZoomIn } from '@element-plus/icons-vue';
import { getCertificationInfoDetail } from '@/data/ManMachineManage/PersonnelManagementPage';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import dayjs from 'dayjs';
import { computed, ref } from 'vue';
const props = defineProps({
  holdCertificateTable: {
    type: Array,
    default: () => [],
  },
});

const holdCertificateTable = computed(() => props.holdCertificateTable);
const dialogVisible = ref(false);
const submitLoading = ref(false);
//详情数据
const detailInfo = ref({});
const formInfo = ref({
  fileIds: [],
  frontPhoto: null, // 证件照正面 - 必传
  backPhoto: null, // 证件照反面 - 非必传
  discernResult: [],
});
const holdCertificateDrawerVisible = (type, row) => {
  dialogVisible.value = true;
  submitLoading.value = true;
  getCertificationInfoDetail(row.id).then((res) => {
    if (type == 'edit') {
      formInfo.value.discernResult = {
        front: null,
        reverseSide: null,
      };
      formInfo.value.id = res.data.id;
      formInfo.value.typeId = res.data.typeId;
      formInfo.value.code = res.data.code;
      formInfo.value.issuingAuthority = res.data.issuingAuthority;
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.orgId = res.data.orgId;
      const frontPhotoObj = res.data.certificatePhotoList?.find((item) => item.type === 'front') || null;
      formInfo.value.frontPhoto = frontPhotoObj.sysFileBOList[0] || null;
      const backPhoto = res.data.certificatePhotoList?.find((item) => item.type === 'reverseSide') || null;
      if (backPhoto) {
        formInfo.value.backPhoto = backPhoto.sysFileBOList[0] || null;
      }
      formInfo.value.issueDate = dayjs(res.data.issueDate).valueOf();
      formInfo.value.validPeriodDate = dayjs(res.data.validPeriodDate).valueOf();
      formInfo.value.nextAuditDate = dayjs(res.data.nextAuditDate).valueOf();
      // 正面照片识别结果
      if (frontPhotoObj) {
        getOCRrRecognitionFun(frontPhotoObj.fileId, 'front');
      }
      // 反面照片识别结果
      if (backPhoto) {
        getOCRrRecognitionFun(backPhoto.fileId, 'reverseSide');
      }
      formInfo.value.fileIds = res.data.files;
    } else {
      detailInfo.value = res.data;
      detailInfo.value.frontPhoto = res.data.certificatePhotoList?.find((item) => item.type === 'front')?.sysFileBOList || null;
      detailInfo.value.backPhoto = res.data.certificatePhotoList?.find((item) => item.type === 'reverseSide')?.sysFileBOList || null;
    }
    submitLoading.value = false;
  });
};
// 下载
const downloadTemplate = async (row) => {
  await download('/person/archive/certificate/download/zip', { id: row.id });
};
const srcList = ref([]);
const showPreview = ref(false);
// 预览功能修改
const previewFunc = (type, row) => {
  showPreview.value = true;
  srcList.value = [];
  if (type === 'add' || type === 'edit') {
    if (formInfo.value.frontPhoto) {
      srcList.value.push(defile(formInfo.value.frontPhoto.filePath));
    }
    if (formInfo.value.backPhoto) {
      srcList.value.push(defile(formInfo.value.backPhoto.filePath));
    }
  } else if (type === 'detail') {
    srcList.value = [defile(row)];
  } else {
    const frontPhotoObj = row.certificatePhotoList?.find((item) => item.type === 'front')?.sysFileBOList || null;
    srcList.value = [defile(frontPhotoObj[0].filePath)];
  }
};
const previewFuncImg = (row) => {
  showPreview.value = true;
  srcList.value = row.map((item) => defile(item.filePath));
};
</script>

<style lang="scss" scoped>
.frontPictureImg :hover {
  background-color: #000000;
}

:deep(.document_upload) {
  width: 100%;
  .upload-file {
    flex: 1;
  }
  .el-upload {
    width: 100% !important;
  }
}
</style>
