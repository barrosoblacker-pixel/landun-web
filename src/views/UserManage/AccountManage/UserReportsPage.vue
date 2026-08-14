<template>
  <div class="workBox" v-loading="loading" v-if="props.show">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
      <div class="header_title">{{ `用户报告` }}</div>
    </div>
    <div class="workInfo_content">
      <div class="baseBox">
        <div class="base-info">
          <h2>{{ '基础信息' }}</h2>
          <div class="infoCard">
            <div class="infoCard_row">
              <div class="label">姓名：</div>
              <div class="value">{{ personalInfo.accountName || '-' }}</div>
            </div>
            <div class="infoCard_row">
              <div class="label">性别：</div>
              <div class="value">{{ sexOptions.mapper[personalInfo?.sex ?? ''] ?? '-' }}</div>
            </div>
            <div class="infoCard_row two">
              <div class="left">
                <div class="label">账号：</div>
                <div class="value">{{ personalInfo.loginAccount || '-' }}</div>
              </div>
              <div class="right">
                <div v-permission="'checkHistoryAccount'">
                  <el-popover placement="bottom-end" :width="200" trigger="click">
                    <template #reference>
                      <el-button type="primary" link> 历史换绑 </el-button>
                    </template>
                    <el-timeline>
                      <el-timeline-item
                        placement="top"
                        color="#008fe1"
                        v-for="(activity, index) in phoneHistory"
                        :key="index"
                        :timestamp="activity.createTime">
                        <div style="color: #008fe1; font-size: 12px">换绑手机号：{{ activity.phoneNumber || '-' }}</div>
                      </el-timeline-item>
                    </el-timeline>
                  </el-popover>
                </div>
              </div>
            </div>
            <div class="infoCard_row two">
              <div class="left">
                <div class="label">身份证号：</div>
                <div class="value">{{ personalInfo.idNumber || '' }}</div>
              </div>
              <div class="right">
                <el-button v-permission="'checkIdNumber'" type="primary" link @click="CheckIdNumberRef?.showDialog(accountId ? accountId : '')">
                  查看
                </el-button>
              </div>
            </div>
            <div class="infoCard_row">
              <div class="label">专业：</div>
              <div class="value">{{ personalInfo.specialized || '-' }}</div>
            </div>
            <div class="infoCard_row">
              <div class="label">签名：</div>
              <div @click="checkSignature" class="value"><el-button type="primary" link>查看</el-button></div>
            </div>
            <div class="infoCard_row">
              <div class="label">绑定第三方登录：</div>
              <div class="value">-</div>
            </div>
          </div>
        </div>
        <div class="identify-info">
          <h2>{{ '身份信息' }}</h2>
          <el-scrollbar height="42vh">
            <div class="identityList" v-if="identityList.length">
              <div class="infoCard" v-for="item in identityList" :key="item?.id">
                <div class="infoCard_row">
                  <div class="label">身份类型：</div>
                  <div class="value">{{ IdentityType[item.type ?? ''] ?? '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">身份状态：</div>
                  <div class="value" :style="{ color: STATUS_COLOR[item.status ?? ''] }">{{ IdentityStatus[item.status ?? ''] ?? '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">项目名称：</div>
                  <div class="value">{{ item.projectName || '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">单位名称：</div>
                  <div class="value">{{ item.companyName || '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">部门：</div>
                  <div class="value">{{ item.departmentName || '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">岗位：</div>
                  <div class="value">{{ item.postName || '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">分配权限：</div>
                  <div class="value">{{ item.allocationPermissions || '-' }}</div>
                </div>
                <div class="infoCard_row">
                  <div class="label">认证时间：</div>
                  <div class="value">{{ item.approveDate || '-' }}</div>
                </div>
              </div>
            </div>
            <el-empty :image-size="100" v-else description="暂无身份" />
          </el-scrollbar>
        </div>
      </div>

      <div style="flex: 1; overflow: auto hidden; min-width: 600px">
        <el-tabs v-model="activeName" @tab-change="tabChange">
          <div style="margin-right: 10px; box-sizing: border-box">
            <el-tab-pane label="统计分析" name="staticsInfo">
              <StaticsInfo :account-id="accountId" ref="staticsInfoRef" v-show="activeName === 'staticsInfo'" />
            </el-tab-pane>
            <el-tab-pane label="登录日志" name="loginLog">
              <LoginLog :account-id="accountId" ref="loginLogRef" v-show="activeName === 'loginLog'" />
            </el-tab-pane>
            <el-tab-pane label="操作日志" name="actionLog">
              <ActionLog :account-id="accountId" :phoneNumber="data.loginAccount" ref="actionLogRef" v-show="activeName === 'actionLog'" />
            </el-tab-pane>
          </div>
        </el-tabs>
      </div>
    </div>
    <CheckIdNumber ref="CheckIdNumberRef" />
    <!-- 签名 -->
    <autographList ref="autographListRef" />
  </div>
</template>
<script setup lang="ts">
import ActionLog from './components/ActionLog.vue';
import CheckIdNumber from './components/CheckIdNumber.vue';
import LoginLog from './components/LoginLog.vue';
import StaticsInfo from './components/StaticsInfo.vue';
import { useLoading } from '@/composables/useLoading';
import autographList from '@/views/Home/components/autographList.vue';
import type { IdentityInfoType, AccountType, PhoneType } from './accountManageTypes';
import { STATUS_COLOR, createRef } from './accountManageEmus';
import { ref, onUnmounted } from 'vue';
import { getIdentityByAccountService } from '@/data/accountManage/accountManage';
import { IdentityStatus, IdentityType } from '@/views/SystemByCenter/enums';
import { type TabPaneName } from 'element-plus';
import { sexOptions } from '@/enums/person';
const { loading } = useLoading();
const activeName = ref<string>('staticsInfo');
// 用户基础信息
const personalInfo = ref<AccountType>({});
const phoneHistory = ref<PhoneType[]>([]);
const identityList = ref<IdentityInfoType[]>([]);
const emits = defineEmits<{
  (event: 'initType'): void;
}>();
const props = defineProps<{
  show: boolean;
  data: AccountType;
}>();
// 返回事件
function handleBack() {
  staticsInfoRef.value?.resetPageData();
  identityList.value = [];
  personalInfo.value = {};
  phoneHistory.value = [];
  activeName.value = 'staticsInfo';
  emits('initType');
}
const { ref: staticsInfoRef } = createRef(StaticsInfo);
const { ref: loginLogRef } = createRef(LoginLog);
const { ref: actionLogRef } = createRef(ActionLog);
const { ref: CheckIdNumberRef } = createRef(CheckIdNumber);
const { ref: autographListRef } = createRef(autographList);
function getAccountDetail(id?: string) {
  if (!id) {
    return;
  }
  getIdentityByAccountService({ accountId: id, enableFlag: true }).then((res) => {
    identityList.value = res.data.identityCards || [];
    phoneHistory.value = res.data.phoneHistory || [];
    personalInfo.value = res.data;
  });
}
// 账号id
let accountId = ref<string | undefined>();
//初始化页面数据
let timer: string | number | NodeJS.Timeout | null | undefined = null;
function initPageData(accountInfo?: AccountType) {
  accountId.value = accountInfo?.id;
  getAccountDetail(accountInfo?.id);
  personalInfo.value = { ...accountInfo };
  timer = setTimeout(() => {
    staticsInfoRef.value?.getPageData();
  }, 1000);
}
function tabChange(name: TabPaneName) {
  switch (name) {
    case 'staticsInfo':
      staticsInfoRef.value?.getPageData();
      break;
    case 'loginLog':
      loginLogRef.value?.getPageData();
      break;
    case 'actionLog':
      actionLogRef.value?.getPageData();
      break;
    default:
      break;
  }
}
// 查看签名
function checkSignature() {
  autographListRef.value?.showDialog('check', accountId.value);
  // ElMessage.warning('功能开发中~');
}
/**
 * 隐藏身份证件中间部分的方法
 * @param id 身份证件号码
 * @param front 显示前几位数字
 * @param end 显示后几位数字
 * @returns 返回处理后的字符串
 */
//  function maskIdentity(id: string, front: number = 6, end: number = 4): string {
//     const startPart = id.slice(0, front);
//     const endPart = id.slice(-end);
//     const maskedPart = '*'.repeat(id.length - front - end);

//     return `${startPart}${maskedPart}${endPart}`;
// }
onUnmounted(() => {
  if (timer) {
    clearTimeout(timer);
  }
  timer = null;
});
defineExpose({
  initPageData,
});
</script>
<style lang="scss" scoped>
@use './userReports.scss';
:deep(td:has(.flex-label)) {
  display: flex;
}

:deep(.custom-content) {
  display: flex;
  flex: 1;
  justify-content: space-between;
}
</style>
