<template>
  <!-- 问题库 -->
  <div class="w-full h-full overflow-hidden flex flex-col p-20px">
    <SearchForm
      class="searchBorderform"
      :formConfig="filterConfig"
      :custom-key="'keywords'"
      @search="handleSearch"
      placeholder="检查名称/项目名称/标段号/问题描述">
      <template #buttonGroup>
        <div>
          <el-button
            type="primary"
            :disabled="selectionList?.length == 0"
            plain
            @click="exportList"
            v-permission="'system:tripartiteinspection:export'"
            >word导出</el-button
          >
          <!-- <el-button :disabled="selectionList?.length != 1" type="primary" plain @click="customExport">自定义导出</el-button> -->
        </div>
      </template>
    </SearchForm>

    <el-table :data="checkQuestionTable" v-loading="loading" style="flex: 1" @selection-change="planningSelectionChange" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column align="center" label="检查名称" prop="checkName" show-overflow-toolti />
      <el-table-column align="center" label="项目名称" prop="inspectionItems" show-overflow-tooltip />
      <el-table-column align="center" label="标段号" prop="checkOrgIds" />
      <el-table-column align="center" label="检查日期" prop="inspectionDate" />
      <el-table-column align="center" label="问题描述" prop="problemDescription" show-overflow-tooltip />
      <el-table-column align="center" label="检查人" prop="inspectorsName" show-overflow-tooltip />

      <el-table-column label="操作" fixed="right" align="center" min-width="100">
        <template #default="{ row }">
          <el-button link type="primary" @click="addOrEditQuestion('edit', row)" v-permission="'system:tripartiteinspection:edit'">编辑</el-button>
          <el-button link type="primary" @click="questionDetail(row)" v-permission="'system:tripartiteinspection:detail'">详情</el-button>
          <el-button link el-button type="danger" @click="questionDel(row)" v-permission="'system:tripartiteinspection:delete'">删除</el-button>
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
    <!--编辑抽屉 -->
    <addEditDrawer ref="addEditDrawerRef" @save-success="getTableList"></addEditDrawer>
    <!-- 详情抽屉 -->
    <detailDrawerBank ref="detailDrawerBankRef"></detailDrawerBank>
    <!-- 自定义导出 -->
    <!-- <customExportDialog ref="customExportDialogRef" :configCode="'QUESTION_EXPORT'" /> -->
  </div>
</template>

<script setup>
import { download } from '@/utils/utils';
import { getFileUrlServiceList, getFileUrlServiceFilter, getFileUrlServiceDelete } from '@/data/tripartiteinspection/index';
// import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import addEditDrawer from './component/addEditDrawer.vue';
import detailDrawerBank from './component/detailDrawerBank.vue';
const addEditDrawerRef = ref(null);
const detailDrawerBankRef = ref(null);

const loading = ref(false);
//项目名称集合
const inspectionItemsList = ref([]);
//检查名称集合
const checkNameList = ref([]);
const filterConfig = ref([
  {
    label: '检查名称',
    key: 'checkName',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => checkNameList.value?.map((item) => ({ label: item, value: item })) || []),
  },
  {
    label: '项目名称',
    key: 'inspectionItems',
    type: 'select',
    props: { placeholder: '请选择' },
    options: computed(() => inspectionItemsList.value?.map((item) => ({ label: item, value: item })) || []),
  },
  {
    label: '标段号',
    key: 'checkOrgIds',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '问题描述',
    key: 'problemDescription',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '检查人',
    key: 'inspectorsName',
    type: 'input',
    props: { placeholder: '请输入' },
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
      valueFormat: 'YYYY-MM-DD',
      clearable: true,
    },
  },
]);

const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const defaultParamsNew = ref({
  checkDate: [],
  startTime: undefined,
  endTime: undefined,
});
const defaultParams = ref({});

const total = ref(0);
const checkQuestionTable = ref([]);

const handleSearch = (params) => {
  defaultParams.value = { ...defaultParamsNew.value, ...params };
  if (defaultParams.value.checkDate?.length > 0) {
    defaultParams.value.stratTime = params?.checkDate[0] ?? undefined;
    defaultParams.value.endTime = params?.checkDate[1] ?? undefined;
  }
  getTableList();
};

// 筛选项目名称和标段 和检查名称
const getFileUrlServiceFilterFunc = async (params) => {
  const res = await getFileUrlServiceFilter(params);
  // 项目名称
  if (params.type === '1') {
    inspectionItemsList.value = res?.data;
  }
  // 检查名称
  if (params.type === '3') {
    checkNameList.value = res?.data;
  }
  return [];
};
// 查询列表
const getTableList = async () => {
  try {
    loading.value = true;
    const params = {
      ...defaultParamsNew.value,
      ...defaultParams.value,
      ...paginationParams.value,
    };
    delete params.checkDate;
    const res = await getFileUrlServiceList(params);
    if (res.code === 200) {
      const list = res?.rows ?? [];
      checkQuestionTable.value = list.map((item) => {
        return {
          ...item,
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

const addOrEditQuestion = (type, row) => {
  addEditDrawerRef.value.open(type, row);
};

// 删除操作
const questionDel = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    try {
      const params = {
        ids: [row.id],
      };
      const res = await getFileUrlServiceDelete(params);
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
  };
  if (ids.length === 0) {
    delete params.ids;
  }
  await download('/system/Rectification/export', params);
};
// 自定义导出
// const customExportDialogRef = ref(null);
// const customExport = () => {
//   customExportDialogRef.value.showDialog(selectionList.value);
// };

onMounted(() => {
  getFileUrlServiceFilterFunc({ type: '1' }); //查询项目
  getFileUrlServiceFilterFunc({ type: '3' }); //查询检查名称
  getTableList();
});
</script>

<style lang="scss" scoped>
.searchBorderform {
  :deep(.searchBorder) {
    width: 300px !important;
  }
}
</style>
