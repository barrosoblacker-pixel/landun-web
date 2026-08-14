<script setup lang="ts">
// 用户管理——身份审核
import type { UserAuditInfo } from '@/data/userAudit';
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum, isTopAdmin } from '@/utils/utils';
import { defaultPageSizes } from '@/constants/app';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { ApproveStatusEnum, ApproveStatusWithOptions, ApproveStatusWithDescription } from '@/enums/userAuditEnum';
import { ref, onMounted, reactive, computed } from 'vue';
import type { FormRules, FormInstance } from 'element-plus';
import { IdentityTypeEnum } from '@/enums/global';
import { IdentityTypeOptions, professionalOptions } from '@/data/IdentityApplication/IdentityApplication';
import {
  querySelectionList,
  identityVerification,
  getIdentityVerificationList,
  getAuditInfer,
  deleteAuditRecord,
  queryRoleList,
} from '@/data/IdentityInterface';
import { getProjectList } from '@/data/projectAccess';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
const { loading, wrapLoading } = useLoading();
import { useGetIdentityList } from '@/data/account';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(useUserStore());
const { userIdentityList, userAccount } = storeToRefs(userStore);
const dialogLoading = ref(false);
interface SearchFormValues {
  name?: string;
  typeList?: IdentityTypeEnum[];
  projectIds?: string[];
  orgId?: string | number;
  orgCode?: string;
  approveStatusList?: ApproveStatusWithDescription;
  applyTypeList?: string[];
  createTime?: [string, string];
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
const currentSearchParams = ref<Record<string, FormValueType>>({ sort: 'DESC' });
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
  { label: '身份类型', key: 'typeList', type: 'checkbox', options: IdentityTypeOptions?.options },
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectList.value),
  },
  { label: '标段号', key: 'orgId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => orgList.value) },
  { label: '单位名称', key: 'orgCode', type: 'input', props: { placeholder: '请输入' } },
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
  {
    label: '提交时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const formSearchRef = ref();
const StatusTypeOptions: Record<string, toTagsType> = {
  PENDING_REVIEW: { type: 'warning', label: '审核中', class: 'customClass' },
  APPROVAL: { type: 'success', label: '已通过', class: 'customClass' },
  FAILED: { type: 'danger', label: '未通过', class: 'customClass' },
};

const projectList = ref<{ value: string; label: string }[]>([]);
const orgList = ref<{ value: string; label: string }[]>([]);

const identityInfo = reactive({
  projectId: '', //项目id
  orgId: '', //机构/标段id
  identityType: '',
  supervisionId: '',
});

const auditTable = ref<UserAuditInfo[]>();

const authFormRef = ref<FormInstance>();

const rules = reactive<FormRules<RuleForm>>({
  approveStatus: [{ required: true, message: '请选择', trigger: 'blur' }],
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
    await getRoleLists();
    dialogLoading.value = false;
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

const { getIdentityList } = useGetIdentityList({
  onSuccess: (data) => {
    userIdentityList.value = data?.data;
  },
});

// 获取权限角色
const getRoleLists = async () => {
  const { projectId, orgId, type, supervisionId } = authForm.value ?? {};
  identityInfo.identityType = type ?? '';
  identityInfo.projectId = projectId ?? '';
  identityInfo.orgId = orgId ?? '';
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
      ...currentSearchParams.value,
    });
    auditTable.value = rows;
    initState.total = total;
  });
};

const handleChange = (val: string) => {
  if (val === 'FAILED') {
    authForm.value.roleId = '';
  }
};

onMounted(async () => {
  getList();
  await getProjectList().then((res) => {
    if (res.data) {
      projectList.value = res.data.map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
  });
});

const dialogCloseAudit = () => {
  dialogObjAudit.dialogVisible = false;
  authForm.value = { ...initState };
  if (authFormRef.value) {
    authFormRef.value.resetFields();
  }
};
let lastProjectIds: string[] | undefined | null = null;
const valueChange = async (val: SearchFormValues) => {
  if (val.projectIds === lastProjectIds) {
    return;
  }
  if (val.projectIds) {
    lastProjectIds = val.projectIds;
    orgList.value = [];
    let params = { ...val };
    delete params?.orgId;
    formSearchRef.value?.updateForm(params);
    console.log(formSearchRef.value);
    const pId = Array.isArray(val.projectIds) ? val.projectIds.join(',') : val.projectIds;
    const data = await querySelectionList({ projectId: pId });
    if (Array.isArray(data) && data?.length !== 0) {
      orgList.value = data.map((item) => {
        return {
          value: item.id,
          label: item.code,
        };
      });
    }
  } else {
    lastProjectIds = null;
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
      dialogLoading.value = true;
      identityVerification({ ...authForm.value }).then(() => {
        authForm.value = { ...initState };
        getList();
      });
      dialogObjAudit.dialogVisible = false;
      // 审核为当前身份的时候刷新头部身份列表
      if (authForm.value.accountId === userIdentity.value?.accountId) {
        getIdentityList({ accountId: userAccount.value?.id ?? '' });
      }
    }
    dialogLoading.value = false;
  });
};

