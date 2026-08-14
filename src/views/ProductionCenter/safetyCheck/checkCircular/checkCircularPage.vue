<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 检查通报 -->
    <SearchForm :formConfig="[]" :customKey="'circularDocumentName'" @search="handleSearch" placeholder="通报文件名称">
      <template #buttonGroup>
        <div class="flex items-center gap-2">
          <el-button
            class="batch-btn"
            type="primary"
            v-permission="'system:checkCircular:download'"
            :disabled="!selectionList?.length"
            plain
            @click="downloadDataFile(null, 'multiple')"
            >批量下载</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'notificationTime', order: 'descending' }"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      border
      row-key="id"
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="通报文件" prop="sysFiles" :width="colWidths.sysFiles">
        <template #default="{ row }">
          <span style="color: #409eff; cursor: pointer" @click="handlePreview(row?.sysFiles[0]?.filePath || null)">
            {{ row?.sysFiles && row?.sysFiles[0] ? row?.sysFiles[0].fileName : '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="通报下发人" prop="issuerName" :width="colWidths.issuerName" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.issuerName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="通报下发单位"
        prop="issuingNotification"
        :width="colWidths.issuingNotification"
        min-width="200"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.issuingNotification ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="通报时间"
        prop="notificationTime"
        :width="colWidths.notificationTime"
        show-overflow-tooltip
        min-width="200"
        sortable>
        <template #default="{ row }">
          <span> {{ row.notificationTime || '-' }}</span>
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" width="150" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button type="primary" v-permission="'system:checkCircular:download'" link @click="downloadDataFile(row, 'single')"> 下载 </el-button>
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
import { handlePreview } from '@/utils/file';
import { download, downloadFileByName } from '@/utils/utils';
import { ref, watch, onMounted, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useSectionStore } from '@/store/sectionStore';
import { bscInspectionRecordList } from '@/data/safetyCheck/index';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'CHECK_CIRC_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const loading = ref(false);
const total = ref(0);
const searchParams = ref({
  orgIds: [], // 标段
  sortCircular: 'DESC', // 通报时间倒叙/正序 ASC/DESC
  typeStatus: ['FINISH'],
  button: 'inspectionReport',
});
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortCircular = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getDataList(1);
};

// 通报列表
const getDataList = async (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  try {
    const res = await bscInspectionRecordList({ ...paginationParams.value, ...searchParams.value });
    if (res.code === 200) {
      tableList.value = res.rows || [];
      selectionList.value = [];
      total.value = res.total;
    }
  } catch (error) {
    console.log(error, '获取检查通报列表失败');
  } finally {
    loading.value = false;
  }
};
// 下载文件
async function downloadDataFile(row, type) {
  if (type == 'single') {
    let { filePath, fileName } = row?.sysFiles[0] || {};
    downloadFileByName(filePath, fileName);
    return;
  }
  //批量下载
  const ids = selectionList.value.map((i) => i.id);
  await download('/bscInspectionRecord/downloadZip', ids);
}

watch(
  () => orgList.value,
  () => {
    getDataList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getDataList();
});
</script>
