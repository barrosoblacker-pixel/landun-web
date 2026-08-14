<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 演练记录 -->
    <SearchForm :formConfig="[]" :customKey="'planName'" @search="supervisionTreeFunc" placeholder="计划名称">
      <template #buttonGroup>
        <div class="flex items-center gap-2">
          <el-button
            v-permission="'systemCenter:drillRecordAddOrEdit'"
            type="primary"
            v-show="sectionInfo.isOwnSection"
            @click="showRecordDialog('add')"
            >新增演练记录</el-button
          >
          <el-button
            class="batch-btn"
            :disabled="!selectedUsers?.length"
            v-permission="'systemCenter:drillRecordExport'"
            type="primary"
            plain
            @click="exportExcel"
            >台账导出</el-button
          >
          <el-button
            class="batch-btn"
            :disabled="selectedUsers?.length != 1"
            v-permission="'systemCenter:drillRecordExport'"
            type="primary"
            plain
            @click="customExport"
            >自定义导出</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      @selection-change="handleSelectionChange"
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      :default-sort="{ prop: 'years', order: 'ascending' }"
      @sort-change="sortChange"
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
        min-width="100"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="100"
        show-overflow-tooltip
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="关联计划名称" show-overflow-tooltip align="left" prop="planName" :width="colWidths.planName" min-width="150">
        <template #default="scope">
          <span>{{ scope.row.planName ? scope.row.planName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="演练日期" align="left" prop="time" :width="colWidths.time" min-width="120"> </el-table-column>
      <el-table-column label="创建人" align="left" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.createBy?.name ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="left" prop="createTime" sortable="createTime" :width="colWidths.createTime" min-width="150">
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              v-permission="'systemCenter:drillRecordAddOrEdit'"
              link
              type="primary"
              v-show="sectionInfo.isOwnSection"
              @click="showRecordDialog('edit', row)"
              >编辑</el-button
            >
            <el-button link v-permission="'systemCenter:drillRecordDetail'" type="primary" @click="showRecordDialog('detail', row)">详情</el-button>
            <el-button
              v-permission="'systemCenter:drillRecordDelete'"
              link
              type="danger"
              v-show="sectionInfo.isOwnSection"
              @click="deletePartyFunc(row)"
              >删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getPartyList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <recordDialog ref="recordDialogRef" @obtainList="getPartyList"></recordDialog>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'STATUS_DRILL'" />
  </div>
</template>

<script setup>
import { ref, onMounted, inject, watch, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { useLoading } from '@/composables/useLoading';
import { bscEmergencyLogGetPage, bscEmergencyLogDelete } from '@/data/EmergencyResources/drillPlan';
import recordDialog from '@/views/ProductionCenter/emergencyManagement/emergencyDrill/components/recordDialog.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import { download } from '@/utils/utils';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { loading, wrapLoading } = useLoading();
const TABLE_CONFIG_CODE = 'DRILL_RECORD_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
// const { loading: addLoading, wrapLoading: updateDrillLoading } = useLoading();

const total = ref(0);
const paginationParams = ref({ pageNumber: 1 });
const exportParams = ref({
  orgId: userIdentity.value.orgId,
  orgIds: [],
  projectId: userIdentity.value.projectId,
});
//搜索
const supervisionTreeFunc = (params) => {
  exportParams.value = { ...exportParams.value, ...params };
  getPartyList();
};
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
// 排序
const sortChange = (data) => {
  exportParams.value.sort = SORT_MAP[data.order];
  getPartyList();
};
const tableData = ref([]);

const getPartyList = async () => {
  wrapLoading(async () => {
    const params = {
      ...paginationParams.value,
      ...exportParams.value,
    };
    params.orgIds = orgList.value.map((item) => item.id);
    if (params.orgIds.length > 0) {
      delete params.orgId;
    }
    const res = await bscEmergencyLogGetPage(params);

    tableData.value = res.rows;
    total.value = res.total;
  });
};
const deletePartyFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await bscEmergencyLogDelete(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功');
      getPartyList();
    });
  });
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const recordDialogRef = ref(null);
const showRecordDialog = (type, row) => {
  recordDialogRef.value.handleDrawerVisible(type, row);
};
const exportExcel = async () => {
  await download('system/bscEmergencyLog/export', { ...exportParams.value, ids: selectedUsers.value.map((item) => item.id) });
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectedUsers.value);
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getPartyList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getPartyList();
});
</script>
