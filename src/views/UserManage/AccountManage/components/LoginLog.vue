<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col" style="height: 680px">
    <!-- 登录日志 -->
    <SearchForm :form-config="formConfig" @search="handleQuery" :customKey="'keyWord'" placeholder="地区/ip">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'exportLoginLog'" @click="exportData" type="primary" plain>导出</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table style="flex: 1" @selection-change="handleSelected" v-loading="TableLoading" :data="loginLogList" row-key="id">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="登录账号" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.loginAccount ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="IP" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.operIp ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="地区" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.operLocation ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作系统" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.os ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="浏览器/手机型号" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.browser ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.operTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作类型" prop="nickName" align="center">
        <template #default="{ row }">
          {{ row?.businessType == 'LOGIN' ? '登录' : '退出' }}
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getPageData" />
  </div>
</template>
<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { reactive, ref } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { getLoginLogService } from '@/data/accountManage/accountManage';
import { ACTION_TYPE } from '../accountManageEmus';
import type { LoginLogType } from '../accountManageTypes';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ElMessage } from 'element-plus';
import type { ComponentProps } from 'vue-component-type-helpers';
const props = defineProps<{
  accountId: string | undefined;
}>();
const { loading: TableLoading } = useLoading();
const total = ref<number>(0);
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
const loginLogList = ref<LoginLogType[]>([]);
const searchData = ref<LoginLogType>({
  operateTypeList: [],
});
const formConfig = reactive([
  { label: '登录账号', key: 'loginAccount', type: 'input' },
  { label: '地区', key: 'operLocation', type: 'input' },
  { label: '操作类型', key: 'statusList', type: 'checkbox', options: ACTION_TYPE },
  {
    label: '创建时间',
    key: 'operTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]) as ComponentProps<typeof SearchForm>['formConfig'];
// search搜索事件
function handleQuery(params: string | FormValueType) {
  if (params) {
    let { operTime } = params;
    searchData.value.startDate = operTime && operTime[0] ? operTime[0] : null;
    searchData.value.endDate = operTime && operTime[1] ? operTime[1] : null;
    searchData.value = { ...params, operTime: undefined };
  } else {
    searchData.value = { operateTypeList: [] };
  }
  getPageData();
}
const selectedRow = ref<LoginLogType[]>([]);
// 列表选择
function handleSelected(selection: LoginLogType[]) {
  selectedRow.value = selection || [];
}
function getPageData() {
  let { startDate, endDate, operateTypeList, keyWord, loginAccount, operLocation } = searchData.value;
  let params = { startDate, endDate, operateTypeList, keyWord, loginAccount, operLocation };
  TableLoading.value = true;
  getLoginLogService({ ...params, ...paginationParams.value, userId: props.accountId })
    .then((res) => {
      total.value = res?.total ?? 0;
      loginLogList.value = res?.rows || [];
    })
    .finally(() => {
      TableLoading.value = false;
    });
}
//导出
function exportData() {
  ElMessage.warning('功能开发中~');
}
// function resetQuery() {
//   searchData.value = {
//     operateTypeList: [],
//   };
// }
defineExpose({
  getPageData,
});
</script>
<style lang="scss" scoped>
.loginLog {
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
