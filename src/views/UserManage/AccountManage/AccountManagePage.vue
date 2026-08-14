<template>
  <div v-show="showPageType === 'list'" class="w-full h-full overflow-hidden flex flex-col">
    <!-- 账号管理 -->
    <!-- 统计 -->
    <div class="staticsBox">
      <div class="staticsBox_card">
        <div class="cardRow">管理人员账号</div>
        <div class="num">{{ accountStaticsInfo.adminCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">活跃用户</div>
        <div class="num">{{ accountStaticsInfo.activeCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">今日活跃用户</div>
        <div class="num">{{ accountStaticsInfo.todayActiveCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">近七日未登录</div>
        <div class="num">{{ accountStaticsInfo.noLoginCount || 0 }}</div>
      </div>
      <div class="staticsBox_card">
        <div class="cardRow">已注销账号</div>
        <div class="num">{{ accountStaticsInfo.cancelCount || 0 }}</div>
      </div>
    </div>
    <!-- 操作按钮组及筛选 -->
    <SearchForm :form-config="formConfig" @search="handleQuery" placeholder="姓名/账号" :customKey="'keyWord'">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'addAccount'" @click="addAccount" type="primary" plain>新增账号</el-button>
          <el-button v-permission="'freezeAccount'" :disabled="selectedRow.length == 0" @click="accountFreeze" type="primary" plain
            >账号冻结</el-button
          >
          <el-button v-permission="'accountUnblocking'" :disabled="selectedRow.length == 0" @click="accountUnblocking" type="primary" plain
            >账号解封</el-button
          >
          <el-button v-permission="'IdentityDeactivation'" :disabled="selectedRow.length != 1" @click="updateIdentityStatus(0)" type="primary" plain
            >身份停用</el-button
          >
          <el-button v-permission="'IdentityActivation'" :disabled="selectedRow.length != 1" @click="updateIdentityStatus(1)" type="primary" plain
            >身份启用</el-button
          >
          <el-button v-permission="'JOININBLACKLIST'" :disabled="selectedRow.length == 0" @click="updateBlacklist()" type="primary" plain
            >加入黑名单</el-button
          >
          <el-button v-permission="'CancelBlacklist'" :disabled="selectedRow.length == 0" @click="updateBlacklist()" type="primary" plain
            >取消黑名单</el-button
          >
          <el-button v-permission="'ResetPwd'" :disabled="selectedRow.length == 0" @click="resetPassword" type="primary" plain>密码重置</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table style="flex: 1" v-loading="tableLoading" :data="accountList" row-key="id" @selection-change="handleSelected" body-class="tableBox">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="姓名" prop="accountName" align="center" width="150">
        <template #default="{ row }">
          {{ row?.accountName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="账号" prop="userName" align="center" width="200">
        <template #default="{ row }">
          {{ row.loginAccount ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="性别" prop="sex" align="center" width="100">
        <template #default="{ row }">
          {{ sexOptions.mapper[row?.sex] ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="账号状态" prop="status" align="center" width="150">
        <template #default="{ row }">
          <div v-if="!USER_NUMBER_ENUM[row.accountStatus]">-</div>
          <dict-tag effect="light" round v-else :options="ACCOUNT_STATUS2" :value="row.accountStatus" />
        </template>
      </el-table-column>
      <el-table-column label="认证身份" prop="status" align="center">
        <template #default="{ row }">
          <div class="flex gap-2" style="flex-wrap: wrap; justify-content: center">
            <el-tag v-for="item in identityName(row?.identitys?.split(',') || [])" type="info" round :key="item">{{ item }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" prop="createTime" align="center" width="200">
        <template #default="{ row }">
          {{ row?.rgTime ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="'userReport'" link type="primary" @click="() => handleViewInfo(row)">{{ '用户报告' }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getAccountList" />
    <!-- <el-pagination
      class="pt-6 flex justify-end"
      v-model:current-page="paginationParams.pageNumber"
      v-model:page-size="paginationParams.pageSize"
      :layout="'total, sizes, prev, pager, next, jumper'"
      :pager-count="5"
      :total="total"
      @size-change="getAccountList"
      @current-change="getAccountList"
      :page-sizes="pageSizes" /> -->
  </div>
  <!-- 账号-dialog -->
  <AccountDialog ref="AccountDialogRef" @refresh-data="getAccountList" />
  <!-- 身份-dialog -->
  <IdentityDialog ref="IdentityDialogRef" @refresh-data="getAccountList" />
  <!-- 账号冻结 -->
  <AccountFreeze ref="AccountFreezeRef" @refresh-data="getAccountList" />
  <UserReportsPage ref="userReportPageRef" @initType="handleBackList" :data="showPageData" :show="showPageType === 'info'" />
</template>
<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import BasePagination from '@/components/base/BasePagination.vue';
import type { AccountType, AccountSearchType, AccountStaticsType } from './accountManageTypes';
import { USER_NUMBER_ENUM, IDENTITY_TYPE, createRef, ACCOUNT_STATUS, ACTIVE_STATUS, ACCOUNT_STATUS2, identityName } from './accountManageEmus';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import AccountDialog from './components/AccountDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import IdentityDialog from './components/IdentityDialog.vue';
import { onMounted, reactive, ref } from 'vue';
import UserReportsPage from './UserReportsPage.vue';
import { getAccountListService, updateAccountService, getAccountStaticsService } from '@/data/accountManage/accountManage';
import AccountFreeze from './components/AccountFreeze.vue';
import { sexOptions } from '@/enums/person';
import type { ComponentProps } from 'vue-component-type-helpers';
const accountList = ref<AccountType[]>([]);
const selectedRow = ref<AccountType[]>([]);
const showPageType = ref<string>('list');
const showPageData = ref<AccountType>({});
const tableLoading = ref(false);
const total = ref<number>(0);
const searchData = ref<AccountSearchType>({});
// const pageSizes = reactive([10, 20, 30, 50]);
const formConfig = reactive([
  { label: '姓名', key: 'userName', type: 'input', props: { placeholder: '请输入' } },
  { label: '账号', key: 'loginAccount', type: 'input', props: { placeholder: '请输入' } },
  { label: '账号状态', key: 'statusList', type: 'checkbox', options: ACCOUNT_STATUS },
  { label: '认证身份', key: 'identityList', type: 'checkbox', options: IDENTITY_TYPE },
  { label: '用户活跃度', key: 'activityFilter', type: 'radio', options: ACTIVE_STATUS },
  {
    label: '注册时间',
    key: 'rgTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]) as ComponentProps<typeof SearchForm>['formConfig'];
const { ref: AccountDialogRef } = createRef(AccountDialog);
const { ref: IdentityDialogRef } = createRef(IdentityDialog);
const { ref: userReportPageRef } = createRef(UserReportsPage);
const { ref: AccountFreezeRef } = createRef(AccountFreeze);
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
const accountStaticsInfo = ref<AccountStaticsType>({});
// search搜索事件
function handleQuery(params: string | FormValueType) {
  paginationParams.value.pageNumber = 1;
  if (params) {
    let { rgTime } = params;
    let startDate = rgTime && rgTime[0] ? rgTime[0] : null;
    let endDate = rgTime && rgTime[1] ? rgTime[1] : null;
    searchData.value = { ...params, startDate, endDate };
  } else {
    searchData.value = {};
  }
  getAccountList();
}
// 获取账号统计信息
function getAccountStatics() {
  getAccountStaticsService().then((res) => {
    accountStaticsInfo.value = res.data || {};
  });
}
// 查看个人用户报告
function handleViewInfo(row: AccountType) {
  showPageType.value = 'info';
  showPageData.value = row;
  userReportPageRef.value?.initPageData(row);
}

// 用户报告返回
function handleBackList() {
  showPageType.value = 'list';
  showPageData.value = {};
}
// 获取账号列表
function getAccountList() {
  tableLoading.value = true;
  getAccountListService({ ...searchData.value, ...paginationParams.value })
    .then((res) => {
      total.value = res.total || 0;
      accountList.value = res.rows || [];
      selectedRow.value = [];
    })
    .finally(() => {
      tableLoading.value = false;
    });
}
// 列表选择
function handleSelected(selection: AccountType[]) {
  selectedRow.value = selection || [];
}
// 新增账号
function addAccount() {
  AccountDialogRef.value?.showDialog();
}
//账号冻结
function accountFreeze() {
  // let account = validateSelectedRow('accountStatus', ['DISABLED', 'CANCELLED']);
  // if (account) {
  //   ElMessage.warning(`账号${account}为非正常状态，不可冻结！`);
  //   return;
  // }
  AccountFreezeRef.value?.showDialog(selectedRow.value);
}
/**
 * 校验选中行
 * @returns 不满足账号|null
 * */
// function validateSelectedRow(_label: string, valueArr?: (string | undefined)[]) {
//   let res = selectedRow.value.filter((item) => valueArr?.includes(item.accountStatus)).map((item) => item.loginAccount);
//   return res[0] ? res.toString() : null;
// }
// 账号解封
function accountUnblocking() {
  // let account = validateSelectedRow('accountStatus', ['ACTIVE', 'CANCELLED']);
  // if (account) {
  //   ElMessage.warning(`账号${account}处于非冻结状态，不可解封`);
  //   return;
  // }
  let accountIds = selectedRow.value.map((item) => item.id);
  let accountStr = selectedRow.value.map((item) => item.loginAccount);
  ElMessageBox.confirm(`是否确认解封${accountStr}账号！`, '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    updateAccountService({ accountIds, operateFlag: 'unfreeze' }).then(() => {
      getAccountList();
      ElMessage.success('解封成功！');
    });
  });
}
/**
 * 身份停用/启用
 * @param type 0-停用 1-启用
 * */
function updateIdentityStatus(type: number) {
  IdentityDialogRef.value?.showDialog(type, selectedRow.value[0].id);
}
/**
 * 黑名单新增/取消
 * @param type 0-取消 1-新增
 * */
function updateBlacklist() {
  ElMessage.warning('功能开发中~');
}
// 重置密码
function resetPassword() {
  ElMessageBox.confirm('是否确认对当前选择的用户登录密码进行重置，重置后将恢复至初始密码（jsjd8888）！', '系统提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let accountIds = selectedRow.value.map((item) => item.id);
    updateAccountService({ accountIds, operateFlag: 'resetPassword' }).then(() => {
      getAccountList();
      ElMessage.success('密码重置成功！');
    });
  });
}
onMounted(() => {
  getAccountList();
  getAccountStatics();
});
</script>
<style lang="scss">
.searchBox {
  .el-input__wrapper {
    box-shadow: none !important;
  }
}
</style>
<style lang="scss" scoped>
.staticsBox {
  display: flex;
  gap: 20px;
  margin-bottom: 10px;
  &_card {
    box-sizing: border-box;
    flex: 1;
    height: 80px;
    background-color: #f9f9f9;
    border-radius: 10px;
    padding: 14px;
    .num {
      color: #1890ff;
      font-size: 24px;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
