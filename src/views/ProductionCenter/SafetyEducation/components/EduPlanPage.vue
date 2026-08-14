<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      title="教育培训计划"
      ref="SearchFormRef"
      :formConfig="filterConfig"
      :custom-key="'keywords'"
      @search="handleSearch"
      placeholder="培训计划名称">
      <template #buttonGroup>
        <div>
          <el-button class="batch-btn" v-permission="'eduPlan_export'" type="primary" @click="exportData" plain>台账导出</el-button>
          <el-button v-permission="'eduPlan_add'" type="primary" @click="showPlanDialog(null, 'add')" v-show="sectionInfo.isOwnSection"
            >新增计划</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="tableList"
      v-loading="loading"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full flex-1 no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        min-width="180"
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
        min-width="120"
        :width="colWidths.orgCode"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="培训计划名称" column-key="trainTitle" min-width="180" :width="colWidths.trainTitle" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.trainTitle ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="计划月份" column-key="planMonth" min-width="120" :width="colWidths.planMonth" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.planMonth ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="培训方式" column-key="trainMethod" min-width="140" :width="colWidths.trainMethod" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.trainMethod ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="培训对象" column-key="trainObject" min-width="180" :width="colWidths.trainObject" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.trainObject ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" column-key="createByName" min-width="120" :width="colWidths.createByName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        sortable="custom"
        prop="createTime"
        min-width="160"
        :width="colWidths.createTime"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="备注" prop="remark" min-width="160" :width="colWidths.remark" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.remark || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" min-width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button type="primary" v-permission="'eduPlan_edit'" link @click="showPlanDialog(row, 'edit')" v-show="sectionInfo.isOwnSection">
              编辑
            </el-button>
            <el-button type="primary" link @click="showPlanDialog(row, 'detail')"> 详情 </el-button>
            <el-button type="danger" v-permission="'eduPlan_del'" link @click="deleteDangerFunc(row)" v-show="sectionInfo.isOwnSection">
              删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <PlanDialog @refreshData="getDataList" ref="PlanDialogRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { download } from '@/utils/utils';
import { ref, watch, inject, computed, onMounted } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { SORT } from '../constants';
import { useSectionStore } from '@/store/sectionStore';
import { getEduPlanService, delEduPlanService } from '@/data/safetyEducation/index';
import PlanDialog from './PlanDialog.vue';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const PlanDialogRef = ref(null);
const loading = ref(false);
const TABLE_CONFIG_CODE = 'EDU_PLAN_CHECK_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const initTableConfig = async () => {
  if (tableConfigReady.value) return;
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
};

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const filterConfig = ref([
  { label: '培训计划名称', key: 'trainTitle', type: 'input', props: { placeholder: '请输入' } },
  { label: '计划月份', key: 'planMonth', type: 'date', props: { placeholder: '请选择', type: 'month', valueFormat: 'YYYY-MM' } },
  { label: '培训对象', key: 'trainObject', type: 'input', props: { placeholder: '请输入' } },
]);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { sort } = searchParams.value;
  searchParams.value = { ...params, sort };
  getDataList();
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

// 计划-dialog
function showPlanDialog(row, type) {
  PlanDialogRef.value.showDialog(row || null, type);
}
// 列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getEduPlanService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.rows;
      selectionList.value = [];
      total.value = res.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 导出
async function exportData() {
  const params = {
    ids: selectionList.value.map((item) => item.id),
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
  };
  await download('/system/bscEducationTrain/export', params);
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delEduPlanService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);
async function initTabData() {
  await initTableConfig();
  getDataList();
}
onMounted(initTableConfig);
defineExpose({
  initTabData,
});
</script>
<style scoped lang="scss"></style>
