<script setup lang="ts">
// 系统中心--身份审核
import type { UserAuditInfo } from '@/data/userAudit';
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, isTopAdmin } from '@/utils/utils';
import { defaultPageSizes } from '@/constants/app';
import { ApproveStatusEnum, ApproveStatusWithOptions } from '@/enums/userAuditEnum';
import { ref, onMounted, reactive, computed } from 'vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import type { FormRules, FormInstance } from 'element-plus';
import { IdentityTypeOptions, professionalOptions } from '@/data/IdentityApplication/IdentityApplication';
import { identityVerification, getIdentityVerificationList, getAuditInfer, deleteAuditRecord, queryRoleList } from '@/data/IdentityInterface';

import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { storeToRefs } from 'pinia';
import { useGetIdentityList } from '@/data/account';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(useUserStore());
const { userIdentityList, userAccount } = storeToRefs(userStore);
const { loading, wrapLoading } = useLoading();
const dialogLoading = ref(false);
const TABLE_CONFIG_CODE = 'IDENTITYCHECKS_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, number | string | undefined>;
const colWidths = computed(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
interface SearchFormValues {
  name?: string;
  phoneNumber?: string;
  departmentId?: string | number;
  postId?: string | number;
  approveStatusList?: string[];
  applyTypeList?: string[];
}
interface RuleForm {
  type: string;
  nickName: string;
  sex: string;
  deptName: string;
  departmentName: string;
  postName: string;
  idNumber: string;
  email: string;
  approveStatus: string;
  roleName: string;
  roleId: string;
  approvePeopleName: string;
}
const formSearchRef = ref();
const currentSearchParams = ref({ sort: 'DESC' });
const initState = {
  profession: '',
  major: '',
  accountId: '',
  applyType: '',
  identityType: '', //身份类型code
  projectId: '', //项目id
  orgName: '', // 单位名称
  orgCode: '', // 标段号
  projectName: '',
  approveDate: '',
  approveInstructions: '',
  createTime: '',
  orgId: '', //机构/标段id
  type: '',
  name: '',
  deptName: '',
  departmentName: '', // 部门名称
  postName: '', //岗位名称
  idNumber: '',
  email: '',
  approveStatus: '',
  roleName: '',
  roleId: '',
  approvePeopleName: '', // 审核人
  userType: '',
  total: 0,
  remark: '',
  supervisionId: '',
};
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const authForm = ref({ ...initState });
const formConfig: SearchFormConfig[] = reactive([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '手机号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '部门', key: 'departmentId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => departmentOpts.value) },
  { label: '岗位', key: 'postId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => postOpts.value) },
  { label: '审核状态', key: 'approveStatusList', type: 'checkbox', options: ApproveStatusWithOptions.options },
  {
    label: '审核类型',
    key: 'applyTypeList',
    type: 'checkbox',
    options: [
      { label: '身份认证', value: '0' },
      { label: '身份注销', value: '1' },
    ],
  },
]);
const StatusTypeOptions: Record<string, toTagsType> = {
  PENDING_REVIEW: { type: 'warning', label: '审核中', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};
const departmentOptionParams = computed(() => {
  const supervisionTypes = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
  return {
    isShowAll: false,
    ...(userIdentity.value?.type && supervisionTypes.includes(userIdentity.value.type)
      ? { supervisionId: userIdentity.value?.orgId }
      : userIdentity.value?.type === 'ADMIN'
        ? { supervisionId: '100' }
        : { orgId: userIdentity.value?.orgId }),
  };
});
const {
  departmentOptions: sharedDepartmentOptions,
  postOptions: sharedPostOptions,
  refresh: refreshDepartmentOptions,
  selectDepartment: syncDepartmentPostOptions,
} = useDepartmentPostOptions(departmentOptionParams, { immediate: false, watch: false });
const departmentOpts = ref<{ value: string; label: string }[]>([]);
const postOpts = ref<{ value: string; label: string }[]>([]);
const syncDepartmentOptionState = () => {
  departmentOpts.value = sharedDepartmentOptions.value.map((item) => ({ value: item.value, label: item.label }));
};
const syncPostOptionState = (departmentId?: string | number) => {
  syncDepartmentPostOptions(departmentId);
  postOpts.value = sharedPostOptions.value.map((item) => ({ value: item.value, label: item.label }));
};
const identityInfo = reactive({
  projectId: '', //项目id
  orgId: '', //机构/标段id
  identityType: '',
  supervisionId: '',
});

const auditTable = ref<UserAuditInfo[]>();

const authFormRef = ref<FormInstance>();

const rules = reactive<FormRules<RuleForm>>({
  approveStatus: [{ required: true, message: '请选择审核结果', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择分配系统操作权限', trigger: 'blur' }],
});
const dialogObjAudit = reactive({
  dialogVisible: false,
  dialogTitle: '审核',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});

// 获取审核信息
const handleAudit = async (id: string | number, applyType: string) => {
  if (applyType === '0') {
    dialogObjAudit.dialogTitle = '身份认证审核';
  } else {
    dialogObjAudit.dialogTitle = '身份注销审核';
  }
  dialogLoading.value = true;
  dialogObjAudit.dialogVisible = true;
  const data = await getAuditInfer(id);
  if (data) {
    const initialValues = {
      approveStatus: '',
      approveInstructions: '',
      roleId: '',
    };
    Object.assign(authForm.value, data, initialValues);
    getRoleLists();
    dialogLoading.value = false;
  }
};

const handleChange = (val: string) => {
  if (val === 'FAILED') {
    authForm.value.roleId = '';
  }
};

function sortChange(data: { order: string }) {
  if (!data.order) {
    return;
  }
  const sortOrder = data.order as keyof typeof SORT_MAP;
  currentSearchParams.value.sort = SORT_MAP[sortOrder];
  getList();
}

// 获取权限角色
const getRoleLists = async () => {
  const { projectId, orgId, type, supervisionId } = authForm.value;
  identityInfo.identityType = type;
  identityInfo.projectId = projectId;
  identityInfo.orgId = orgId;
  identityInfo.supervisionId = supervisionId ?? '';
  const finalIdentityInfo = type !== 'ADMIN' ? (({ supervisionId, ...rest }) => rest)(identityInfo) : identityInfo;
  const data = await queryRoleList({ ...finalIdentityInfo });
  if (data && Array.isArray(data)) {
    roleOpts.value = data.map((item) => ({
      id: item.id,
      label: item.name,
      code: item.code,
    })) as { id: string; label: string; code: string }[];
  }
};

// 获取身份审核记录详情
const handleDetails = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjDetail.dialogVisible = true;
  const data = await getAuditInfer(id);
  if (data) {
    Object.assign(authForm.value, data);
    dialogLoading.value = false;
  }
};

const handleDelete = async (id: string | number) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await deleteAuditRecord(id).then(() => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

/** 查询用户列表 */
const getList = () => {
  wrapLoading(async () => {
    const { rows, total } = await getIdentityVerificationList({
      ...paginationParams.value,
      orgId: userIdentity.value?.orgId || '',
      supervisionId: userIdentity.value?.supervisionId || '',
      projectId: userIdentity.value?.projectId || '',
      ...currentSearchParams.value,
    });
    auditTable.value = rows;
    initState.total = total;
  });
};
let lastProjectIds: string | number | null = null;
const valueChange = async (val: SearchFormValues) => {
  if (val.departmentId === lastProjectIds) {
    return;
  }
  if (val.departmentId) {
    lastProjectIds = val.departmentId;
    let params = { ...val };
    delete params?.postId;
    formSearchRef.value?.updateForm(params);
    syncPostOptionState(val.departmentId);
  } else {
    postOpts.value = [];
    lastProjectIds = null;
  }
};
const screenData = async () => {
  await refreshDepartmentOptions(true);
  syncDepartmentOptionState();
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
  screenData();
});

const dialogCloseAudit = () => {
  dialogObjAudit.dialogVisible = false;
  authForm.value = { ...initState };
  if (authFormRef.value) {
    authFormRef.value.resetFields();
  }
};

const roleOpts = ref<{ id: string; label: string; code: string }[]>([]);
const resetForm = (formEl: FormInstance | undefined) => {
  dialogObjAudit.dialogVisible = false;
  authForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      identityVerification({ ...authForm.value })
        .then(() => {
          dialogObjAudit.dialogVisible = false;
          authForm.value = { ...initState };
          getList();
        })
        .catch(() => {
          dialogObjAudit.dialogVisible = false;
          authForm.value = { ...initState };
        });

      // 审核为当前身份的时候刷新头部身份列表
      if (authForm.value.accountId === userIdentity.value?.accountId) {
        getIdentityList({ accountId: userAccount.value?.id ?? '' });
      }
    }
  });
};

