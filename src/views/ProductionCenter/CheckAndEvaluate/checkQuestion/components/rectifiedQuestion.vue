<template>
  <!-- 待整改问题 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm :batch-actions="['问题撤销']" :formConfig="filterConfig" :custom-key="'keywords'" @search="handleSearch" placeholder="检查人姓名">
      <template #buttonGroup>
        <div>
          <el-button class="batch-btn" v-permission="'checkQuestion:exportquestion'" type="primary" plain @click="exportList">台账导出</el-button>
          <el-button
            class="batch-btn"
            type="primary"
            v-permission="'checkQuestion:exportWithdrawQuestion'"
            :disabled="selectionList?.length === 0"
            plain
            @click="withdrawQuestion()"
            >问题撤销</el-button
          >
          <el-button
            class="batch-btn"
            v-permission="'checkQuestion:exportquestion'"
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
      :data="checkQuestionTable"
      v-loading="loading"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      style="flex: 1"
      @selection-change="planningSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      row-key="id"
      border
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        label="项目名称"
        prop="proName"
        :width="colWidths.proName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')" />
      <el-table-column
        align="left"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')" />
      <el-table-column align="left" label="检查日期" prop="inspectionDate" :width="colWidths.inspectionDate" show-overflow-tooltip />
      <el-table-column align="left" label="检查人" prop="inspectorsName" :width="colWidths.inspectorsName" show-overflow-tooltip />
      <el-table-column align="left" label="检查人身份" prop="inspectorsType" :width="colWidths.inspectorsType" show-overflow-tooltip>
        <template #default="{ row }">
          {{ getIdentityTypeLabel(row.inspectorsType) }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="整改状态" prop="problemStatus" :width="colWidths.problemStatus" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag class="text-tag" round :options="objectToTagsEnum(questionTag)" :value="row?.problemStatus" />
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="整改截止时间"
        min-width="150"
        prop="deadlineRectification"
        :width="colWidths.deadlineRectification"
        sortable
        show-overflow-tooltip />
      <el-table-column align="left" label="创建时间" min-width="150" prop="createTime" :width="colWidths.createTime" sortable show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" min-width="100" show-overflow-tooltip :resizable="false">
        <template #default="{ row }">
          <el-button
            v-permission="'checkQuestion:rectifiedAnswer'"
            link
            type="primary"
            :disabled="row?.issuesRectified !== true"
            v-if="getCurOrgAndProjectId()?.isOwnSection"
            @click="rectifiedAnswer(row)"
            >整改回复</el-button
          >
          <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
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
    <detailDrawerBank ref="detailDrawerBankRef" :customModule="'RECTIFIEDQUESTION'"></detailDrawerBank>
    <rectifiedQuestionAnswer
      ref="rectifiedQuestionAnswerRef"
      @save-success="getTableList"
      :customModule="'RECTIFIEDQUESTION'"></rectifiedQuestionAnswer>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'STATUS_PENDING'" />
  </div>
</template>

<script setup>
import { objectToTagsEnum, download } from '@/utils/utils';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, watch, computed } from 'vue';
import { IdentityTypeOptions } from '@/enums/global';
import { getQuestionList, withdrawQuestionApi } from '@/data/checkQuestion/checkQuestion';
import { useSectionStore } from '@/store/sectionStore';
// import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import detailDrawerBank from './detailDrawerBank.vue';
import rectifiedQuestionAnswer from './rectifiedQuestionAnswer.vue';
import { useTableColStore } from '@/store/tableColStore';
const detailDrawerBankRef = ref(null);
const rectifiedQuestionAnswerRef = ref(null);
const TABLE_CONFIG_CODE = 'QUES_RECTIFY_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { options: filterOptions } = IdentityTypeOptions;
const personOptions = filterOptions.filter((option) => !['ADMIN', 'WORKER', 'PROJECT_MANAGER'].includes(option.value));
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
import { questionTag } from './enum';
import { getCurOrgAndProjectId } from '@/utils/section';
const options = [
  { label: '待整改', value: 'TO_BE_RECTIFIED' },
  { label: '已超时', value: 'TIME_EXPIRED' },
  { label: '复查未通过', value: 'THE_REVIEW_HAS_NOT_BEEN_PASSED' },
];
const filterConfig = [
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
    label: '检查人',
    key: 'inspectorsName',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '检查人身份',
    key: 'inspectorsType',
    type: 'select',
    options: personOptions,
    props: { placeholder: '请选择' },
  },
  {
    label: '整改状态',
    key: 'multipleChoice',
    type: 'checkbox',
    options: options,
  },
];

