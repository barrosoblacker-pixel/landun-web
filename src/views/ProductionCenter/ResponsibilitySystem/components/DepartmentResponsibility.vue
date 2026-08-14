<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm :batch-actions="['文字替换']" :form-config="[]" title="部门职责" placeholder="部门名称" @search="handleSearch" @reset="handleReset">
      <template #buttonGroup>
        <el-button v-if="hasPerm('departRes:add') && sectionInfo.isOwnSection" type="primary" @click="showResponsibilityDrawer(null, 'add')"
          >新增部门职责</el-button
        >
        <el-button
          v-if="hasPerm('departRes:edit') && sectionInfo.isOwnSection"
          type="primary"
          @click="showUpdateText"
          plain
          :disabled="!selectionList?.length"
          >文字替换</el-button
        >
        <el-button v-if="hasPerm('departRes:export')" type="primary" @click="exportData" plain :disabled="!selectionList?.length">台账导出</el-button>
        <el-button v-if="hasPerm('departRes:export')" type="primary" @click="customExport" plain :disabled="selectionList?.length != 1"
          >自定义导出</el-button
        >
      </template>
    </SearchForm>

    <!-- 表格：等配置加载完成再渲染 -->
    <el-table
      v-if="tableConfigReady"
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
        min-width="100"
        show-overflow-tooltip />
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        min-width="100"
        show-overflow-tooltip />
      <el-table-column align="left" label="部门名称" prop="name" :width="colWidths.name" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.departmentName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" prop="record" :width="colWidths.record" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        :width="colWidths.createTime"
        min-width="100"
        sortable="custom"
        prop="createTime"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button
              v-if="hasPerm('departRes:edit') && sectionInfo.isOwnSection"
              type="primary"
              link
              @click="showResponsibilityDrawer(row, 'edit')">
              编辑</el-button
            >
            <el-button v-if="hasPerm('departRes:detail')" type="primary" link @click="showResponsibilityDrawer(row, 'detail')"> 详情</el-button>
            <el-button v-if="hasPerm('departRes:del') && sectionInfo.isOwnSection" type="danger" link @click="deleteDangerFunc(row)"> 删除</el-button>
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

    <departmentResponDrawer ref="departmentResponDrawerRef" @refreshData="getDataList(1)" />
    <updateTextDialog ref="updateTextDialogRef" @refreshData="getDataList()" />
    <responsibilityDetail ref="responsibilityDetailRef" />
    <customExportDialog ref="customExportDialogRef" :configCode="'DEPARTRES_EXPORT'" />
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<script setup>
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useTableColStore } from '@/store/tableColStore';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { download } from '@/utils/utils';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { SORT } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import departmentResponDrawer from './departmentResponDrawer.vue';
import { getDepartmentResService, delDepartmentResService } from '@/data/responsibilitySystem';
import updateTextDialog from './updateTextDialog.vue';
import responsibilityDetail from './responsibilityDetail.vue';
import { usePermissionStore } from '@/store/permissionStore';

const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());

// 权限判断逻辑
const { permissions } = storeToRefs(usePermissionStore());
const hasPerm = (perm) => permissions.value?.includes(perm);

const departmentResponDrawerRef = ref(null);
const responsibilityDetailRef = ref(null);
const updateTextDialogRef = ref(null);
const loading = ref(false);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const TABLE_CONFIG_CODE = 'RESP_DEPT_TABLE';

// 表格配置是否初始化完成（关键修复）
const tableConfigReady = ref(false);

// 表格列宽 store
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

// 表格列宽拖拽保存
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

// 排序
function sortChange(data) {
  if (!data.order) {
    searchParams.value.orders = null;
    return;
  }
  if (data.prop == 'updateTime') {
    searchParams.value.orders = [
      {
        field: 'updateTime',
        direction: SORT[data.order],
      },
    ];
  } else {
    searchParams.value.orders = [
      {
        field: 'createTime',
        direction: SORT[data.order],
      },
    ];
  }
  getDataList();
}

// 选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

// 弹窗打开
function showResponsibilityDrawer(row, type) {
  if (type != 'detail') {
    departmentResponDrawerRef.value.showDrawer(row?.id || null, type);
  } else {
    responsibilityDetailRef.value.showDialog(row, 'depart');
  }
}

// 获取列表
const getDataList = (type) => {
  if (type == 1) {
    paginationParams.value.pageNumber = 1;
  }
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getDepartmentResService({ ...searchParams.value, ...paginationParams.value })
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

// 删除
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delDepartmentResService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};

// 导出
async function exportData() {
  let ids = selectionList.value.map((item) => item.id);
  await download('/system/bscDepartmentLiability/export', { ids });
}

// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};

// 文字替换
function showUpdateText() {
  updateTextDialogRef.value.showDialog(selectionList.value, 'depart');
}

// 修改记录
const recordDialogVisible = ref(false);
const recordDialogRef = ref(null);
const operateRecordsDialogOpen = (id, event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

// 监听部门变化
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);

// 页面挂载：先加载表格配置，再渲染表格，再加载数据
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
});
</script>

<style scoped lang="scss">
:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
