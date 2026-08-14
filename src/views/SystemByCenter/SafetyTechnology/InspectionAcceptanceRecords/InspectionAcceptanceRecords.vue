<template>
  <div class="inspection-record-card flex flex-col h-full w-full overflow-hidden">
    <!-- 检测/验收记录 -->
    <template v-if="isShowAcceptanceChecklist">
      <SearchForm
        title="检测/验收记录"
        class="inspection-record-search"
        :form-config="[]"
        :custom-key="'name'"
        placeholder="方案名称/验收用表名称"
        @search="handleQuery">
        <template #buttonGroup>
          <WithPermission :menu-code="'system:safetyInspect:addSafetyInspect'">
            <el-button @click="openPage('/safetyInspectPage')" type="primary">检测/验收用表</el-button>
          </WithPermission>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        class="flex-1 no-border-table"
        border
        @sort-change="sortChange"
        @header-dragend="handleHeaderDragend"
        :data="tableData"
        v-loading="loading"
        :default-sort="{ prop: 'createTime', order: 'descending' }">
        <!-- <el-table-column type="selection" width="55" /> -->
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          label="项目名称"
          align="left"
          key="projectName"
          prop="projectName"
          :width="colWidths.projectName"
          min-width="160"
          show-overflow-tooltip
          v-if="getTitleType('projectName')">
          <template #default="scope">
            <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="标段号"
          align="left"
          key="orgCode"
          prop="orgCode"
          :width="colWidths.orgCode"
          min-width="140"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')">
          <template #default="scope">
            <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="方案名称"
          align="left"
          key="businessName"
          prop="businessName"
          :width="colWidths.businessName"
          min-width="160"
          show-overflow-tooltip>
          <template #default="scope">
            <el-text class="cursor-pointer" @click="attachmentPreview(scope.row)" type="primary">{{
              scope.row.businessName ? scope.row.businessName : '-'
            }}</el-text>
          </template>
        </el-table-column>
        <el-table-column label="关联检测/验收用表" align="left" key="workIds" prop="workIds" :width="colWidths.workIds" min-width="400">
          <template #default="{ row }">
            <el-tag class="mx-2 cursor-pointer" type="primary" v-for="item of row.inspectionBOs" :key="item.id" round @click="viewList(item, row)">{{
              item.name
            }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        class="inspection-record-pagination flex justify-end"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="totals"
        @change="getList" />
    </template>

    <template v-else>
      <!-- 安全检测/验收记录 -->
      <AcceptanceChecklist ref="acceptanceChecklistRef" @goBack="goBack" :inspectId="inspectId" :solutionId="businessId" :projectContent="itemData" />
    </template>
  </div>
</template>
<script setup>
import WithPermission from '@/components/base/WithPermission.vue';
// import DictTag from '@/components/base/DictTag.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import AcceptanceChecklist from './component/AcceptanceChecklist.vue';
import { ref, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { defile } from '@/utils/jsencrypt';
import { pdfViewByType } from '@/utils/utils';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import BasePagination from '@/components/base/BasePagination.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { paginatedAcceptanceRecordList } from '@/data/safetyInspect/module/inspectRecord';
const TABLE_CONFIG_CODE = 'BSC_ACCEPT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const acceptanceChecklistRef = ref();
const isShowAcceptanceChecklist = ref(true);
const emit = defineEmits(['update:overflow']);
const businessId = ref(null); // 方案id
const inspectId = ref(null);
const paginationParams = ref({ pageNumber: 1 });
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  isAsc: 'DESC',
});
const itemData = ref({});

function handleQuery(params) {
  const keyword = typeof params === 'string' ? params : params?.name;
  if (keyword) {
    let { isAsc } = searchData.value;
    searchData.value = { isAsc, name: keyword };
  } else {
    delete searchData.value.name;
    searchData.value = { ...searchData.value };
  }
  // paginationParams.value.pageNum = 1;
  getList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.isAsc = SORT_MAP[data.order];
  getList();
}

const openPage = (path) => {
  const url = new URL(path, window.location.origin);
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'SAFETY_INSPECT');
};

const viewList = (item, row) => {
  businessId.value = row.id;
  inspectId.value = item.id;
  itemData.value = { ...item };
  itemData.value.businessName = row.businessName;
  isShowAcceptanceChecklist.value = false;
};

const goBack = () => {
  businessId.value = null;
  inspectId.value = null;
  isShowAcceptanceChecklist.value = true;
  getList();
};

const attachmentPreview = (scope) => {
  pdfViewByType({ file: defile(scope.files[0]?.filePath), page: 1 });
};

const getList = () => {
  const obj = {
    orgId: orgId || '',
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { data },
    } = await paginatedAcceptanceRecordList(obj);
    tableData.value = data.rows;
    totals.value = data.total;
  });
};
watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

watch(isShowAcceptanceChecklist, (newVal) => {
  console.log('newVal', newVal);
  emit('update:overflow', !newVal);
});

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();

  emit('update:overflow', !isShowAcceptanceChecklist.value);
});
</script>
<style scoped lang="scss">
.inspection-record-card {
  min-height: 0;
  padding: 16px 0 0;
  background: #fff;
  border-radius: 12px 12px 0 0;
}

.inspection-record-search {
  flex: 0 0 auto;
}

// .inspection-record-table {
//   min-height: 0;

//   :deep(.el-table__inner-wrapper::before) {
//     display: none;
//   }

//   :deep(.el-table__header-wrapper th.el-table__cell),
//   :deep(.el-table__fixed-header-wrapper th.el-table__cell) {
//     height: 32px;
//     padding: 0;
//     background: #f1f2f4;
//     border-bottom: 0;
//     color: #303133;
//     font-weight: 500;
//   }

//   :deep(.el-table__body-wrapper .el-table__row) {
//     height: 32px;
//   }

//   :deep(.el-table__body-wrapper td.el-table__cell) {
//     padding: 0;
//     border-bottom: 1px solid #f0f2f5;
//     color: #303133;
//   }

//   :deep(.el-table__fixed-right::before),
//   :deep(.el-table__fixed::before) {
//     display: none;
//   }

//   :deep(.el-table__fixed-right .el-table__fixed-body-wrapper),
//   :deep(.el-table__fixed-right .el-table__fixed-header-wrapper) {
//     box-shadow: -8px 0 12px rgb(0 0 0 / 3%);
//   }
// }

.inspection-record-pagination {
  flex: 0 0 72px;

  :deep(.pagination-container) {
    padding: 20px 0;
  }
}

:deep(.inspection-record-search .search-hover-container) {
  height: 32px;
}

:deep(.inspection-record-search .batch-btn) {
  height: 32px;
  border-radius: 4px !important;
}

:deep(.el-upload) {
  width: 100% !important;
}

// :deep(.el-table .cell) {
//   white-space: normal !important; /* 关键：取消强制不换行 */
//   word-wrap: break-word;
//   line-height: 1.5; /* 优化行高，避免标签重叠 */
//   padding: 8px 0; /* 适当调整内边距 */
// }

:deep(.el-table-column[key='workIds'] .cell) {
  display: flex;
  flex-wrap: wrap; /* 关键：标签超出宽度时自动换行 */
  gap: 8px; /* 标签之间的间距 */
  justify-content: center; /* 保持标签居中对齐 */
}
</style>
