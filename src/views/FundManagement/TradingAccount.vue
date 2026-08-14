<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      :form-config="formConfig"
      :customKey="'keywords'"
      @search="handleQuery"
      ref="SearchFormRef"
      placeholder="项目名称/标段号/姓名/账户号"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'system:tradingAccount:trans'">
            <el-button @click="accountTransfer" type="primary" plain>账户划转</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:blueCoin'">
            <el-button @click="landunCoinDialog = true" type="primary" :disabled="disclosureButtonEnabled" plain>蓝盾币充值</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:payIn'">
            <el-button @click="accountPayIn" type="primary" plain>充值</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:payOut'">
            <el-button @click="accountPayOut" type="primary" plain>提现</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:freeze'">
            <el-button @click="handleFreeze" type="primary" plain>账户冻结</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:unlock'">
            <el-button @click="handleUnlock" type="primary" plain>账户解封</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:tradingAccount:export'">
            <el-button @click="handleExport" type="primary" plain>台账导出</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      class="flex-1"
      @sort-change="sortChange"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <el-table-column align="center" property="type" label="类型" width="120">
        <template #default="{ row }">
          {{ AccountTypeOptions?.options.find((type) => type.value === row.type)?.label }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="projectName" label="项目名称" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ? row.projectName : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="orgCode" label="标段号" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ? row.orgCode : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="personName" label="姓名" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.personName ? row.personName : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" property="num" label="账户号" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.num ? row.num : '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" property="date" label="绑定收款方式">
          <template #default>
            <el-button type="primary" plain link>1</el-button>
            <el-tag round color="#FEF3EB" hit type="warning">待发放</el-tag>
          </template>
        </el-table-column> -->
      <el-table-column align="center" property="balance" label="账户余额" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.balance }}
          <!-- <el-tag round color="#FEF3EB" hit type="warning">待发放</el-tag> -->
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" property="" label="可用余额" /> -->
      <el-table-column align="center" property="status" label="账户状态">
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(statusConfig)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column property="createTime" align="center" label="创建时间" min-width="150" show-overflow-tooltip sortable />
      <el-table-column property="address" align="center" label="操作" min-width="120">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:tradingAccount:details'">
            <el-button link type="primary" @click="viewUserDetails(row['id'])">账户详情</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 蓝盾币充值 -->
    <DefaultDialog
      :show-close="true"
      :title="'蓝盾币充值'"
      v-model="landunCoinDialog"
      width="40%"
      @close="resetForm"
      destroy-on-close
      class="min-h-2/4"
      :lock-scroll="false">
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="rules" label-width="auto" class="demo-ruleForm" v-loading="recordLoading">
        <el-form-item label="充值账户" prop="incomeAccount" label-position="top" class="pt-6">
          <el-select v-model="ruleForm.incomeAccount" placeholder="请输入" disabled>
            <el-option label="Zone one" value="shanghai" />
            <el-option label="Zone two" value="beijing" />
          </el-select>
        </el-form-item>
        <el-form-item label="充值数量" prop="income" label-position="top">
          <el-input v-model="ruleForm.income" placeholder="请输入(限数字)" type="number" />
        </el-form-item>
        <el-form-item label="说明" prop="remark" label-position="top">
          <el-input v-model="ruleForm.remark" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer v-if="!recordLoading">
        <el-button @click="resetForm">取消</el-button>
        <el-button maxlength="50" show-word-limit type="primary" @click="submitForm"> 确认 </el-button>
      </template>
    </DefaultDialog>

    <!-- 交易账户详情 -->
    <DefaultDialog destroy-on-close title="账户详情" v-model="rewardsDialog" width="700px" @close="handleDialogClose">
      <div class="h-140 current" v-loading="recordLoading" element-loading-text="加载中....." :class="{ isScroll: loading === true }">
        <el-row>
          <el-col :span="24"> 账户信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-6">
            <el-col :span="12"> 类型：{{ userAccountType ? userAccountType : '-' }} </el-col>
            <el-col :span="12"> 项目名称：{{ userAccountDetail.projectName ? userAccountDetail.projectName : '-' }} </el-col>
          </el-row>
          <el-row class="pb-6" v-if="userAccountDetail.type !== 'PROJECT'">
            <el-col :span="12"> 标段号：{{ userAccountDetail.orgCode ? userAccountDetail.orgCode : '-' }} </el-col>
            <el-col :span="12" v-if="userAccountDetail.type === 'PERSON'">
              姓名：{{ userAccountDetail.personName ? userAccountDetail.personName : '-' }}
            </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 账户ID：{{ userAccountDetail.num ? userAccountDetail.num : '-' }} </el-col>
            <el-col :span="12"> 账户余额：{{ userAccountDetail.balance }} </el-col>
          </el-row>
          <el-row class="pb-6">
            <el-col :span="12"> 可用余额：{{ userAccountDetail.usefulBalance }} </el-col>
            <el-col :span="12"> 状态：{{ userAccountStatus }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="24"> 创建时间：{{ userAccountDetail.createTime ? userAccountDetail.createTime : '-' }} </el-col>
          </el-row>
        </div>
        <el-row class="pb-3">
          <el-col :span="24"> 账户交易记录 </el-col>
        </el-row>
        <div v-if="activities?.length > 0">
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :icon="activity.icon"
              :type="activity.type"
              :color="activity.color"
              :size="activity.size"
              :hollow="activity.hollow">
              {{ `${activity.timestamp} ${activity.content}` }}
              <el-popover class="box-item" :content="activity?.remark" :width="200">
                <template #reference>
                  <el-button type="primary" link>说明</el-button>
                </template>
              </el-popover>
            </el-timeline-item>
          </el-timeline>
        </div>
        <div class="empty-box" v-else>暂无数据</div>
      </div>
    </DefaultDialog>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :page-sizes="defaultPageSizes"
      :total="totals"
      @change="getList" />
  </div>
</template>
<script setup>
// 资金管理--交易账户
import { ref, reactive, onMounted, computed } from 'vue';
import { objectToTagsEnum } from '@/utils/utils';
import { getProjectList } from '@/data/project';
import { querySelectionList } from '@/data/IdentityInterface';
import { defaultPageSizes } from '@/constants/app';
import DictTag from '@/components/base/DictTag.vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getUserAccountList, getUserAccountInfo, accountRecharge } from '@/data/FundManagement/fundManagement';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { AccountTypeOptions, StatusTypeOptions, statusConfig, TransactionTypeOptions } from './component/enum';
const searchData = ref({
  sort: 'DESC',
});
const totals = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableData = ref([]);
const formConfig = reactive([
  { label: '账户类型', key: 'typeList', type: 'checkbox', options: AccountTypeOptions?.options },
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectOpts.value),
    events: {
      change: (v) => {
        getSectionOpts(v);
      },
    },
  },
  { label: '标段名称', key: 'orgId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => sectionOpts.value) },
  { label: '姓名', key: 'personName', type: 'input', props: { placeholder: '请输入' } },
  { label: '账户号', key: 'num', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '账户状态',
    key: 'statusList',
    type: 'checkbox',
    options: StatusTypeOptions?.options,
  },
]);
const SearchFormRef = ref(null);
const projectOpts = ref([]);
function getProjectOpts() {
  getProjectList({}).then((res) => {
    projectOpts.value = (res.data || []).map((i) => {
      return { label: i.name, value: i.id };
    });
  });
}
//项目选择更新
const sectionOpts = ref([]);
function getSectionOpts(value) {
  SearchFormRef.value?.updateFormByKeys('orgId', null);
  if (!value || value.length === 0) {
    sectionOpts.value = [];
  } else {
    const pId = Array.isArray(value) ? value.join(',') : value;
    querySelectionList({ projectId: pId }).then((res) => {
      sectionOpts.value = (res || []).map((i) => {
        return { label: i.code, value: i.id };
      });
    });
  }
}
const landunCoinDialog = ref(false);
const rowSelection = ref([]);
const rewardsDialog = ref(false);
const selectionIds = ref([]);
const ruleFormRef = ref();
const ruleForm = reactive({
  income: '',
  incomeAccount: '',
  remark: '',
});
const activities = ref([]); //账户交易记录
const userAccountDetail = ref({
  id: '',
  projectId: '', // 项目id
  orgId: '', // 单位（标段）id
  deptId: '', // 部门（标段）id
  userId: '', // 用户id
  num: '', // 账户编号
  balance: 0, // 账户余额
  usefulBalance: 0, // 可用账户余额
  type: '', // 账户类型
  status: '', // 账户状态（0-可用 1-冻结）
  createBy: '', // 创建人id
  createByName: '', // 创建人
  createTime: '', // 创建时间
  updateTime: '', // 更新时间
  projectName: '', // 项目名称
  orgCode: '', // 标段号
  personName: '', // 姓名
  recordTabVoList: [],
});