const { getIdentityList } = useGetIdentityList({
  onSuccess: (data) => {
    userIdentityList.value = data?.data;
  },
});

// 关闭弹窗
const dialogCloseDet = () => {
  dialogObjDetail.dialogVisible = false;
  authForm.value = { ...initState };
};

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  currentSearchParams.value = { ...params, sort: currentSearchParams.value.sort };
  paginationParams.value.pageNumber = 1;
  getList();
};

// 身份类型
const matchedIdentityName = computed(() => {
  const type = authForm.value.type;
  const matchedOption = IdentityTypeOptions?.options.find((option) => option.value === type);
  if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type)) {
    return '项目管理';
  }
  return matchedOption?.label || '-';
});

const reviewType = computed(() => {
  return authForm.value.applyType == '1' ? true : false;
});

// 审核状态
const matchedStatusName = computed(() => {
  return ApproveStatusWithOptions.options.find((opt) => opt.value === authForm.value.approveStatus)?.label;
});
</script>
<template>
  <div class="flex flex-col h-full w-full new-settings">
    <SearchForm
      ref="formSearchRef"
      title="身份审核"
      button-group-position="after-search"
      @valueChange="valueChange"
      :form-config="formConfig"
      placeholder="姓名"
      search-input-mode="hover"
      @search="handleSearch">
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      :data="auditTable"
      v-loading="loading"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      border>
      <el-table-column type="selection" width="55" :resizable="false" align="left" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column label="姓名" align="left" key="name" prop="name" :width="colWidths.name" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="审核类型"
        align="left"
        key="applyType"
        prop="applyType"
        :width="colWidths.applyType"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.applyType == '0' ? '身份认证' : scope.row.applyType == '1' ? '身份注销' : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="手机号"
        align="left"
        key="phoneNumber"
        prop="phoneNumber"
        :width="colWidths.phoneNumber"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.phoneNumber ? scope.row.phoneNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="部门"
        align="left"
        key="departmentName"
        prop="departmentName"
        :width="colWidths.departmentName"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.departmentName ? scope.row.departmentName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="岗位"
        align="left"
        key="postName"
        prop="postName"
        :width="colWidths.postName"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.postName ? scope.row.postName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="审核状态"
        align="left"
        key="approveStatus"
        prop="approveStatus"
        :width="colWidths.approveStatus"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="{ row }">
          <DictTag v-if="row.approveStatus" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.approveStatus" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="提交时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        show-overflow-tooltip
        sortable="custom"
        min-width="150" />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <el-button
            link
            v-permission="'systemCenter:identityChecks:audits'"
            :disabled="row.approveStatus === ApproveStatusEnum.APPROVAL || row.approveStatus === ApproveStatusEnum.FAILED"
            type="primary"
            @click="handleAudit(row.id, row.applyType)"
            >审核</el-button
          >
          <el-button link type="primary" @click="handleDetails(row.id)" v-permission="'systemCenter:identityChecks:particulars'">详情</el-button>
          <el-button
            v-permission="'systemCenter:identityChecks:del'"
            link
            @click="handleDelete(row.id)"
            el-button
            :disabled="row.approveStatus === 'PENDING_REVIEW'"
            type="danger"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :page-sizes="defaultPageSizes"
      :total="initState.total"
      @change="() => getList()" />
    <!-- 审核 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjAudit.dialogTitle"
      @close="dialogCloseAudit"
      v-model="dialogObjAudit.dialogVisible"
      destroy-on-close
      width="40%">
      <div v-loading="dialogLoading">
        <el-row>
          <el-col :span="24"> 身份信息</el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-4">
            <el-col :span="12"> 用户类型：{{ matchedIdentityName }}</el-col>
            <el-col :span="12"> 姓名：{{ authForm.name ? authForm.name : '-' }}</el-col>
          </el-row>
          <el-row class="pb-4" v-if="['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(authForm.type)">
            <el-col :span="12"> 项目名称： {{ authForm.projectName ? authForm.projectName : '-' }}</el-col>
            <el-col :span="12"> 标段号：{{ authForm.orgCode ? authForm.orgCode : '-' }} </el-col>
          </el-row>
          <el-row class="pb-4">
            <el-col :span="12"> 部门： {{ authForm.departmentName ? authForm.departmentName : '-' }} </el-col>
            <el-col :span="12"> 岗位： {{ authForm.postName ? authForm.postName : '-' }}</el-col>
          </el-row>
          <el-row class="pb-4" v-if="['INDUSTRY_EXPERT'].includes(authForm.type)">
            <el-col :span="12"> 专业： {{ authForm.major ? authForm.major : '-' }} </el-col>
            <el-col :span="12"> 职称： {{ professionalOptions?.options.find((type) => type.value === authForm.profession)?.label }}</el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              单位名称：
              <template v-if="!['INDUSTRY_EXPERT'].includes(authForm.type)">
                {{ authForm.orgName ? authForm.orgName : '-' }}
              </template>
              <template v-else>
                {{ authForm.orgId ? authForm.orgId : '-' }}
              </template>
            </el-col>
          </el-row>
        </div>
        <el-row v-if="reviewType">
          <el-col :span="24">
            <div>注销原因</div>
            <div class="details-box">
              <el-text line-clamp="2">{{ authForm.remark ? authForm.remark : '-' }}</el-text>
            </div>
          </el-col>
        </el-row>
        <el-form ref="authFormRef" :model="authForm" label-position="top" :rules="rules" class="pt-3">
          <el-row :gutter="40">
            <el-col :span="reviewType ? 24 : 12">
              <el-form-item label="审核结果" prop="approveStatus">
                <el-select v-model="authForm.approveStatus" placeholder="请选择" @change="handleChange">
                  <el-option label="通过" value="APPROVAL" />
                  <el-option label="不通过" value="FAILED" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="!reviewType">
              <el-form-item label="分配系统操作权限" v-if="authForm.approveStatus === 'APPROVAL'" prop="roleId">
                <el-select v-model="authForm.roleId" placeholder="请选择">
                  <el-option v-for="item in roleOpts" :key="item.id" :label="item.label + isTopAdmin(item.code)" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="说明">
                <el-input type="textarea" :rows="5" maxlength="800" show-word-limit v-model="authForm.approveInstructions" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <el-button @click="resetForm(authFormRef)">取消</el-button>
        <el-button type="primary" @click="submitForm(authFormRef)"> 确定 </el-button>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDet"
      destroy-on-close
      v-model="dialogObjDetail.dialogVisible"
      width="40%">
      <div v-loading="dialogLoading">
        <el-row>
          <el-col :span="24"> 身份信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-4">
            <el-col :span="12">
              <el-text truncated> 身份类型： {{ matchedIdentityName }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 姓名： {{ authForm.name ? authForm.name : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-4" v-if="['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(authForm.type)">
            <el-col :span="12">
              <el-text truncated> 项目名称： {{ authForm.projectName ? authForm.projectName : '-' }} </el-text>
            </el-col>
            <el-col :span="12">
              <el-text truncated> 标段号：{{ authForm.orgCode ? authForm.orgCode : '-' }} </el-text>
            </el-col>
          </el-row>
          <el-row class="pb-4">
            <el-col :span="12"> 部门： {{ authForm.departmentName ? authForm.departmentName : '-' }} </el-col>
            <el-col :span="12"> 岗位： {{ authForm.postName ? authForm.postName : '-' }}</el-col>
          </el-row>
          <el-row class="pb-4">
            <el-col :span="12">
              单位名称：
              <template v-if="!['INDUSTRY_EXPERT'].includes(authForm.type)">
                {{ authForm.orgName ? authForm.orgName : '-' }}
              </template>
              <template v-else>
                {{ authForm.orgId ? authForm.orgId : '-' }}
              </template>
            </el-col>
          </el-row>
        </div>
        <el-row v-if="reviewType" class="py-2">
          <el-col :span="24">
            <div>注销原因</div>
            <div class="details-box">
              <el-text line-clamp="2">{{ authForm.remark ? authForm.remark : '-' }}</el-text>
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24"> 审核信息 </el-col>
        </el-row>
        <div class="details-box">
          <el-row class="pb-4">
            <el-col :span="12"> 审核结果：{{ matchedStatusName }}</el-col>
            <el-col :span="12"> 审核人： {{ authForm.approvePeopleName ? authForm.approvePeopleName : '-' }}</el-col>
          </el-row>
          <el-row class="pb-4">
            <el-col :span="12"> 审核时间：{{ authForm.approveDate ? authForm.approveDate : '-' }}</el-col>
            <el-col :span="12"> 分配系统操作权限： {{ authForm.roleName ? authForm.roleName : '-' }} </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-text line-clamp="2"> 说明： {{ authForm.approveInstructions ? authForm.approveInstructions : '-' }}</el-text>
            </el-col>
          </el-row>
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>

<style scoped lang="scss">
:deep(.hide-scrollbar) {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.details-box {
  margin: 10px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog) {
  padding-bottom: 0 !important;
}
.btn {
  :deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
  }
}
.search-box {
  background-color: rgba(241, 242, 244, 1);
}
</style>
