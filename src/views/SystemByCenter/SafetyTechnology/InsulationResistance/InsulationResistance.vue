<template>
  <div class="flex flex-col h-full w-full pt-4">
    <!--绝缘电阻检测 -->
    <SearchForm
      title="绝缘电阻检测"
      :form-config="formConfig"
      @search="handleQuery"
      placeholder="仪表名称/检测人"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      :customKey="'keywords'">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:insulationTest:add'">
            <el-button @click="openDrawer('add', null)" type="primary">新增绝缘电阻检测</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:insulationTest:export'">
            <el-button class="batch-btn" type="primary" plain @click="handleExport">台账导出</el-button>
          </WithPermission>
          <el-button
            class="batch-btn"
            v-permission="'system:insulationTest:export'"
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
        key="projectName"
        prop="projectName"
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
      <el-table-column label="仪表名称" align="left" prop="ircName" :width="colWidths.ircName" min-width="200" show-overflow-tooltip />
      <el-table-column label="仪表型号" align="left" prop="ircCode" :width="colWidths.ircCode" min-width="100" show-overflow-tooltip />
      <el-table-column label="检测人" align="left" prop="checkPeople" :width="colWidths.checkPeople" min-width="100" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.checkPeople ? scope.row.checkPeople : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="检测日期"
        align="left"
        prop="checkDate"
        :width="colWidths.checkDate"
        min-width="100"
        show-overflow-tooltip
        sortable="custom" />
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
          <WithPermission :menu-code="'system:insulationTest:edit'">
            <el-button link type="primary" @click="openDrawer('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:insulationTest:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:insulationTest:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <InsulationResistanceForm ref="electricCheckRef" @update="update" />
    <InsulationResistanceDetails ref="electricCheckRefDetails" />
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'IRC_RESULTS_CHECK'" />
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
import InsulationResistanceForm from './InsulationResistanceForm.vue';
import InsulationResistanceDetails from './InsulationResistanceDetails.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { getIrcResultsList, deleteIrcResults } from '@/data/temporaryElectricityUse/insulationResistance/insulationResistance';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'INSUL_TEST_TABLE';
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
  { label: '仪表名称', key: 'ircName', type: 'input', props: { placeholder: '请输入' } },
  { label: '仪表型号', key: 'ircCode', type: 'input', props: { placeholder: '请输入' } },
  { label: '检测人', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '检测日期',
    key: 'checkDate',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const electricCheckRef = ref();
const electricCheckRefDetails = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'desc',
});

const handleExport = () => {
  ElMessage.warning('功能开发中');
};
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
  if (electricCheckRefDetails.value) {
    electricCheckRefDetails.value.openDrawer(row);
  }
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteIrcResults([id]);
    getList();
  });
};

const openDrawer = (type, row) => {
  const mergedObj = {
    orgId: orgId,
    projectId: projectId,
    orgIds: orgList.value.map((item) => item.id),
    ...row,
  };
  if (electricCheckRef.value) {
    const titleMap = {
      add: '新增绝缘电阻检测',
      edit: '编辑绝缘电阻检测',
    };
    const title = titleMap[type] || '';
    electricCheckRef.value.openDrawer(title, mergedObj);
  }
};

const update = () => {
  getList();
};

const getList = () => {
  const obj = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId,
    orgId: orgId,
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getIrcResultsList(obj);
    tableData.value = rows;
    totals.value = total;
    selectionList.value = [];
  });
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