const rules = reactive({
  remark: [{ required: true, message: '请输入充值说明', trigger: 'blur' }],
  incomeAccount: [
    {
      required: true,
      trigger: 'change',
    },
  ],
  income: [
    {
      required: true,
      message: '请输入充值数量',
      trigger: 'change',
    },
  ],
});

function handleQuery(params) {
  if (!params?.projectIds || params?.projectIds.length === 0) {
    sectionOpts.value = [];
    // searchFom.value.postId = null
    SearchFormRef.value?.updateFormByKeys('orgId', null);
  }
  searchData.value = { ...params };
  getList();
}

const handleSelectionChange = (row) => {
  rowSelection.value = row;
  ruleForm.incomeAccount = rowSelection.value[0]?.num;
  selectionIds.value = row.map((item) => item.id);
};

/** 导出 */
const handleExport = async () => {
  ElMessage.warning('功能开发中！');
  return;
};

const userAccountStatus = computed(() => {
  return userAccountDetail.value?.status === '0' ? '正常' : userAccountDetail.value?.status === '1' ? '冻结' : '异常';
});
const userAccountType = computed(() => {
  return AccountTypeOptions?.options.find((type) => type.value === userAccountDetail.value.type)?.label;
});
const disclosureButtonEnabled = computed(() => {
  const isMoreThanOneSelected = rowSelection.value.length > 1;
  if (isMoreThanOneSelected) {
    return true;
  }
  if (rowSelection.value.length === 0) {
    return true;
  }
  return false;
});

