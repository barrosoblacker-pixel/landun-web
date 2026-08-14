<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 身份证照片 -->
    <el-table v-loading="loading" :data="identityTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" />
      <el-table-column align="center" label="标段号" prop="orgCode" />
      <el-table-column align="center" label="照片" prop="constructionName">
        <template #default="{ row }">
          <p v-if="row.frontPictures" class="text-[#1A76D8] cursor-pointer" @click="handlePreview(row.frontPictures.filePath)">
            {{ row.frontPictures.fileName }}
          </p>
          <p v-if="row.backPictures" class="text-[#1A76D8] cursor-pointer" @click="handlePreview(row.backPictures.filePath)">
            {{ row.backPictures.fileName }}
          </p>
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交人" prop="createBy">
        <template #default="{ row }">
          {{ row.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交时间" prop="recordTime" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="downloadFileByNameFunc(row)">下载</el-button>
          <el-button link type="danger" v-if="textType == 'archives'" v-permission="'system:peopleFile_delete'" @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
          <el-button link type="danger" v-else :disabled="textType == 'detail'" @click="constructionDeleteFunc(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { handlePreview } from '@/utils/file';
import { ref, computed, onMounted, inject } from 'vue';
import { queryIdCardList } from '@/data/ManMachineManage/personnelFile';
import { downloadFileByName } from '@/utils/utils';
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const textType = inject('textType');
const personnelId = computed(() => props.fatherPersonnelId);
const identityTable = ref([]);
const loading = ref(false);
const getIdentityPhotoFunc = () => {
  loading.value = true;
  queryIdCardList({ idNo: personnelId.value }).then((res) => {
    identityTable.value = res.data;
    loading.value = false;
  });
};
const constructionDeleteFunc = (row) => {
  //删除
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteIdCard({ recordNo: row.recordNo, fileId: row.files?.[0].id }).then((res) => {
      holdCertificateTableLoading.value = true;
      ElMessage.success(res.msg);
      getIdentityPhotoFunc();
    });
  });
};
const downloadFileByNameFunc = (row) => {
  if (row.frontPictures) {
    downloadFileByName(row.frontPictures.filePath);
  } else {
    downloadFileByName(row.backPictures.filePath);
  }
};
onMounted(() => {
  getIdentityPhotoFunc();
});
</script>

<style lang="scss" scoped></style>
