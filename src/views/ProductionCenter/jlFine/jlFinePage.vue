<template>
  <div class="w-full h-full overflow-hidden flex flex-col gap-14px bg-[#f5f7fc]">
    <div class="min-h-280px flex-none grid grid-cols-[405px_1fr] gap-10px">
      <FineSummaryCard :summary="fineSummary" />
      <FineMonthlyChart :year="fineChartYear" :years="fineChartYears" :chart-data="fineMonthlyChartData" @year-change="handleFineChartYearChange" />
    </div>
    <div class="w-full min-h-0 overflow-hidden flex flex-col flex-1 bg-white rounded-12px p-4">
      <SearchForm
        class="flex-none"
        title="罚款记录"
        :formConfig="filterConfig"
        :custom-key="'punishedOrgName'"
        @reset="handleReset"
        @search="handleSearch"
        placeholder="被处罚单位">
        <template #buttonGroup>
          <div class="flex gap-x-5px">
            <el-button plain class="batch-btn" @click="handleExport" v-permission="'jlFine:export'">台账导出</el-button>
            <el-button type="primary" plain @click="showFineDialog('add')" v-permission="'jlFine:add'"> 新增 </el-button>
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        :data="fineTable"
        v-loading="loading"
        @sort-change="sortChange"
        @selection-change="detailedRulesSelectionChange"
        @header-dragend="handleHeaderDragend"
        row-key="id"
        border
        class="w-full flex-1 no-border-table">
        <el-table-column type="selection" width="55" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed />
        <el-table-column
          align="left"
          label="项目名称"
          prop="projectName"
          min-width="100"
          show-overflow-tooltip
          v-if="getTitleType('projectName')"
          :width="colWidths.projectName" />
        <el-table-column
          align="left"
          label="标段号"
          prop="jlOrgCode"
          min-width="100"
          show-overflow-tooltip
          v-if="getTitleType('bidSectionName')"
          :width="colWidths.projectName" />
        <el-table-column align="left" min-width="100" label="被处罚单位" column-key="orgCode" prop="orgCode" :width="colWidths.orgCode" />
        <el-table-column
          align="left"
          min-width="100"
          label="处罚金额"
          column-key="penaltyAmount"
          prop="penaltyAmount"
          :width="colWidths.penaltyAmount" />
        <el-table-column align="left" label="处罚日期" min-width="100" column-key="penaltyDate" prop="penaltyDate" :width="colWidths.penaltyDate" />
        <el-table-column align="left" label="创建人" min-width="100" column-key="createByName" prop="createBy?.name" :width="colWidths.createByName">
          <template #default="{ row }">
            <span>{{ row.createBy?.name || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" min-width="100" label="创建时间" sortable="custom" prop="createTime" :width="colWidths.projectName" />
        <el-table-column label="操作" fixed="right" align="left" min-width="100">
          <template #default="{ row }">
            <el-button v-show="sectionInfo.isOwnSection" link type="primary" @click="showFineDialog('edit', row)" v-permission="'jlFine:add'"
              >编辑</el-button
            >
            <el-button link type="primary" @click="showFineDialog('detail', row)" v-permission="'jlFine:detail'">详情</el-button>
            <el-button v-show="sectionInfo.isOwnSection" link el-button type="danger" @click="handleDelete(row)" v-permission="'jlFine:delete'"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        class="flex-none mt-auto"
        @change="() => getPersonnelList()"
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total">
      </BasePagination>
    </div>
    <FinePenaltyDialog ref="finePenaltyDialogRef" @refresh-data="getPenaltFunc" />
  </div>
</template>

<script setup>
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getJlFineList, delJlFine, getJlOrgSectionList, getJlFineSummary, getJlFineMonth } from '@/data/productionCenter/jlFine';
import BasePagination from '@/components/base/BasePagination.vue';
import FineSummaryCard from './component/FineSummaryCard.vue';
import FineMonthlyChart from './component/FineMonthlyChart.vue';
import FinePenaltyDialog from './component/FinePenaltyDialog.vue';
import { ref, onMounted, watch, inject, computed } from 'vue';
import { download } from '@/utils/utils';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
// import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import dayjs from 'dayjs';
import { useTableColStore } from '@/store/tableColStore';
const TABLE_CONFIG_CODE = 'JL_FINE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { sectionId, projectId } = storeToRefs(useSectionStore());
// const { userIdentity } = storeToRefs(useUserStore());
// const { projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const finePenaltyDialogRef = ref(null);
const fineSummary = ref({
  penaltyTotalAmount: 0,
  penaltyTotalCount: 0,
  monthNewCount: {
    currentMonthCount: 0,
    compareLastMonthCount: 0,
  },
  penaltyOrgList: [],
});
const currentYear = dayjs().year();
const fineChartYear = ref(String(currentYear));
// 年份下拉范围：当前年前 4 年至当前年
const fineChartYears = ref(Array.from({ length: 5 }, (_, index) => String(currentYear - 4 + index)));
const fineMonthlyChartData = ref([]);
const handleFineChartYearChange = (year) => {
  fineChartYear.value = year;
  getFineSummaryMonthFunc(); // 获取汇总月度统计
};
const showFineDialog = (type, row) => {
  finePenaltyDialogRef.value?.showDialog(type, row);
};
const punishedList = ref([]);
const filterConfig = computed(() => [
  {
    label: '被处罚单位',
    key: 'punishedOrgIds',
    type: 'select',
    options: punishedList.value,
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
  },
  {
    label: '处罚日期',
    key: 'outCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const handleReset = () => {
  paginationParams.value.pageNumber = 1;
  exportParams.value = {
    // orgIds: orgList.value.map((item) => item.id),
    jlOrgIds: orgList.value.map((item) => item.id),
    projectId: projectId.value,
  };
  // getPersonnelList();
};
const handleSearch = (params) => {
  let { projectId, sort, jlOrgIds } = exportParams.value;
  exportParams.value = { sort, jlOrgIds, projectId, ...params };
  exportParams.value.penaltyDateStart = params.outCreateTime ? params.outCreateTime[0] : null;
  exportParams.value.penaltyDateEnd = params.outCreateTime ? params.outCreateTime[1] : null;
  delete exportParams.value.outCreateTime;
  getPersonnelList();
};
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};

const fineTable = ref([]);
const loading = ref(false);
const total = ref(10);
const paginationParams = ref({ pageNumber: 1 });
const exportParams = ref({
  jlOrgIds: orgList.value.map((item) => item.id),
  // jlOrgId: sectionId.value,
  projectId: projectId.value,
});
function sortChange(data) {
  if (!data.order) {
    return;
  }
  exportParams.value.sort = SORT_MAP[data.order];
  getPersonnelList();
}
const selectionList = ref([]);
const detailedRulesSelectionChange = (selection) => {
  selectionList.value = selection;
};
const getPersonnelList = async () => {
  loading.value = true;
  const res = await getJlFineList({
    ...exportParams.value,
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
  });
  loading.value = false;
  if (res.code === 200) {
    fineTable.value = res.rows || [];
    total.value = res.total || 0;
  }
};

// 获取施工标段列表，作为被处罚单位的选项
const getBuildOrgList = async () => {
  const res = await getJlOrgSectionList({ jlOrgId: sectionId.value });
  if (res?.data) {
    punishedList.value = res?.data?.map((item) => ({ value: item.orgId, label: `${item?.orgCode ?? ''}-${item.orgName}` })) ?? [];
  }
};

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delJlFine(row.id).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        getPersonnelList();
        getFineSummaryFunc(); // 获取汇总数据
        getFineSummaryMonthFunc(); // 获取汇总月度统计
      }
    });
  });
};
// 台账导出
const handleExport = async () => {
  const params = {
    ...exportParams.value,
    ...paginationParams.value,
  };

  if (selectionList.value.length > 0) {
    params.ids = selectionList.value.map((item) => item.id);
  }
  await download('/system/bscPenaltyRecord/exportLedger', params);
};
//汇总数据左上角
const getFineSummaryFunc = async () => {
  const res = await getJlFineSummary({ jlOrgIds: orgList.value.map((item) => item.id), projectId: projectId.value });
  if (res.code === 200) {
    fineSummary.value = res.data || {};
  }
};
//汇总月度统计右上角
const getFineSummaryMonthFunc = async () => {
  const res = await getJlFineMonth({ jlOrgIds: orgList.value.map((item) => item.id), projectId: projectId.value, year: fineChartYear.value });
  if (res.code === 200) {
    fineMonthlyChartData.value = res.data || [];
  }
};
// 新增/编辑/详情后刷新列表和汇总数据
const getPenaltFunc = async () => {
  getPersonnelList();
  getFineSummaryFunc(); // 获取汇总数据
  getFineSummaryMonthFunc(); // 获取汇总月度统计
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    exportParams.value = {
      jlOrgIds: orgList.value.map((item) => item.id),
      projectId: projectId.value,
    };
    getPersonnelList(); // 获取列表数据;
    getBuildOrgList(); // 获取施工标段列表，作为被处罚单位的选项
    getFineSummaryFunc(); // 获取汇总数据
    getFineSummaryMonthFunc(); // 获取汇总月度统计
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getPersonnelList(); // 获取列表数据;
  getBuildOrgList(); // 获取施工标段列表，作为被处罚单位的选项
  getFineSummaryFunc(); // 获取汇总数据
  getFineSummaryMonthFunc(); // 获取汇总月度统计
});
</script>

<style lang="scss" scoped></style>