const getList = () => {
  let obj = {
    ...paginationParams.value,
    // orgIds: orgList.value.map((item) => item.id),
    // orgId: orgId,
    // projectId: projectId,
    ...searchData.value,
  };
  // console.log(obj);
  // return;
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getUserAccountList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

const accountTransfer = () => {
  ElMessage.warning('功能开发中！');
};

const accountPayIn = () => {
  ElMessage.warning('功能开发中！');
};
const accountPayOut = () => {
  ElMessage.warning('功能开发中！');
};

const handleFreeze = () => {
  ElMessage.warning('功能开发中！');
};

const handleUnlock = () => {
  ElMessage.warning('功能开发中！');
};

// 查看账户详情
const viewUserDetails = (id) => {
  recordWrapLoading(async () => {
    rewardsDialog.value = true;
    const data = await getUserAccountInfo(id);
    userAccountDetail.value = data?.data;
    if (Array.isArray(data?.data.recordTabVoList)) {
      activities.value = data?.data.recordTabVoList?.map((item) => {
        const transactionType = TransactionTypeOptions?.options.find((type) => type.value === item.type)?.label;
        return {
          content: `${item.createByName}, ${transactionType}${item?.amount}蓝盾币`,
          timestamp: item?.createTime,
          type: 'primary',
          hollow: true,
          remark: item.remark,
        };
      });
    }
  });
};
const resetForm = () => {
  landunCoinDialog.value = false;
  if (!ruleFormRef.value) return;
  ruleFormRef.value.resetFields();
  ruleForm.income = '';
  ruleForm.incomeAccount = '';
  ruleForm.remark = '';
};

const submitForm = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async (valid) => {
    if (valid) {
      if (rowSelection.value[0]?.id) {
        ruleForm.incomeAccount = rowSelection.value[0]?.id;
        const res = await accountRecharge({ ...ruleForm });
        if (res) {
          ElMessage.success('保存成功！');
          landunCoinDialog.value = false;
          getList();
        } else {
          landunCoinDialog.value = false;
          ElMessage.danger('操作失败！');
        }
      }
    }
  });
};

const handleDialogClose = () => {
  userAccountDetail.value = {
    id: '',
    projectId: '', // 项目id
    orgId: '', // 单位（标段）id
    deptId: '', // 部门（标段）id
    userId: '', // 用户id
    num: '', // 账户编号
    balance: 0, // 账户余额
    usefulBalance: 0, // 可用账户余额
    type: '', // 账户类型
    status: '', // 账户状态（0-可用 1-冻结）
    createBy: '', // 创建人id
    createByName: '', // 创建人
    createTime: '', // 创建时间
    updateTime: '', // 更新时间
    projectName: '', // 项目名称
    orgCode: '', // 标段号
    personName: '', // 姓名
    recordTabVoList: [],
  };
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

onMounted(() => {
  getProjectOpts();
  getList();
});
</script>
<style scoped lang="scss">
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
:deep(.acceptTypeTips) {
  position: absolute;
  top: -36px;
  left: 28px;
}
.current {
  &.isScroll {
    overflow: hidden;
  }
}
.empty-box {
  height: 30%;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  background-color: #f8f9fa;
  :deep(.el-timeline-item__wrapper) {
    display: flex;
    align-items: center;
    font-size: 14px;
    color: #535a71;
  }
}
</style>
