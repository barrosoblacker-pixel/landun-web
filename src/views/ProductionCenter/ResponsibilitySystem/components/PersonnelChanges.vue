<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm :form-config="[]" title="人员变更" placeholder="姓名" @search="handleSearch" @reset="handleReset">
      <template #buttonGroup>
        <div class="flex gap-x-5px">
          <el-button
            class="batch-btn"
            v-permission="'personnelChange:download'"
            type="primary"
            @click="downloadFile"
            plain
            :disabled="!selectionList?.length"
            >批量下载</el-button
          >
          <el-button
            type="primary"
            v-permission="'personnelChange:edit'"
            @click="showPersonnelChangesDialog(null, 'add')"
            v-show="sectionInfo.isOwnSection"
            >新增变更</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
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
        :width="colWidths.projectName || 200"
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
        :width="colWidths.orgCode || 180"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="变更岗位" prop="postName" :width="colWidths.postName" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.postName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="变更前人员" prop="beforeUserName" :width="colWidths.beforeUserName" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.beforeUserName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="变更后人员" prop="afterUserName" :width="colWidths.afterUserName" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.afterUserName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" :width="colWidths.inTime" min-width="200" label="交接日期" sortable="custom" prop="inTime" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.handoverDate ?? '-' }}
        </template>
      </el-table-column>

      <el-table-column label="操作" fixed="right" align="left" width="240" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button
              type="primary"
              v-permission="'personnelChange:edit'"
              v-show="sectionInfo.isOwnSection"
              link
              @click="showPersonnelChangesDialog(row, 'edit')">
              编辑
            </el-button>
            <el-button type="primary" v-permission="'personnelChange:detail'" link @click="showPersonnelChangesDialog(row, 'detail')">
              详情
            </el-button>
            <el-button type="danger" v-permission="'personnelChange:del'" v-show="sectionInfo.isOwnSection" link @click="deleteDangerFunc(row)">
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
    <PersonnelChangeDialog ref="PersonnelChangeDialogRef" @refresh-data="getDataList(1)" />
    <personnelChangeDetail ref="personnelChangeDetailRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useTableColStore } from '@/store/tableColStore';
import { storeToRefs } from 'pinia';
import { SORT } from '../constants';
import { download } from '@/utils/utils';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getPersonnelChangeService, delPersonnelChangeService } from '@/data/responsibilitySystem';
import { useSectionStore } from '@/store/sectionStore';
import PersonnelChangeDialog from './PersonnelChangeDialog.vue';
import personnelChangeDetail from './personnelChangeDetail.vue';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const PersonnelChangeDialogRef = ref(null);
const personnelChangeDetailRef = ref(null);
const loading = ref(false);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const TABLE_CONFIG_CODE = 'RESP_CHANGE_TABLE';
const tableConfigReady = ref(false);

const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sort = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
const tableList = ref([]);
// 列表
const getDataList = (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getPersonnelChangeService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.rows;
      selectionList.value = [];
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};

const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getDataList(1);
};

const handleReset = () => {
  paginationParams.value.pageNumber = 1;
  searchParams.value = {};
};

// 人员变更dialog
function showPersonnelChangesDialog(row, type) {
  if (type == 'detail') {
    personnelChangeDetailRef.value.showDialog(row);
  } else {
    PersonnelChangeDialogRef.value.showDialog(row || null, type);
  }
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delPersonnelChangeService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};

// 下载文件
async function downloadFile() {
  let ids = selectionList.value.map((item) => item.id);
  await download('/system/bscUserChange/downloadZip', ids);
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
});
</script>
<style scoped lang="scss"></style>
