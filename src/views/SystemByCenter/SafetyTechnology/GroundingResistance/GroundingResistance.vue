<template>
  <div class="flex flex-col h-full w-full pt-4">
    <!--接地电阻检测列表 -->
    <SearchForm
      title="接地电阻检测"
      :form-config="formConfig"
      @search="handleQuery"
      placeholder="检测人"
      :customKey="'name'"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:resistanceTest:add'">
            <el-button @click="openDrawer('add', null)" type="primary">新增接地电阻检测</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:resistanceTest:export'">
            <el-button type="primary" plain @click="handleExport" class="batch-btn">台账导出</el-button>
          </WithPermission>
          <el-button
            class="batch-btn"
            v-permission="'system:resistanceTest:export'"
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
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="200"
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
      <el-table-column label="接地类别" align="left" prop="resistanceType" :width="colWidths.resistanceType" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.resistanceType ? acceptanceType[scope.row.resistanceType] : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="检测人"
        align="left"
        key="checkPeople"
        prop="checkPeople"
        :width="colWidths.checkPeople"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.checkPeople }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="检测日期"
        align="left"
        prop="checkDate"
        sortable="custom"
        :width="colWidths.checkDate"
        min-width="180"
        show-overflow-tooltip />
      <el-table-column label="创建人" align="left" column-key="createBy" :width="colWidths.createBy" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.createBy?.name ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="180"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:resistanceTest:edit'">
            <el-button link type="primary" @click="openDrawer('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:resistanceTest:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:resistanceTest:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <!-- 新增、编辑 -->
    <GroundingResistanceForm ref="electricCheckRef" @update="update" />
    <!-- 详情 -->
    <GroundingResistanceDetails ref="groundingResistanceDetails" />
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'GND_RES_CHECK'" />
  </div>
</template>
<script setup>
import { SortType } from '@/enums/common';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { ResistanceTypeOptions } from '@/views/SystemByCenter/enums';
const { mapper: acceptanceType } = ResistanceTypeOptions;
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import GroundingResistanceForm from './GroundingResistanceForm.vue';
import GroundingResistanceDetails from './GroundingResistanceDetails.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { getGroundingDetectionList, deleteGroundingDetection } from '@/data/temporaryElectricityUse/groundingResistance/groundingResistance';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'GROUND_TEST_TABLE';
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
  { label: '接地类别', key: 'resistanceTypeList', type: 'checkbox', options: ResistanceTypeOptions.options },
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
const groundingResistanceDetails = ref();
const totals = ref(0);
const tableData = ref([]);
const searchData = ref({
  sort: 'desc',
});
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
  if (groundingResistanceDetails.value) {
    groundingResistanceDetails.value.openDrawer(row);
  }
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteGroundingDetection([id]);
    getList();
  });
};
const handleExport = () => {
  ElMessage.warning('功能开发中！');
};

const openDrawer = (type, row) => {
  const mergedObj = {
    ...row,
    orgId: orgId,
    projectId: projectId,
  };
  if (electricCheckRef.value) {
    const titleMap = {
      add: '新增接地电阻检测',
      edit: '编辑接地电阻检测',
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
    // type: '1',
    projectId: projectId || '',
    orgId: orgId || '',
    orgIds: orgList.value.map((item) => item.id),
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getGroundingDetectionList(obj);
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
