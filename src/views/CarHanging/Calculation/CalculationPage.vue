<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <div class="flex justify-between pb-2.5">
      <div>
        <el-button :disabled="!selectionList.length" type="primary" @click="batchDownload" plain>批量下载</el-button>
      </div>
      <inputSearch
        class="search-input"
        v-model="searchParams.likeName"
        input-width="300px"
        hintText="计算书名称"
        @search-change="getDataList(1)"
        @search-click="getDataList(1)"></inputSearch>
    </div>
    <el-table :data="tableList" v-loading="loading" style="flex: 1" @selection-change="handleSelectionChange" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column align="center" v-if="getTitleType('projectName')" label="项目名称" prop="projectName" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" v-if="getTitleType('bidSectionName')" label="标段号" prop="orgCode" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="计算书名称" prop="typeName">
        <template #default="{ row }">
          {{ row.calculateName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建日期" prop="inTime" width="300">
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="center" width="200">
        <template #default="{ row }">
          <div class="flex items-center gap-15px justify-center">
            <el-button type="primary" link @click="downloadFile(row.fileList[0])"> 下载 </el-button>
            <el-button v-permission="'system:bookDel'" type="danger" v-show="sectionInfo.isOwnSection" link @click="deleteDangerFunc(row)">
              删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import { ref, watch, inject, onMounted } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import inputSearch from '@/components/biz/inputSearch.vue';
import { useSectionStore } from '@/store/sectionStore';
import { downloadFileByName, download } from '@/utils/utils';
import { getCalculateDataListApi, delCalculateDataApi } from '@/data/CarHanging/carHangingCalculation/Calculation';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);

// 记录表格当前勾选项，供批量下载直接使用。
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

// 获取列表数据。
// type 预留给搜索后回到第一页等场景，当前请求逻辑暂时被注释保留。
const getDataList = (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getCalculateDataListApi({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows || [];
      selectionList.value = [];
      total.value = res.data.total;
    })
    .finally(() => {
      loading.value = false;
    });
};

// 删除前增加二次确认，避免误删计算书记录。
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delCalculateDataApi(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};

// 单条下载依赖后端返回的文件路径和文件名。
function downloadFile(file) {
  let { filePath, fileName } = file || {};
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}

// 批量下载时只提交选中记录的 id，由后端统一打包压缩文件。
const batchDownload = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectionList.value.map((item) => item.id);
  await download('liftingEquipment/calculate/batchDownload', ids);
};

watch(
  () => orgList.value,
  () => {
    // 组织或标段切换后，同步刷新区段信息和列表数据。
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);

onMounted(() => {
  getDataList();
});
</script>
<style scoped lang="scss">
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
