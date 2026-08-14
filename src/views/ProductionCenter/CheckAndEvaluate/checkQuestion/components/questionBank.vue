<template>
  <!-- 问题库 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      :batch-actions="['问题下发', '问题撤销', '台账导出', '自定义导出']"
      :formConfig="filterConfig"
      :custom-key="'keywords'"
      batch-button-position="original"
      @search="handleSearch"
      placeholder="检查人姓名">
      <template #buttonGroup>
        <div>
          <template v-if="getCurOrgAndProjectId()?.isOwnSection">
            <el-button
              v-permission="'checkQuestion:withdrawQuestion'"
              type="primary"
              :disabled="selectionList?.length === 0"
              plain
              @click="withdrawQuestion()"
              >问题撤销</el-button
            >
            <el-button v-permission="'checkQuestion:issuedQuestion'" type="primary" :disabled="agreeIssued" plain @click="issuedQuestion"
              >问题下发</el-button
            >
            <el-button v-permission="'checkQuestion:addQuestion'" type="primary" @click="addOrEditQuestion('add')">新增问题</el-button>
          </template>
          <el-button v-permission="'checkQuestion:exportquestion'" type="primary" plain @click="exportList">台账导出</el-button>
          <el-button v-permission="'checkQuestion:exportquestion'" :disabled="selectionList?.length != 1" type="primary" plain @click="customExport"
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
      row-key="id"
      border
      :default-sort="{ prop: 'createTime', order: 'descending' }"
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
      <el-table-column align="left" label="检查日期" prop="inspectionDate" :width="colWidths.inspectionDate" />
      <el-table-column align="left" label="检查人" prop="inspectorsName" :width="colWidths.inspectorsName" />
      <el-table-column align="left" label="检查人身份" prop="inspectorsType" :width="colWidths.inspectorsType">
        <template #default="{ row }">
          {{ getIdentityTypeLabel(row.inspectorsType) }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="问题状态" prop="problemStatus" :width="colWidths.problemStatus">
        <template #default="{ row }">
          <DictTag
            class="text-tag"
            round
            :options="objectToTagsEnum(questionTag)"
            :value="row?.isAgreeIssued ? 'TO_BE_ISSUED' : row?.problemStatus" />
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" sortable="custom" />
      <el-table-column label="操作" fixed="right" align="left" min-width="100" :resizable="false">
        <template #default="{ row }">
          <el-button
            v-permission="'checkQuestion:editQuestion'"
            link
            type="primary"
            v-if="
              getCurOrgAndProjectId()?.isOwnSection &&
              (row?.problemStatus === 'TO_BE_ISSUED' ||
                row?.problemStatus === 'REVOKED' ||
                (row?.problemStatus === 'TO_BE_IMPROVED' && row?.checkOrgIds === userIdentity?.orgId))
            "
            @click="addOrEditQuestion('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
          <el-button
            v-permission="'checkQuestion:delQuestion'"
            link
            el-button
            type="danger"
            v-if="
              getCurOrgAndProjectId()?.isOwnSection &&
              (row?.problemStatus === 'TO_BE_ISSUED' ||
                row?.problemStatus === 'REVOKED' ||
                (row?.problemStatus === 'TO_BE_IMPROVED' && row?.checkOrgIds === userIdentity?.orgId))
            "
            @click="questionDel(row)"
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
    <addEditDrawer ref="addEditDrawerRef" @save-success="getTableList"></addEditDrawer>
    <detailDrawerBank ref="detailDrawerBankRef" :customModule="'QUESTIONBANK'"></detailDrawerBank>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'QUESTION_EXPORT'" />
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
import { getQuestionList, delQuestion, batchQuestion, withdrawQuestionApi } from '@/data/checkQuestion/checkQuestion';
import { useSectionStore } from '@/store/sectionStore';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import addEditDrawer from './addEditDrawer.vue';
import detailDrawerBank from './detailDrawerBank.vue';
import { useTableColStore } from '@/store/tableColStore';
const addEditDrawerRef = ref(null);
const detailDrawerBankRef = ref(null);
const TABLE_CONFIG_CODE = 'QUES_BANK_TABLE';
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
    // 注：此处筛选传参 因 checkAgreeIssued 判断会导致实际为待完善的会展示待下发 暂时拿掉
    label: '问题状态',
    key: 'typeAuto',
    type: 'radio',
    options: [
      { label: '待下发', value: 'TO_BE_ISSUED' },
      { label: '待完善', value: 'TO_BE_IMPROVED' },
    ],
  },
];

const identityTypeMap = filterOptions.reduce((map, option) => {
  map[option.value] = option.label;
  return map;
}, {});

// 下发条件
const agreeIssued = computed(() => {
  // return selectionList.value?.some((item) => item.isAgreeIssued === false);
  // 注：以上判断仅适用于 选择数据的checkOrgIds 和 用户的orgId 相同时，但如果是监理要下发给施工，则会导致无法点击下发；
  return false;
});
// 待下发状态判断
const checkAgreeIssued = (item) => {
  return (
    item?.checkOrgIds === userIdentity.value?.orgId &&
    item?.problemStatus === 'TO_BE_IMPROVED' &&
    item?.selectDepartment !== null &&
    item?.selectDepartment !== ''
  );
};
// 转换方法
const getIdentityTypeLabel = (type) => {
  return identityTypeMap[type] || type; // 如果找不到映射，显示原始值
};

const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const defaultParamsNew = ref({
  checkDate: [],
  startTime: undefined,
  endTime: undefined,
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
      projectId: projectId,
      buttonType: 'PROBLEM_BASE',
    };
    delete params.checkDate;
    const res = await getQuestionList(params);
    if (res.code === 200) {
      const list = res?.rows ?? [];
      checkQuestionTable.value = list.map((item) => {
        return {
          ...item,
          isAgreeIssued: checkAgreeIssued(item),
        };
      });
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
  defaultParams.value.createSort = SORT_MAP[data.order];
  getTableList();
};
const addOrEditQuestion = (type, row) => {
  addEditDrawerRef.value.open(type, row);
};
// 下发问题
const issuedQuestion = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条记录');
    return;
  }
  try {
    loading.value = true;
    const params = {
      ids: selectionList.value.map((item) => item.id),
    };
    const res = await batchQuestion(params);
    if (res.code === 200) {
      ElMessage.success('下发成功');
      getTableList();
    }
  } catch (error) {
    console.log(error, '下发失败');
  } finally {
    loading.value = false;
  }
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
// 删除操作
const questionDel = (row) => {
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
    buttonType: 'PROBLEM_BASE',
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
