<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col pb-[20px]">
    <SearchForm class="pt-4" :formConfig="[]" @search="handleSearch" :customKey="'likeName'" placeholder="名称">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain @click="addDangersFunc('add')" v-permission="'system:appServiceVersion:add'">新增</el-button>
          <el-button type="danger" plain @click="batchDeleteDangerFunc()" v-permission="'system:appServiceVersion:delete'">批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <!-- <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }" -->
    <el-table
      :data="appServiceVersionTable"
      style="flex: 1"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="名称/版本号" prop="name" width="200">
        <template #default="{ row }">
          <p>{{ `${row.name} / ${row.versionNum}` }}</p>
        </template>
      </el-table-column>
      <!-- TODO 强制下载 -->
      <!-- TODO 已停用 -->
      <el-table-column align="center" label="说明" prop="remark" show-overflow-tooltip />
      <el-table-column align="center" label="创建人" prop="createBy" width="100">
        <template #default="{ row }">
          {{ row?.createBy ? row?.createBy.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" prop="createTime" width="180" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <!-- TODO -->
          <!-- <el-button link type="primary" @click="editDangerListFunc('deta', row.id)">详情 </el-button>
          <el-button link type="primary" @click="editDangerListFunc('edit', row.id)" v-permission="'system:ofHiddenDangers:Editor'">编辑 </el-button> -->
          <el-button link type="primary" @click="handleDownload(row.fileList?.[0]?.filePath)">下载 </el-button>
          <el-button link type="danger" @click="handleDelete(row.id)" v-permission="'system:appServiceVersion:delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => getTableListFunc()">
    </BasePagination>
    <!-- 新增/编辑/详情 弹窗 -->
    <operateDialog ref="operateDialogRef" :treeSelect="treeSelect" @update="getTableListFunc"> </operateDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { defile } from '@/utils/jsencrypt';
// import { handlePreview } from '@/utils/file';
import BasePagination from '@/components/base/BasePagination.vue';
import operateDialog from './components/operateDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { appVersionQueryPage, appVersionDeleteBatch } from '@/data/appServeice/appServeice';
// import { defile } from '@/utils/jsencrypt';
const loading = ref(false);
const operateDialogRef = ref(null);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchFom = ref({
  // TODO
  stopped: false,
});

const treeSelect = ref([]); // TODO

const total = ref(0);
const appServiceVersionTable = ref([]);
const getTableListFunc = () => {
  // TODO 获取列表数据
  loading.value = true;
  appVersionQueryPage({ ...paginationParams.value, ...searchFom.value }).then((res) => {
    // console.log('appVersionQueryPage ===>', res)
    loading.value = false;
    appServiceVersionTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const handleSearch = (params) => {
  searchFom.value = { ...params };

  getTableListFunc();
};
const handleDownload = (filePath) => {
  window.open(defile(filePath));
};
const addDangersFunc = async (type) => {
  // const addDangersFunc = async () => {
  // TODO
  // ElMessage.warning('功能开发中～');
  // return;
  operateDialogRef.value.showDialog(type, '');
};
// const editDangerListFunc = async (type, id) => {
//   operateDialogRef.value.showDialog(type, id);
// };
// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await appVersionDeleteBatch([id]);
    getTableListFunc();
  });
};

// 处理表格选择变化
const selectedCommonProblems = ref([]);
const handleSelectionChange = (val) => {
  selectedCommonProblems.value = val;
};
// 批量删除
const batchDeleteDangerFunc = async () => {
  if (selectedCommonProblems.value.length == 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    ids = selectedCommonProblems.value.map((item) => {
      return item.id;
    });
    await appVersionDeleteBatch(ids);
    getTableListFunc();
  });
};

/**
 * appService
 *
 * 版本维护 APPSERVICE_VERSION
 * system:appServiceVersion
 * 新增 system:appServiceVersion:add SYSTEM:APPSERVICEVERSION:ADD
 * 编辑 system:appServiceVersion:editor SYSTEM:APPSERVICEVERSION:EDITOR
 * 删除 system:appServiceVersion:delete SYSTEM:APPSERVICEVERSION:DELETE
 *
 */
onMounted(() => {
  getTableListFunc();
});
</script>

<style lang="scss" scoped></style>

<style lang="scss"></style>
