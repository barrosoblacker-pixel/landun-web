<template>
  <div class="flex flex-col h-full w-full pt-4">
    <!--临时用电验收 -->
    <SearchForm title="临时用电验收" :form-config="formConfig" @search="handleQuery" placeholder="验收人" :customKey="'name'">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:useElectricityCheck:add'">
            <el-button @click="openDrawer('add', null)" type="primary">新增验收记录</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:useElectricityCheck:export'">
            <el-button type="primary" plain @click="handleExport" class="batch-btn">台账导出</el-button>
          </WithPermission>
          <el-button
            v-permission="'system:useElectricityCheck:export'"
            :disabled="selectionList?.length != 1"
            type="primary"
            plain
            @click="customExport"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      @selection-change="handleSelectionChange"
      class="flex-1 no-border-table"
      border
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="验收类型" align="left" key="checkType" prop="checkType" :width="colWidths.checkType" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.checkType ? acceptanceType[scope.row.checkType] : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="验收人" align="left" key="checkPeople" prop="checkPeople" :width="colWidths.checkPeople" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.checkPeople[0]?.name }}</span>
        </template>
      </el-table-column>
      <el-table-column label="验收日期" align="left" key="checkDate" prop="checkDate" :width="colWidths.checkDate" min-width="150" sortable="custom">
        <template #default="scope">
          <span>{{ scope.row.checkDate ? scope.row.checkDate : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="150" />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:useElectricityCheck:edit'">
            <el-button link type="primary" @click="openDrawer('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:useElectricityCheck:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:useElectricityCheck:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <ElectricCheck ref="electricCheckRef" @update="update" />
    <TemporaryElectricityDetails ref="electricCheckDetailsRef" />
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'ELECTRIC_CHECK'" />
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import ElectricCheck from './ElectricCheck.vue';
import TemporaryElectricityDetails from './TemporaryElectricityDetails.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { getElectricList, deleteElectricCheck } from '@/data/temporaryElectricityUse/temporaryElectricityAcceptance/temporaryElectricityAcceptance';
import { storeToRefs } from 'pinia';
import { AcceptanceTypeOptions } from '@/views/SystemByCenter/enums';
const { mapper: acceptanceType } = AcceptanceTypeOptions;
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { SortType } from '@/enums/common';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, accountId, type: accountType } = userIdentity.value;
const TABLE_CONFIG_CODE = 'TMP_PWR_CHK_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const formConfig = reactive([
  { label: '验收类型', key: 'checkTypeList', type: 'checkbox', options: AcceptanceTypeOptions.options },
  { label: '验收人', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '验收日期',
    key: 'checkDate',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const electricCheckDetailsRef = ref();
const paginationParams = ref({ pageNumber: 1 });
const electricCheckRef = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({});

function handleQuery(params) {
  const { checkDate, ...restParams } = params || {};
  let startDate, endDate;
  if (checkDate && checkDate.length === 2) {
    [startDate, endDate] = checkDate;
  }
  searchData.value = {
    startDate,
    endDate,
    ...restParams,
  };
  getList();
}

// 列表排序事件
function handleSortChange(data) {
  const { prop, order } = data;
  if (prop && order) {
    const keyName = prop.replace(/([A-Z])/g, '_$1').toLowerCase();
    const pattern = order.replace(/ending$/, '');
    searchData.value.orders = [{ field: keyName, direction: pattern.toLocaleUpperCase() ?? '' }];
  } else {
    searchData.value.orders = [{ field: 'create_time', direction: SortType.DESC }];
  }
  getList();
}

const handleDetails = (row) => {
  if (electricCheckDetailsRef.value) {
    electricCheckDetailsRef.value.openDrawer(row);
  }
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteElectricCheck([id]);
    getList();
  });
};

const openDrawer = (type, row) => {
  const mergedObj = {
    ...row,
    orgId: orgId,
    projectId: projectId,
    accountId: accountId,
    accountType: accountType,
  };
  if (electricCheckRef.value) {
    const titleMap = {
      add: '新增验收记录',
      edit: '编辑验收记录',
    };
    const title = titleMap[type] || '';
    electricCheckRef.value.openDrawer(title, mergedObj, type);
  }
};
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
const handleExport = () => {
  ElMessage.warning('功能开发中！');
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
const update = () => {
  getList();
};

const getList = () => {
  const obj = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId || '',
    orgId: orgId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getElectricList(obj);
    tableData.value = rows;
    totals.value = total;
    selectionList.value = [];
  });
};
watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<style scoped lang="scss">
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
</style>
