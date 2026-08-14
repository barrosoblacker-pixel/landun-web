<template>
  <div class="flex flex-col h-full w-full pt-4">
    <!--电工巡查列表 -->
    <SearchForm
      title="电工巡查记录"
      :form-config="formConfig"
      @search="handleQuery"
      placeholder="巡查人"
      :customKey="'name'"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:patrolRecords:add'">
            <el-button @click="openDrawer('add', null)" type="primary">新增巡查记录</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:patrolRecords:export'">
            <el-button type="primary" plain @click="handleExport" class="batch-btn">台账导出</el-button>
          </WithPermission>
          <el-button
            class="batch-btn"
            v-permission="'system:patrolRecords:export'"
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
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading"
      class="flex-1 no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        column-key="projectName"
        prop="orgName"
        :width="colWidths.projectName"
        min-width="150"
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
        min-width="100"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="巡查日期"
        align="left"
        prop="patrolDate"
        :width="colWidths.patrolDate"
        min-width="200"
        show-overflow-tooltip
        sortable="custom" />
      <el-table-column label="巡查人" align="left" prop="patrolPeople" :width="colWidths.patrolPeople" min-width="100" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ getPeopleName(scope.row.patrolPeople) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" prop="createBy" :width="colWidths.createBy" min-width="100" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.createBy ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="150"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:patrolRecords:edit'">
            <el-button link type="primary" @click="openDrawer('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:patrolRecords:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:patrolRecords:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <ElectricianPatrolsForm ref="electricianPatrolsFormRef" @update="update" />
    <ElectricianPatrolsDetails ref="electricianPatrolsDetails" />
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'ELEC_INSPECTION'" />
  </div>
</template>
<script setup>
import { SortType } from '@/enums/common';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import ElectricianPatrolsForm from './ElectricianPatrolsForm.vue';
import ElectricianPatrolsDetails from './ElectricianPatrolsDetails.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { getElecInspectionList, deleteElecInspection } from '@/data/temporaryElectricityUse/electricianPatrols/electricianPatrols';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { projectId, orgId, name } = userIdentity.value;
const TABLE_CONFIG_CODE = 'ELEC_PATROL_TABLE';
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
  { label: '巡查人', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '巡查日期',
    key: 'patrolDate',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const electricianPatrolsFormRef = ref();
const electricianPatrolsDetails = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'desc',
});

function handleQuery(params) {
  const { patrolDate, ...restParams } = params || {};
  let startDate, endDate;
  if (patrolDate && patrolDate.length === 2) {
    [startDate, endDate] = patrolDate;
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

const handleExport = () => {
  ElMessage.warning('功能开发中！');
};

const handleDetails = (row) => {
  if (electricianPatrolsDetails.value) {
    electricianPatrolsDetails.value.openDrawer(row);
  }
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteElecInspection([id]);
    getList();
  });
};

const openDrawer = (type, row) => {
  const mergedObj = {
    ...row,
    orgId: orgId,
    projectId: projectId,
    accountName: name,
  };
  if (electricianPatrolsFormRef.value) {
    const titleMap = {
      add: '新增巡查记录',
      edit: '编辑巡查记录',
    };
    const title = titleMap[type] || '';
    electricianPatrolsFormRef.value.openDrawer(title, row, mergedObj);
  }
};

const update = () => {
  getList();
};

const getList = () => {
  const obj = {
    orgIds: orgList.value.map((item) => item.id),
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    orgId: orgId || '',
    projectId: projectId || '',
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getElecInspectionList(obj);
    tableData.value = rows;
    totals.value = total;
    selectionList.value = [];
  });
};

const getPeopleName = (row) => {
  const data = JSON.parse(row);
  return data.map((item) => item.name).join(',');
};
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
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
<style scoped lang="scss"></style>
