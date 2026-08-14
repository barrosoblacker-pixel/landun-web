<template>
  <!-- 已整改问题 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm :formConfig="filterConfig" :custom-key="'keywords'" @search="handleSearch" placeholder="检查人姓名">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'checkQuestion:exportquestion'" type="primary" plain @click="exportList">台账导出</el-button>
          <el-button v-permission="'checkQuestion:exportquestion'" type="primary" :disabled="selectionList?.length != 1" plain @click="customExport"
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
        prop="deadlineRectification"
        :width="colWidths.deadlineRectification"
        sortable
        show-overflow-tooltip />
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" sortable show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="left" min-width="100" show-overflow-tooltip :resizable="false">
        <template #default="{ row }">
          <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
          <el-button
            v-permission="'checkQuestion:delQuestion'"
            link
            type="danger"
            v-if="getCurOrgAndProjectId()?.isOwnSection"
            @click="delDetail(row)"
            >删除</el-button
          >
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
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'STATUS_COMPLETED'" />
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
import { getQuestionList, delQuestion } from '@/data/checkQuestion/checkQuestion';
import { useSectionStore } from '@/store/sectionStore';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import detailDrawerBank from './detailDrawerBank.vue';
import { useTableColStore } from '@/store/tableColStore';
const detailDrawerBankRef = ref(null);
const TABLE_CONFIG_CODE = 'QUES_DONE_TABLE';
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
import { questionTag } from './enum';
import { getCurOrgAndProjectId } from '@/utils/section';
const loading = ref(false);
const options = [
  { label: '已整改', value: 'RECTIFIED' },
  { label: '超时整改', value: 'OVERTIME_RECTIFICATION' },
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
  {
    label: '截止整改日期',
    key: 'deadlineRectification',
    type: 'date',
    props: { valueFormat: 'YYYY-MM-DD HH:mm:ss', clearable: true, placeholder: '请选择', style: { width: '100%' } },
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

const delDetail = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    try {
      const params = {
        ids: [row.id],
      };
      const res = await delQuestion(params);
      if (res.code === 200) {
        ElMessage.success('删除成功');
        getTableList();
      }
    } catch (error) {
      console.log(error, '删除失败');
    } finally {
      loading.value = false;
    }
  });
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
      buttonType: 'RECTIFIED_ISSUES',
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
  console.log(data, 'data');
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
    buttonType: 'RECTIFIED_ISSUES',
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
