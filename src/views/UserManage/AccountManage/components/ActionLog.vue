<template>
  <div class="actionLog w-full px-6 h-full overflow-hidden flex flex-col" style="height: 680px">
    <!-- 操作日志 -->
    <SearchForm :form-config="formConfig" @search="handleQuery" placeholder="项目名称/标段名称/日志内容" :customKey="'keyWord'">
      <template #buttonGroup>
        <div>
          <el-button :disabled="!selectionIds.length > 0" @click="handleExport" type="primary" plain>导出</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      style="flex: 1"
      v-loading="TableLoading"
      :data="actionLogList"
      row-key="id">
      <el-table-column type="selection" width="55" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="账号" prop="nickName" align="center" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.accountId ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="项目名称" prop="nickName" align="center" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="标段号" prop="nickName" align="center" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="日志内容" align="center" prop="operativeFunction" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.operativeFunction ? row.operativeFunction : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="工作日志转化" align="center" prop="logContent" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.logContent ? row.logContent : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="工作日志转化后" align="center" prop="logConversion" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.logConversion ? row.logConversion : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column sortable="custom" label="操作时间" align="center" key="createTime" prop="createTime" min-width="150" show-overflow-tooltip />
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getPageData" />
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { download } from '@/utils/utils';
import { getOperationLogList } from '@/data/logManage/logManage';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
const { loading: TableLoading, wrapLoading } = useLoading();
const props = defineProps({
  accountId: {
    type: String,
    default: null,
  },
  phoneNumber: {
    type: String,
    default: null,
  },
});
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchForm = ref({
  sort: 'desc',
});
const formConfig = reactive([
  { label: '账号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '项目名称', key: 'projectName', type: 'input', props: { placeholder: '请输入' } },
  { label: '标段号', key: 'orgName', type: 'input', props: { placeholder: '请输入' } },
  { label: '单位名称', key: 'supervisionName', type: 'input', props: { placeholder: '请输入' } },
  { label: '日志内容', key: 'logContent', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '操作时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const actionLogList = ref([]);
// search搜索事件
function handleQuery(params) {
  // if (params.type == 'keywords') {
  //   // 关键字查询
  //   let { sort } = searchForm.value;
  //   searchForm.value = { sort, keyWord: params.data };
  // } else {

  // }
  if (params) {
    let { createTime } = params;
    searchForm.value.startDate = createTime && createTime[0] ? createTime[0] : null;
    searchForm.value.endDate = createTime && createTime[1] ? createTime[1] : null;
    searchForm.value = { ...params, createTime: undefined };
  } else {
    searchForm.value = {};
  }
  getPageData();
}
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchForm.value.sort = SORT_MAP[data.order];
  getPageData();
}
// 获取操作日志数据
function getPageData() {
  const pageQuery = {
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
  };
  if (!props.phoneNumber) {
    return;
  }
  const params = {
    ...searchForm.value,
    pageQuery,
    accountId: props.phoneNumber,
  };
  wrapLoading(async () => {
    const { rows, total: dataTotal } = await getOperationLogList(params);
    actionLogList.value = rows;
    total.value = dataTotal;
  });
}
let selectionIds = ref([]);
const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};
// 导出
const handleExport = async () => {
  const params = { ids: selectionIds.value };
  await download('/operationLog/operationLogExport', params);
};
defineExpose({
  getPageData,
});
</script>
<style lang="scss">
.actionLog {
  .searchBox {
    .el-input__wrapper {
      box-shadow: none !important;
    }
  }
}
</style>
<style scoped lang="scss">
.actionLog {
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
}
</style>