const identityName = (type: string) => {
  const matchedOption = IdentityTypeOptions?.options.find((option) => option.value === type);
  if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type)) {
    return '项目管理';
  }
  return matchedOption?.label || '-';
};

// 关闭弹窗
const dialogCloseDet = () => {
  dialogObjDetail.dialogVisible = false;
  authForm.value = { ...initState };
};

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  const obj = { startDate: '', endDate: '' };
  if (params?.createTime) {
    obj.startDate = params.createTime[0];
    obj.endDate = params.createTime[1];
  }
  const requestParams: Record<string, FormValueType> = { ...obj, ...params, sort: currentSearchParams.value.sort };
  if ('createTime' in requestParams) {
    delete requestParams.createTime;
  }
  currentSearchParams.value = requestParams;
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
  <div class="flex flex-col h-full w-full">
    <SearchForm
      ref="formSearchRef"
      @valueChange="valueChange"
      :form-config="formConfig"
      placeholder="姓名/项目名称"
      @search="handleSearch"
      :iconDirection="true">
    </SearchForm>
    <el-table
      @sort-change="sortChange"
      class="flex-1"
      :data="auditTable"
      v-loading="loading"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" fixed label="序号" width="55" type="index" />
      <el-table-column label="姓名" fixed align="center" key="name" prop="name" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="身份型" align="center" key="type" prop="type" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.type ? identityName(scope.row.type) : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核类型" align="center" key="applyType" prop="applyType" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.applyType == '0' ? '身份认证' : scope.row.applyType == '1' ? '身份注销' : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="项目名称" align="center" key="projectName" prop="projectName" :show-overflow-tooltip="true" min-width="200">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="center" key="orgCode" prop="orgCode" :show-overflow-tooltip="true" min-width="180">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="单位名称" align="center" key="orgName" prop="orgName" :show-overflow-tooltip="true" min-width="200">
        <template #default="scope">
          <span>{{ scope.row.orgName ? scope.row.orgName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="center" key="phoneNumber" prop="phoneNumber" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.phoneNumber ? scope.row.phoneNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="部门" align="center" key="departmentName" prop="departmentName" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.departmentName ? scope.row.departmentName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="岗位" align="center" key="postName" prop="postName" :show-overflow-tooltip="true" min-width="120">
        <template #default="scope">
          <span>{{ scope.row.postName ? scope.row.postName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" key="approveStatus" prop="approveStatus" :show-overflow-tooltip="true" min-width="120">
        <template #default="{ row }">
          <DictTag v-if="row.approveStatus" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.approveStatus" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="提交时间" align="center" key="createTime" prop="createTime" show-overflow-tooltip sortable min-width="180" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
            link
            v-permission="'system:identityAudit:audit'"
            :disabled="row.approveStatus === ApproveStatusEnum.APPROVAL || row.approveStatus === ApproveStatusEnum.FAILED"
            type="primary"
            @click="handleAudit(row.id, row.applyType)"
            >审核</el-button
          >
          <el-button link type="primary" @click="handleDetails(row.id)" v-permission="'system:identityAudit:details'">详情</el-button>
          <el-button
            v-permission="'system:identityAudit:delete'"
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
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjAudit.dialogTitle"
      @close="dialogCloseAudit"
      v-model="dialogObjAudit.dialogVisible"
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
                <el-input type="textarea" :rows="3" maxlength="800" show-word-limit v-model="authForm.approveInstructions" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="resetForm(authFormRef)">取消</el-button>
          <el-button type="primary" @click="submitForm(authFormRef)"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDet"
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
  padding: 15px;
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
:deep(.el-checkbox-group) {
  display: flex;
  flex-wrap: nowrap;
  .el-checkbox {
    margin-right: 12px;
  }
}
</style>
