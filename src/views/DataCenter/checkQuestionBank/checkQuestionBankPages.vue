<template>
  <div class="w-full h-full overflow-hidden p-20px flex flex-col">
    <!-- 检查问题库 -->
    <SearchForm
      ref="formSearchRef"
      @valueChange="valueChange"
      placeholder="检查人姓名"
      :form-config="formConfig"
      @search="handleSearch"
      :custom-key="'inspectorsName'">
      <template #buttonGroup>
        <el-button
          :disabled="selectionList.length === 0"
          @click="handleExport"
          class="mb-4"
          type="primary"
          v-permission="'system:checkQuestionBank:export'"
          plain
          >导出至常见问题库</el-button
        >
      </template>
    </SearchForm>

    <el-table
      class="flex-1"
      :data="tableData"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      v-loading="loading"
      @sort-change="sortChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="50" align="center" fixed />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column label="项目名称" align="center" key="proName" prop="proName" min-width="200" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.proName ? scope.row.proName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="center" key="orgCode" prop="orgCode" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="检查日期" align="center" key="inspectionDate" prop="inspectionDate" min-width="160" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.inspectionDate ? scope.row.inspectionDate : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="检查人" align="center" key="inspectorsName" prop="inspectorsName" min-width="120" show-overflow-tooltip>
      </el-table-column>
      <el-table-column label="检查人身份" align="center" key="inspectorsType" prop="inspectorsType" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>
            {{
              ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(scope.row.inspectorsType)
                ? '项目管理'
                : accountType[scope.row.inspectorsType] || '-'
            }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        label="整改截止时间"
        align="center"
        prop="deadlineRectification"
        min-width="160"
        how-overflow-tooltip
        sortable></el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" min-width="160" how-overflow-tooltip sortable></el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" v-permission="'system:checkQuestionBank:deatils'" @click="handleDetails(scope.row)">详情 </el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getTableList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>

    <detailDrawerBank ref="detailDrawerBankRef" :customModule="'COMPLETEDQUESTION'"></detailDrawerBank>
  </div>
</template>

<script setup>
import detailDrawerBank from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import { getProjectList } from '@/data/projectAccess';
import { querySelectionList } from '@/data/IdentityInterface';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, reactive, computed } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { useLoading } from '@/composables/useLoading';
import { getAllReviewList, exportCheckQuestion } from '@/data/checkQuestionBank/checkQuestionBank';
import { IdentityTypeOptions } from '@/data/IdentityApplication/IdentityApplication';
const { mapper: accountType } = IdentityTypeOptions;
const { loading, wrapLoading } = useLoading();

const detailDrawerBankRef = ref(null);
const total = ref(0);
const initPaginationParams = {
  orgIds: [],
  pageNumber: 1,
  pageSize: 10,
  createSort: 'DESC', //降序
};
const paginationParams = ref({ ...initPaginationParams });

const formSearchRef = ref();
const formConfig = reactive([
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectList.value),
  },
  { label: '标段号', key: 'orgId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => orgList.value) },
  {
    label: '检查人身份',
    key: 'inspectorsTypes',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => IdentityTypeOptions?.options),
  },
  {
    label: '检查日期',
    key: 'checkDate',
    type: 'date',
    props: {
      placeholder: '请输入',
      type: 'daterange',
      startPlaceholder: '开始时间',
      endPlaceholder: '结束时间',
      valueFormat: 'YYYY-MM-DD HH:mm',
      clearable: true,
    },
  },
  {
    label: '截止整改日期',
    key: 'deadlineRectification',
    type: 'date',
    props: { valueFormat: 'YYYY-MM-DD HH:mm:ss', clearable: true, placeholder: '请选择', style: { width: '100%' } },
  },
]);
const orgList = ref([]);
const projectList = ref([]);
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
let lastProjectIds = null;
const valueChange = async (val) => {
  if (val.projectIds === lastProjectIds) {
    return;
  }
  if (val.projectIds && val.projectIds.length > 0) {
    lastProjectIds = val.projectIds;
    orgList.value = [];
    let params = { ...val };
    delete params?.orgId;
    formSearchRef.value?.updateForm(params);
    console.log(formSearchRef.value);
    const pId = Array.isArray(val.projectIds) ? val.projectIds.join(',') : val.projectIds;
    const data = await querySelectionList({ projectId: pId });
    if (Array.isArray(data) && data?.length !== 0) {
      orgList.value = data.map((item) => {
        return {
          value: item.id,
          label: item.code,
        };
      });
    }
  } else {
    lastProjectIds = null;
  }
};

const handleExport = async () => {
  const ids = selectionList.value.map((item) => item.id);
  if (ids?.length <= 0) {
    ElMessage.warning('请选择导出的数据!');
    return;
  }
  exportCheckQuestion({ ids: ids }).then((res) => {
    ElMessage.success(res.msg);
  });
};

const handleSearch = (params) => {
  let processedParams = { ...params };
  paginationParams.value = { ...initPaginationParams, pageSize: paginationParams.value.pageSize, ...processedParams };
  const { inspectorsName, inspectorsTypes } = processedParams;
  if (inspectorsName) {
    paginationParams.value.inspectorsName = params.inspectorsName;
  }
  if (inspectorsTypes) {
    paginationParams.value.inspectorsTypes = inspectorsTypes.includes('PROJECT_MANAGER')
      ? ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY']
      : [inspectorsTypes];
  } else {
    delete paginationParams.value.inspectorsTypes;
  }
  const { checkDate } = paginationParams.value;
  if (checkDate?.length) {
    paginationParams.value.startTime = checkDate[0];
    paginationParams.value.endTime = checkDate[1];
  }

  getTableList();
};

const handleDetails = (row) => {
  if (!detailDrawerBankRef.value) return;
  detailDrawerBankRef.value.open(row);
};
// 排序
const sortChange = (data) => {
  if (!data.order) {
    return;
  }
  if (data.prop === 'deadlineRectification') {
    paginationParams.value.deadline = SORT_MAP[data.order];
  } else {
    paginationParams.value.createSort = SORT_MAP[data.order];
  }
  getTableList();
};
const tableData = ref([]);

const getTableList = async () => {
  wrapLoading(async () => {
    const params = {
      ...paginationParams.value,
    };
    const res = await getAllReviewList(params);

    tableData.value = res.rows;
    total.value = res.total;
  });
};

// 处理表格选择变化
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

const getProjectLists = async () => {
  await getProjectList().then((res) => {
    if (res.data) {
      projectList.value = res.data.map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
  });
};

onMounted(() => {
  getTableList();
  getProjectLists();
});
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
