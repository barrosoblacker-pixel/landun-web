<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col pb-[20px]">
    <SearchForm class="pt-4" :formConfig="filterConfig" @search="handleSearch" :customKey="'keyWords'" placeholder="问题描述/依据">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain @click="addDangersFunc('add')" v-permission="'system:commonProblems:add'">新增</el-button>
          <el-button type="primary" plain @click="goImportFunc()" v-permission="'system:commonProblems:Import'">导入</el-button>
          <el-button type="primary" plain @click="handleExport()" v-permission="'system:commonProblems:Export'">导出</el-button>
          <el-button type="danger" plain @click="batchDeleteDangerFunc()" v-permission="'system:commonProblems:Delete'">批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="commonProblemsTable"
      style="flex: 1"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="作业活动/工艺类型" prop="questionCategoryName" width="240">
        <template #default="{ row }">
          {{ row.questionCategoryName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="危险有害因素" prop="questionTypeName" width="240" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.questionTypeName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="可能导致的事故类型" prop="typeFinallyName" width="240" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.typeFinallyName ?? '-' }}
        </template>
      </el-table-column>
      <!-- TODO show-overflow-tooltip 样式优化 -->
      <el-table-column align="center" label="问题描述" prop="dangerDescription" width="240" show-overflow-tooltip />
      <el-table-column align="center" label="标准规范依据" prop="accordingTo" width="240" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.accordingTo !== '' ? row.accordingTo : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="法律法规依据" prop="regulatoryBasis" width="240" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.regulatoryBasis !== '' ? row.regulatoryBasis : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="重大事故隐患依据" prop="basisMajorAccidentHazards" width="240" show-overflow-tooltip />
      <el-table-column align="center" label="创建人" prop="createBy" width="100">
        <template #default="{ row }">
          {{ row.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" prop="createTime" width="200" />
      <el-table-column align="center" label="最近更新人" prop="updateBy" width="100">
        <template #default="{ row }">
          {{ row.updateBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="更新时间" prop="updateTime" width="100" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="editDangerListFunc('edit', row.id)" v-permission="'system:commonProblems:Editor'">编辑 </el-button>
          <el-button link type="primary" @click="editDangerListFunc('deta', row.id)" v-permission="'system:commonProblems:Details'">详情 </el-button>
          <el-button link type="danger" @click="handleDelete(row.id)" v-permission="'system:commonProblems:Delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => commonProblemsListFunc()">
    </BasePagination>
    <!-- 新增/编辑/详情 弹窗 -->
    <dangerListDialog
      ref="dangerListDialogRef"
      :accidentSelect="accidentSelect"
      :hazardousHarmfulFactorsSelect="hazardousHarmfulFactorsSelect"
      :treeSelect="treeSelect"
      @update="commonProblemsListFunc">
    </dangerListDialog>
    <!-- 导入 弹窗 -->
    <Import
      ref="importDialogRef"
      title="常见问题导入"
      :downLoadByPath="true"
      :templateObj="{ url: '/system/bscQuestionsDatabase/excel/template', title: '常见问题导入模板 .xlsx' }"
      @submit="submitImport" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';
import dangerListDialog from './components/dangerListAddEditDetaDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

import { commonProblemsList, commonProblemsDelete, commonProblemsImportData } from '@/data/CommonProblems/commonProblems';
import { getProjectTypeList } from '@/data/management';
import { download, arrayToTree } from '@/utils/utils';

const loading = ref(false);
const dangerListDialogRef = ref(null);
const importDialogRef = ref(null);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchFom = ref({});

const treeSelect = ref([]);
const accidentSelect = ref([]);
const hazardousHarmfulFactorsSelect = ref([]);
// 获取作业活动/工艺类型
const getCategory = async (managementDifferentiation) => {
  try {
    const { data } = await getProjectTypeList({
      // type: 'HIGHWAY_ENGINEERING', // 公路工程: 'HIGHWAY_ENGINEERING', 水运工程: 'TRANSPORTATION_ENGINEERING'
      managementDifferentiation: managementDifferentiation,
      continuousQuery: '1',
      status: true,
    });
    const list = arrayToTree(data ?? []);
    // 为树形数据添加层级标识
    // const addLevelToTree = (nodes, level = 1) => {
    //   return nodes.map((node) => ({
    //     ...node,
    //     level,
    //     children: node.children ? addLevelToTree(node.children, level + 1) : [],
    //   }));
    // };
    if (managementDifferentiation == 'COMMON_PROBLEM_TYPES') {
      // treeSelect.value = addLevelToTree(list);
      treeSelect.value = list;
    }
    if (managementDifferentiation == 'HAZARDOUS_HARMFUL_FACTORS') {
      // hazardousHarmfulFactorsSelect.value = addLevelToTree(list);
      hazardousHarmfulFactorsSelect.value = list;
    }
    if (managementDifferentiation == 'ACCIDENT_TYPE') {
      // accidentSelect.value = addLevelToTree(list);
      accidentSelect.value = list;
    }
  } catch (error) {
    console.error('获取作业活动/工艺类型失败:', error);
    treeSelect.value = [];
  }
};
const filterConfig = ref([
  {
    label: '作业活动/工艺类型',
    key: 'typeName',
    type: 'select',
    options: computed(() => treeSelect.value.map((item) => ({ label: item.managementTypeName, value: item.id }))),
    props: { placeholder: '请选择', multiple: false, clearable: true },
    // props: {
    //   data: treeSelect.value, // 树形数据
    //   props: {
    //     placeholder: '请选择作业活动/工艺类型',
    //     value: 'id',
    //     label: 'managementTypeName',
    //     children: 'children',
    //     disabled: (data) => data.level === 1,
    //   },
    //   // multiple: true, // 是否多选
    //   clearable: true,
    // },
  },
  {
    label: '问题描述',
    key: 'dangerDescription',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '依据',
    key: 'accordingTo',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '危险有害因素',
    key: 'questionType',
    type: 'select',
    options: computed(() => hazardousHarmfulFactorsSelect.value.map((item) => ({ label: item.managementTypeName, value: item.id }))),
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
  },
  {
    label: '可能导致的事故类型',
    key: 'typeFinally',
    type: 'select',
    options: computed(() => accidentSelect.value.map((item) => ({ label: item.managementTypeName, value: item.id }))),
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
  },

  // {
  //   label: '创建日期',
  //   key: 'createTime',
  //   type: 'date',
  //   props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  // },
]);

const total = ref(0);
const commonProblemsListFunc = () => {
  // TODO 获取列表数据
  loading.value = true;
  commonProblemsList({ ...paginationParams.value, ...searchFom.value }).then((res) => {
    loading.value = false;
    commonProblemsTable.value = res.rows;
    total.value = res.total;
  });
};
const commonProblemsTable = ref([]);
const handleSearch = (params) => {
  searchFom.value = { ...params };
  searchFom.value.startDate = params.createTime ? params?.createTime[0] : null;
  searchFom.value.endDate = params.createTime ? params?.createTime[1] : null;
  delete searchFom.value.createTime;
  commonProblemsListFunc();
};

const addDangersFunc = async (type) => {
  dangerListDialogRef.value.showDialog(type, '');
};
const editDangerListFunc = async (type, id) => {
  dangerListDialogRef.value.showDialog(type, id);
};
// 删除
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    deleteDangerFunc([id]);
  });
};
const deleteDangerFunc = async (ids) => {
  await commonProblemsDelete(ids).then(() => {
    ElMessage.success('删除成功');
    commonProblemsListFunc();
  });
};
// 处理表格选择变化
const selectedCommonProblems = ref([]);
const handleSelectionChange = (val) => {
  selectedCommonProblems.value = val;
};
// 批量删除
const batchDeleteDangerFunc = () => {
  if (selectedCommonProblems.value.length == 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    ids = selectedCommonProblems.value.map((item) => {
      return item.id;
    });
    deleteDangerFunc(ids);
  });
};
// 导出
const handleExport = async () => {
  const params = {
    ...searchFom.value,
    ids: selectedCommonProblems.value.map((item) => {
      return item.id;
    }),
  };
  delete params.pageSize;
  delete params.pageNumber;
  await download('/system/bscQuestionsDatabase/excel', params);
};
// 导入
const goImportFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImport = (formData) => {
  commonProblemsImportData(formData).then((res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res.msg);
    }
    commonProblemsListFunc();
  });
};

onMounted(() => {
  getCategory('COMMON_PROBLEM_TYPES'); //作业活动/工艺类型
  getCategory('HAZARDOUS_HARMFUL_FACTORS'); //危险有害因素
  getCategory('ACCIDENT_TYPE'); //可能导致的事故类型
  commonProblemsListFunc();
});
</script>

<style lang="scss" scoped></style>

<style lang="scss"></style>
