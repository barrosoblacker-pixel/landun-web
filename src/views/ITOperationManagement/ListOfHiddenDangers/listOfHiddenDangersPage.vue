<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col pb-[20px]">
    <SearchForm class="pt-4" :formConfig="filterConfig" @search="handleSearch" :customKey="'contentLikes'" placeholder="问题描述/依据">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain @click="addDangersFunc('add')" v-permission="'system:ofHiddenDangers:add'">新增</el-button>
          <el-button type="primary" plain @click="goImportFunc()" v-permission="'system:ofHiddenDangers:Import'">导入</el-button>
          <el-button type="primary" plain @click="handleExport()" v-permission="'system:ofHiddenDangers:Export'">导出</el-button>
          <el-button type="danger" plain @click="batchDeleteDangerFunc()" v-permission="'system:ofHiddenDangers:Delete'">批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="dangersTable"
      style="flex: 1"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="隐患类别" prop="type">
        <template #default="{ row }">
          {{ row.type == 'NORMAL' ? '一般隐患' : row.type == 'MAJOR' ? '重大隐患' : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="隐患类型" prop="category" />
      <el-table-column align="center" label="隐患描述" prop="description" />
      <el-table-column align="center" label="依据" prop="grounds">
        <template #default="{ row }">
          {{ row.grounds || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建人" prop="createBy.name" />
      <el-table-column align="center" label="创建时间" prop="createTime" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="editDangerListFunc('edit', row.id)" v-permission="'system:ofHiddenDangers:Editor'">编辑 </el-button>
          <el-button link type="primary" @click="editDangerListFunc('deta', row.id)" v-permission="'system:ofHiddenDangers:Details'">详情 </el-button>
          <el-button link type="danger" @click="deleteDangerFunc(row.id)" v-permission="'system:ofHiddenDangers:Delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => dangerListListFunc()">
    </BasePagination>
    <dangerListDialog ref="dangerListDialogRef" @update="dangerListListFunc"></dangerListDialog>
    <!-- <ImportDialog ref="importDialogRef" @refreshData="dangerListListFunc"></ImportDialog> -->
    <Import ref="importDialogRef" title="隐患清单导入" :templateObj="templateObj" @submit="submitImpot"></Import>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';
// import ImportDialog from './components/ImportDialog.vue';
import dangerListDialog from './components/dangerListAddEditDetaDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

import { dangerListList, dangerListDelete, dangerListImportData } from '@/data/ITOperationManagement/ListOfHiddenDangers';
import { download } from '@/utils/utils';
const templateObj = ref({
  title: '隐患清单导入模板.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH83yw31URbgXtL46AV3fuq1qVz27SN2NOKvcIFA1m5RsFckaURWmIbRRb3SKYmpgxLhoU4sQhJi2a1gR9EnEuzZeu+Z2wkH1S2zDexlEQ30JBr9UgucmZYJ8OALvzpu/kFXocGRnc8eMdrrEBH/xt4ig=',
});
const filterConfig = [
  {
    label: '隐患类别',
    key: 'type',
    type: 'select',
    options: [
      { label: '一般事故隐患', value: 'NORMAL' },
      { label: '重大事故隐患', value: 'MAJOR' },
    ],
  },
  {
    label: '隐患类型',
    key: 'category',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '依据',
    key: 'grounds',
    type: 'input',
    props: { placeholder: '请输入' },
  },
  {
    label: '创建日期',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
];
const loading = ref(false);
const dangerListDialogRef = ref(null);
const importDialogRef = ref(null);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchFom = ref({
  // pageSize: 10,
  // pageNumber: 1,
});
const total = ref(0);
const dangerListListFunc = () => {
  loading.value = true;
  dangerListList({ ...paginationParams.value, ...searchFom.value }).then((res) => {
    loading.value = false;
    dangersTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const dangersTable = ref([]);
const handleSearch = (params) => {
  searchFom.value = { ...params };
  searchFom.value.startDate = params.createTime ? params?.createTime[0] : null;
  searchFom.value.endDate = params.createTime ? params?.createTime[1] : null;
  delete searchFom.value.createTime;
  dangerListListFunc();
};

const addDangersFunc = (type) => {
  dangerListDialogRef.value.showDialog(type, '');
};
const editDangerListFunc = (type, id) => {
  dangerListDialogRef.value.showDialog(type, id);
};
const deleteDangerFunc = (id) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await dangerListDelete([id]).then((res) => {
      ElMessage.success(res.msg);
      dangerListListFunc();
    });
  });
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const batchDeleteDangerFunc = () => {
  if (selectedUsers.value.length == 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    ids = selectedUsers.value.map((item) => {
      return item.id;
    });
    await dangerListDelete(ids).then((res) => {
      ElMessage.success(res.msg);
      dangerListListFunc();
    });
  });
};
const handleExport = async () => {
  const params = {
    ...searchFom.value,
    ids: selectedUsers.value.map((item) => {
      return item.id;
    }),
  };
  delete params.pageSize;
  delete params.pageNumber;
  await download('/dangerList/export', params);
};
const goImportFunc = () => {
  importDialogRef.value.showDialog();
};

// 导入的方法
const submitImpot = (formData) => {
  dangerListImportData(formData).then((res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res.msg);
    }
    dangerListListFunc();
  });
};
onMounted(() => {
  dangerListListFunc();
  // dangerTotalFunc();
});
</script>

<style lang="scss" scoped></style>