const identityTypeMap = filterOptions.reduce((map, option) => {
  map[option.value] = option.label;
  return map;
}, {});

// 转换方法
const getIdentityTypeLabel = (type) => {
  return identityTypeMap[type] || type; // 如果找不到映射，显示原始值
};

const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const defaultParamsNew = ref({
  checkDate: [],
  stratTime: '',
  endTime: '',
  createSort: 'DESC', //降序
});
const defaultParams = ref({ orgIds: orgId ? [orgId] : [] });
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const total = ref(0);
const checkQuestionTable = ref([]);

const handleSearch = (params) => {
  defaultParams.value = { ...defaultParamsNew.value, ...params, orgIds: orgList.value?.map((item) => item.id) || [] };
  if (defaultParams.value.checkDate?.length > 0) {
    defaultParams.value.stratTime = params?.checkDate[0] ?? undefined;
    defaultParams.value.endTime = params?.checkDate[1] ?? undefined;
  }
  getTableList();
};
// 查询列表
const getTableList = async () => {
  try {
    loading.value = true;
    defaultParams.value.orgIds = orgList.value.map((item) => item.id);
    const params = {
      ...defaultParamsNew.value,
      ...defaultParams.value,
      ...paginationParams.value,
      projectId: projectId, //
      buttonType: 'ISSUES_TO_BE_RECTIFIED',
    };
    delete params.checkDate;
    const res = await getQuestionList(params);
    if (res.code === 200) {
      checkQuestionTable.value = res?.rows ?? [];
      total.value = res?.total ?? 0;
    }
  } catch (error) {
    console.log(error, '查询列表错误');
  } finally {
    loading.value = false;
  }
};
const sortChange = (data) => {
  if (!data.order) {
    return;
  }
  if (data.prop === 'deadlineRectification') {
    defaultParams.value.deadline = SORT_MAP[data.order];
  } else {
    defaultParams.value.createSort = SORT_MAP[data.order];
  }
  getTableList();
};
const rectifiedAnswer = (row) => {
  rectifiedQuestionAnswerRef.value.open(row, 'ISSUES_TO_BE_RECTIFIED');
};
// 详情逻辑
const questionDetail = (row) => {
  detailDrawerBankRef.value.open(row);
};

const selectionList = ref([]);
const planningSelectionChange = (selection) => {
  selectionList.value = selection;
};

const exportList = async () => {
  const ids = selectionList.value.map((item) => item.id);
  const params = {
    ids: ids,
    buttonType: 'ISSUES_TO_BE_RECTIFIED',
  };
  if (ids.length === 0) {
    params.orgIds = orgList.value.map((item) => item.id) || (orgId ? [orgId] : []);
    delete params.ids;
  }
  await download('/system/Rectification/reviewList/export', params);
};
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog(selectionList.value);
};
// 撤销问题
const withdrawQuestion = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条记录');
    return;
  }
  withdrawQuestionApi({
    ids: selectionList.value.map((item) => item.id),
    orgId: userIdentity.value?.orgId,
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success('撤销成功');
        getTableList();
      }
    })
    .catch((error) => {
      console.log(error, '撤销失败');
    });
};
watch(
  () => orgList.value,
  () => {
    getTableList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await getTableList();
});
</script>

<style lang="scss" scoped></style>
