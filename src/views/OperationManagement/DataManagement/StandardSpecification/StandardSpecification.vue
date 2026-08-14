<template>
  <div class="StandardSpecification w-full p-4 h-full overflow-hidden flex flex-col">
    <!-- 标准规范 -->
    <!-- 操作按钮组及筛选 -->
    <SearchForm :form-config="formConfig" @search="handleQuery" placeholder="名称/创建人" :customKey="'keyWord'">
      <template #buttonGroup>
        <div>
          <!-- <el-button v-permission="'addStandard'" @click="showStandardDrawer(null, 'add')" type="primary" plain>新增</el-button> -->
          <el-button v-permission="'addStandard'" @click="showFileDialog(null, 'add')" type="primary" plain>文件上传</el-button>
          <el-button v-permission="'auditStandard'" :disabled="selectedRow.length == 0" @click="auditRows()" type="primary" plain>批量审核</el-button>
          <el-button v-permission="'cancelStandardAudit'" :disabled="selectedRow.length == 0" @click="cancelAudit()" type="primary" plain
            >撤销审核</el-button
          >
          <el-button v-permission="'cancelStandardPublish'" :disabled="selectedRow.length == 0" @click="cancelPublish()" type="primary" plain
            >撤销发布</el-button
          >
          <el-button v-permission="'delStandard'" :disabled="selectedRow.length == 0" @click="delRows()" type="danger" plain>批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      style="flex: 1"
      @sort-change="sortChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      v-loading="tableLoading"
      :data="dataList"
      row-key="id"
      @selection-change="handleSelected"
      body-class="tableBox">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column show-overflow-tooltip label="名称" prop="accountName" align="center" width="350">
        <template #default="{ row }">
          {{ row?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="发布状态" prop="status" align="center" width="120">
        <template #default="{ row }">
          <dict-tag effect="light" round :options="PUBLISH_ENUM" :value="row.publishStatus" />
        </template>
      </el-table-column>
      <el-table-column label="浏览量" prop="count" align="center">
        <template #default="{ row }">
          {{ row.count ?? 0 }}
        </template>
      </el-table-column>
      <el-table-column label="创建人" prop="userName" align="center" width="100">
        <template #default="{ row }">
          {{ row.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column sortable="custom" label="创建时间" prop="createTime" align="center" width="220">
        <template #default="{ row }">
          {{ row?.createTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column show-overflow-tooltip label="备注" prop="createTime" align="center" width="320">
        <template #default="{ row }">
          {{ row?.remark ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="240" fixed="right">
        <template #default="{ row }">
          <el-button
            v-permission="'auditStandard'"
            link
            type="primary"
            :disabled="row.publishStatus != 'WAIT_REVIEW'"
            @click="auditRows(row, 'audit')"
            >审核</el-button
          >
          <el-button
            v-permission="'editStandard'"
            link
            type="primary"
            :disabled="row.publishStatus == 'WAIT_REVIEW' || row.publishStatus == 'PUBLISHED'"
            @click="showStandardDrawer(row, 'edit')"
            >编辑</el-button
          >
          <el-button v-permission="'detailStandard'" link type="primary" @click="auditRows(row, 'detail')">详情</el-button>
          <el-button
            v-permission="'delStandard'"
            link
            type="danger"
            :disabled="row.publishStatus == 'WAIT_REVIEW' || row.publishStatus == 'PUBLISHED'"
            @click="delRows(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getTableList" />
    <!-- <el-pagination
      class="pt-6 flex justify-end"
      v-model:current-page="paginationParams.pageNumber"
      v-model:page-size="paginationParams.pageSize"
      :layout="'total, sizes, prev, pager, next, jumper'"
      :pager-count="5"
      :total="total"
      @size-change="getTableList"
      @current-change="getTableList"
      :page-sizes="pageSizes" /> -->
    <!-- 新增/编辑-普通文件 -->
    <standardSpecificationDrawer ref="standardSpecificationDrawerRef" @refresh-data="getTableList" />
    <!-- 审核/详情-普通文件 -->
    <auditDrawer ref="auditDrawerRef" @refresh-data="getTableList" />
    <!-- 新增/编辑-上传文件-->
    <standardFileDialog ref="standardFileDialogRef" @refresh-data="getTableList" />
    <!-- 审核/详情-上传文件 -->
    <auditStandardFile ref="auditStandardFileRef" @refresh-data="getTableList" />
  </div>
</template>
<script setup>
import { ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { searchStandardService, delStandardService, editStandardService } from '@/data/OperationManage/dataManage';
import { SORT_MAP, PUBLISH_ENUM } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import standardSpecificationDrawer from './components/standardSpecificationDrawer.vue';
import auditDrawer from './components/auditDrawer.vue';
import standardFileDialog from './components/standardFileDialog.vue';
import auditStandardFile from './components/auditStandardFile.vue';
const dataList = ref([]);
const selectedRow = ref([]);
const tableLoading = ref(false);
const standardSpecificationDrawerRef = ref(null);
const auditDrawerRef = ref(null);
const auditStandardFileRef = ref(null);
const standardFileDialogRef = ref(null);
const total = ref(0);
const searchData = ref({ sort: 'DESC' });
const formConfig = reactive([
  { label: '名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '创建人', key: 'searchCreateBy', type: 'input', props: { placeholder: '请输入' } },
  { label: '发布状态', key: 'statusList', type: 'checkbox', options: PUBLISH_ENUM },
  {
    label: '创建时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
// const pageSizes = reactive([10, 20, 30, 50]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// search搜索事件
function handleQuery(params) {
  paginationParams.value.pageNumber = 1;
  if (params) {
    let { createTime } = params;
    let { sort } = searchData.value;
    let startDate = createTime && createTime[0] ? createTime[0] : null;
    let endDate = createTime && createTime[1] ? createTime[1] : null;
    searchData.value = { ...params, createTime: undefined, sort, startDate, endDate };
  } else {
    searchData.value = { sort: 'DESC' };
  }
  getTableList();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getTableList();
}
// 获取数据列表
function getTableList() {
  tableLoading.value = true;
  searchStandardService({ ...searchData.value, ...paginationParams.value })
    .then((res) => {
      total.value = res.total || 0;
      dataList.value = res.rows || [];
      selectedRow.value = [];
    })
    .finally(() => {
      tableLoading.value = false;
    });
}
// 列表选择
function handleSelected(selection) {
  selectedRow.value = selection || [];
}
//审核
function auditRows(row, type) {
  if (row) {
    if (row.fileNo) {
      // 上传文件审核
      auditStandardFileRef.value.showDialog(row, type);
    } else {
      auditDrawerRef.value.showDrawer(row, type);
    }
  } else {
    // 批量审核
    // let str = validateSelectedRow('publishStatus', ['RETRACTED', 'NOPASS', 'WAIT_SUBMIT', 'PUBLISHED'], selectedRow.value);
    // if (str) {
    //   ElMessage.warning(`名称为${str}不可审核!`);
    //   return;
    // }
    ElMessageBox.confirm(`是否确认将当前选中待审核数据通过？`, '系统提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      let ids = selectedRow.value.map((item) => item.id);
      editStandardService({ ids, publishStatus: 'PUBLISHED' }).then(() => {
        getTableList();
        ElMessage.success('操作成功!');
      });
    });
  }
}
// 批量删除
function delRows(row) {
  let delIds = [];
  if (row) {
    delIds = [row.id];
  } else {
    // let str = validateSelectedRow('publishStatus', ['WAIT_REVIEW', 'PUBLISHED'], selectedRow.value);
    // if (str) {
    //   ElMessage.warning(`名称为${str}不可删除!`);
    //   return;
    // }
    delIds = selectedRow.value.map((item) => item.id);
  }
  ElMessageBox.confirm(`是否确认删除！`, '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    delStandardService(delIds).then(() => {
      getTableList();
      ElMessage.success('操作成功!');
    });
  });
}
// 新增/编辑法律法规
function showStandardDrawer(row, type) {
  //edit-编辑 detail-详情 add-新增
  if (row?.fileNo) {
    standardFileDialogRef.value.showDialog(row, type);
  } else {
    standardSpecificationDrawerRef.value.showDrawer(row, type);
  }
}
// 撤销审核
function cancelAudit() {
  // let str = validateSelectedRow('publishStatus', ['NOPASS', 'PUBLISHED', 'RETRACTED', 'WAIT_SUBMIT'], selectedRow.value);
  // if (str) {
  //   ElMessage.warning(`名称为${str}不可撤销!`);
  //   return;
  // }
  ElMessageBox.confirm(`是否确认将当前选中待审核数据撤销？`, '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let ids = selectedRow.value.map((item) => item.id);
    editStandardService({ ids, publishStatus: 'RETRACTED', flag: 0 }).then(() => {
      getTableList();
      ElMessage.success('操作成功!');
    });
  });
}
// 撤销发布
function cancelPublish() {
  // let str = validateSelectedRow('publishStatus', ['WAIT_REVIEW', 'NOPASS', 'RETRACTED', 'WAIT_SUBMIT'], selectedRow.value);
  // if (str) {
  //   ElMessage.warning(`名称为${str}不可撤销!`);
  //   return;
  // }
  ElMessageBox.confirm(`是否确认将当前选中已发布数据撤销？`, '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let ids = selectedRow.value.map((item) => item.id);
    editStandardService({ ids, publishStatus: 'RETRACTED', flag: 1 }).then(() => {
      getTableList();
      ElMessage.success('操作成功!');
    });
  });
}
// 文件上传
function showFileDialog(row, type) {
  standardFileDialogRef.value.showDialog(row, type);
}
onMounted(() => {
  getTableList();
});
</script>
<style lang="scss"></style>
<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.StandardSpecification {
  .auditBox {
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 20px;
    width: 70px;
  }
  .topBox {
    margin-bottom: 10px;
    .actionBox {
      display: flex;
      justify-content: space-between;
      &_right {
        display: flex;
        align-items: center;
        gap: 5px;
        img {
          width: 20px;
          height: 20px;
        }
      }
    }
  }
  .searchBox {
    background-color: #f1f2f4;
    box-sizing: border-box;
    display: flex;
    //   flex-direction: column;
    flex-wrap: wrap;
    padding: 20px 30px;
    margin-top: 10px;
    gap: 30px;
    &_item {
      width: 48%;
      display: flex;
      align-items: center;
      background-color: white;
      // height: 30px;
      border-radius: 4px;
      padding: 0 14px;
      box-sizing: border-box;
      .label {
        width: 100px;
        border-right: 1px solid #d6d9dd;
      }
      .value {
        padding: 0 14px;
        flex: 1;
      }
    }
    &_footer {
      width: 100%;
      display: flex;
      justify-content: end;
    }
  }
}
</style>
