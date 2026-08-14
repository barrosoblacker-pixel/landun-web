<script setup lang="ts">
import type { UserManage } from '@/data/userManage/userManage';
import { ref, onMounted, reactive, computed, watch } from 'vue';
import { defaultPageSizes } from '@/constants/app';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { IdentityStatusOpt } from '@/data/IdentityApplication/IdentityApplication';
import BasePagination from '@/components/base/BasePagination.vue';
const userManageTable = ref<UserManage[]>();
import type { FormInstance, ElForm } from 'element-plus';
import {
  getIdentityList,
  getIdentityInfo,
  deleteIdentity,
  disabledIdentity,
  enableIdentity,
  editUserInfer,
  addIdentity,
  passwordReset,
  editIdentity,
  identityLogout,
  getIdentityProject,
  deleteIdentityProject,
} from '@/data/userManage/UserManagementInterface';
import Delete from '@/assets/svg/Delete.svg?component';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getRoleList, type RoleListVO } from '@/data/Authorization/authorizationPage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import permissionManagement from './permissionManagement.vue';
import DepartPosition from '@/components/biz/DepartmentPosition/DepartPosition.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import ProjectAllocationDialog from './ProjectAllocationDialog.vue';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { loading, wrapLoading } = useLoading();
const permissionManagementRef = ref();
const projectAllocationDialogRef = ref();
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const props = defineProps({
  activeSupervisionId: {
    type: String,
  },
  isShowBtn: {
    type: Boolean,
    required: false,
  },
  pageType: {
    type: String,
  },
  activeSectionObject: {
    type: Object,
    required: false,
  },
  supervisionId: {
    type: String,
  },
});
const departPositionRef = ref();
const StatusTypeOptions: Record<string, toTagsType> = {
  ACTIVE: { type: 'success', label: '正常', class: 'customClass' },
  DISABLED: { type: 'warning', label: '停用', class: 'customClass' },
  CANCELLED: { type: 'danger', label: '注销', class: 'customClass' },
};
const formConfig: SearchFormConfig[] = reactive([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '手机号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '部门', key: 'departmentName', type: 'input', props: { placeholder: '请输入' } },
  { label: '岗位', key: 'postName', type: 'input', props: { placeholder: '请输入' } },
  // {
  //   label: '分配权限',
  //   key: 'roleId',
  //   type: 'select',
  //   options: computed(() => allocationOpts.value),
  // },
  { label: '身份状态', key: 'statusList', type: 'checkbox', options: IdentityStatusOpt.options },
]);

const dialogObjEdit = reactive({
  dialogVisible: false,
  dialogTitle: '编辑',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});

const initState = {
  supervisionId: '', //监管单位 ID
  phoneNumber: '', // 手机
  departmentName: '', // 部门
  postName: '', // 岗位
  name: '',
  createTime: '',
  type: '',
  pageNumber: 1,
  pageSize: 10,
  total: 0,
};
const currentSearchParams = ref({ sort: 'DESC' });
const activeSectionObject = computed(() => {
  return props.activeSectionObject;
});
const userManageForm = ref<UserManage>({ ...initState });
const dialogLoading = ref(false);
const departmentOptionParams = computed(() => ({
  supervisionId: props.supervisionId,
  isShowAll: false,
}));
const {
  departmentOptions: departmentOpts,
  postOptions: postOpts,
  loading: isDepartmentLoading,
  refresh: refreshDepartmentOptions,
  selectDepartment: syncPostOptions,
} = useDepartmentPostOptions(departmentOptionParams, { immediate: false });
const userManageFormRef = ref<FormInstance>();

const selectedUsers = ref<UserManage[]>([]);

const selectDepartment = (val: string) => {
  userManageForm.value.departmentId = val;
  userManageForm.value.postId = '';
  syncPostOptions(val);
};

// 新增、编辑身份
const handleEdit = async (val: string, id?: string | number) => {
  dialogObjEdit.dialogVisible = true;
  dialogObjEdit.dialogTitle = val === 'add' ? '新增身份' : '编辑';
  if (val === 'add') {
    resetForm(userManageFormRef.value);
  } else if (id) {
    dialogLoading.value = true;
    const data = await getIdentityInfo(id);
    Object.assign(userManageForm.value, data);
  }
  await screenData(val);
  await getRoleListFunc();
};
// 部门、岗位筛选
const screenData = async (val: string) => {
  await refreshDepartmentOptions(true);
  syncPostOptions(val === 'add' ? '' : userManageForm.value.departmentId);
  dialogLoading.value = false;
};
// 详情
const handleDetails = async (id: string | number) => {
  dialogLoading.value = true;
  dialogObjDetail.dialogVisible = true;
  const data = await getIdentityInfo(id);
  if (data) {
    Object.assign(userManageForm.value, data);
    dialogLoading.value = false;
  }
};

const dialogCloseDetail = () => {
  dialogObjDetail.dialogVisible = false;
};

// 删除
const handleDelete = async (id: string | number) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await deleteIdentity(id).then(() => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

function isNumeric(str: string) {
  return /^\d+$/.test(str);
}

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  const obj = { name: '', phoneNumber: '' };
  if (params?.keywords) {
    if (isNumeric(params?.keywords)) {
      obj.phoneNumber = params.keywords;
    } else {
      obj.name = params.keywords;
    }
  }
  currentSearchParams.value = { ...obj, ...params, sort: currentSearchParams.value.sort };
  paginationParams.value.pageNumber = 1;
  getList();
};

const resetForm = (formEl: FormInstance | undefined, status?: 'cancel') => {
  if (status === 'cancel') {
    dialogObjEdit.dialogVisible = false;
  }
  const { supervisionId, type } = userManageForm.value;
  userManageForm.value = {
    ...initState,
    supervisionId,
    type,
  };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    const sectionType = props.activeSectionObject?.type;
    const formData: UserManage = { ...userManageForm.value };
    const { id } = formData;
    dialogLoading.value = true;
    if (sectionType) {
      formData.type = sectionType;
    }
    const action = id ? editUserInfer : addIdentity;
    action(formData)
      .then(() => {
        ElMessage.success(id ? '编辑成功' : '新增成功');
        dialogObjEdit.dialogVisible = false;
        getList();
      })
      .catch(() => {
        dialogObjEdit.dialogVisible = false;
        ElMessage.error(id ? '编辑失败' : '新增失败');
      });
  } catch (error) {
    console.error('表单提交失败:', error);
  } finally {
    dialogLoading.value = false;
  }
};

const dialogCloseEdit = () => {
  dialogObjEdit.dialogVisible = false;
  resetForm(userManageFormRef.value);
};

const disabledInput = computed(() => {
  return dialogObjEdit.dialogTitle === '编辑' ? true : false;
});

watch(
  [() => props.activeSupervisionId],
  ([newId]) => {
    if (newId) {
      userManageForm.value.supervisionId = newId;
      getList();
    }
  }
  // { immediate: true }
);

const isEligibleForCancellation = computed(() => {
  if (selectedUsers.value.length < 1) return false;
  const hasCancelledStatus = selectedUsers.value.some((user) => user.status === 'CANCELLED');
  return !hasCancelledStatus;
});

const isButtonDisabled = computed(() => {
  return selectedUsers.value.length < 1;
});

const isSingleSelectedAndDisabled = computed(() => {
  if (selectedUsers.value.length < 1) return false;
  const ineligibleStatusExists = selectedUsers.value.some((user) => user.status !== 'DISABLED');
  return !ineligibleStatusExists;
});

const isCurrentActive = computed(() => {
  if (selectedUsers.value.length <= 0) return false;
  const hasDisabled = selectedUsers.value.some((user) => user.status === 'DISABLED');
  if (hasDisabled) return false;
  return selectedUsers.value.every((user) => user.status === 'ACTIVE');
});

const isAssignPermissions = computed(() => {
  if (selectedUsers.value.length < 1) {
    return false;
  } else {
    return true;
  }
});

const openPermissionsGroups = () => {
  if (permissionManagementRef.value) {
    permissionManagementRef.value?.openPermissionDrawer();
  }
};

const openProjectAllocation = () => {
  if (projectAllocationDialogRef.value) {
    projectAllocationDialogRef.value.openDialog(selectedUsers.value);
  }
};
// 分配权限
const allocationOpts = ref<RoleListVO[]>([]);
const allocationRef = ref<InstanceType<typeof ElForm> | null>(null);
const allocationDialogVisible = ref(false);
const allocationForm = ref({
  roleId: '',
});
const resetAllocationForm = () => {
  if (!allocationRef.value) return;
  allocationRef.value.resetFields();
  allocationDialogVisible.value = false;
};
const submitAllocationForm = async () => {
  if (!allocationRef.value) return;
  await allocationRef.value.validate((valid: boolean) => {
    if (valid) {
      dialogLoading.value = true;
      const ids = selectedUsers.value.map((user) => user.id!) as string[];
      editIdentity({ ids: ids, roleId: allocationForm.value.roleId }).then((res) => {
        if (res.code === 200) {
          ElMessage.success('分配权限成功');
          allocationForm.value.roleId = '';
          dialogLoading.value = false;
          resetAllocationForm();
          getList();
        }
      });
      dialogLoading.value = false;
    }
  });
};
const getRoleListFunc = async () => {
  // 调用权限接口
  let params = {
    identityType: activeSectionObject.value?.type,
    isDefault: '0',
    // projectId: userIdentity.value?.projectId,
    supervisionId: activeSectionObject.value?.id,
    // orgId: userIdentity.value?.orgId,
  };
  // 监管类型  行业监管  企业监管 项目监管
  // if (
  //   userIdentity.value?.type == 'INDUSTRY_SUPERVISION' ||
  //   userIdentity.value?.type == 'ENTERPRISE_SUPERVISION' ||
  //   userIdentity.value?.type == 'PROJECT_SUPERVISION'
  // ) {
  //   delete params.orgId;
  // } else {
  //   delete params.supervisionId;
  // }
  getRoleList(params).then((res) => {
    allocationOpts.value = res.data;
  });
};
const assignPermissions = () => {
  allocationDialogVisible.value = true;
  getRoleListFunc();
};

// 身份注销按钮点击事件
const cancellation = () => {
  const ids = selectedUsers.value.map((user) => user.id!) as string[];
  if (ids) {
    ElMessageBox.confirm('是否确认注销当前用户身份认证，注销后用户将收回其访问权限，请谨慎操作！', '提示', { type: 'warning' }).then(async () => {
      await identityLogout(ids).then(() => {
        ElMessage.success('账号注销成功');
        getList();
      });
    });
  }
};

// 身份停用按钮点击事件
const disableIdentity = async () => {
  const ids = selectedUsers.value.map((user) => user.id!) as string[];
  if (ids) {
    ElMessageBox.confirm('是否确认停用当前选择的用户，账号停用后将无法进行登录，请谨慎操作！', '提示', { type: 'warning' }).then(async () => {
      await disabledIdentity(ids).then(() => {
        ElMessage.success('账号停用成功');
        getList();
      });
    });
  }
};

// 身份启用按钮点击事件
const handleEnableIdentity = async () => {
  const ids = selectedUsers.value.map((user) => user.id!) as string[];
  if (ids) {
    ElMessageBox.confirm('是否确认启用当前选择的用户，启用后将恢复系统登录！', '提示', { type: 'warning' }).then(async () => {
      await enableIdentity(ids).then(() => {
        ElMessage.success('账号启用成功');
        getList();
      });
    });
  }
};

// 密码重置
const passwordResets = async () => {
  const ids = selectedUsers.value.map((user) => user.accountId!) as string[];
  if (ids) {
    ElMessageBox.confirm('是否确认对当前选择的用户登录密码进行重置，重置后将恢复至初始密码（jsjd8888）！', '提示', { type: 'warning' }).then(
      async () => {
        await passwordReset({ operateFlag: 'resetPassword', accountIds: ids }).then(() => {
          ElMessage.success('密码重置成功');
          getList();
        });
      }
    );
  }
};

const rulesForm = computed(() => ({
  postId: [{ required: true, message: '请选择', trigger: 'blur' }],
  departmentId: [{ required: true, message: '请选择', trigger: 'blur' }],
  orgId: [{ required: true, message: '请选择', trigger: 'change blur' }],
  roleId: [{ required: true, message: '请选择分配权限', trigger: 'change blur' }],
  phoneNumber: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
}));

// 处理表格选择变化
const handleSelectionChange = (val: UserManage[]) => {
  selectedUsers.value = val;
};

const getList = () => {
  wrapLoading(async () => {
    const { supervisionId } = userManageForm.value;
    const obj = {
      supervisionId,
      ...paginationParams.value,
      ...currentSearchParams.value,
      excludeIdentityTypes: ['INDUSTRY_EXPERT'],
    };
    const { rows, total } = await getIdentityList(obj);
    userManageTable.value = rows;
    initState.total = total;
  });
};

const openGroups = () => {
  if (departPositionRef.value) {
    departPositionRef.value.showDrawer();
  }
};
const handleProjectAllocation = (id: string, projectCount: number) => {
  if (projectCount) {
    getIdentityProject({ identityId: id }).then((res) => {
      dialogDetailsVisible.value = true;
      projectDetailsList.value = res.data || [];
    });
  }
};
interface ProjectDetail {
  projectName?: string;
  projectId?: string;
  id?: string;
  identityId?: string;
  // 根据实际字段补充其它属性
}

// 项目详情弹窗
const dialogDetailsVisible = ref(false);
const defaultLoading = ref(false);
const projectDetailsList = ref<ProjectDetail[]>([]);
const dialogClosed = () => {
  dialogDetailsVisible.value = false;
  projectDetailsList.value = [];
  getList();
};
const releasePlay = (item: ProjectDetail) => {
  deleteIdentityProject({
    identityId: item.identityId!,
    projectIds: [item.projectId!],
  }).then(() => {
    ElMessage.success('删除成功');
    getIdentityProject({ identityId: item.identityId! }).then((res) => {
      dialogDetailsVisible.value = true;
      projectDetailsList.value = res?.data || [];
    });
  });
};

onMounted(() => {
  if (userIdentity.value) {
    userManageForm.value.type = userIdentity.value.type;
  }
  if (props.activeSupervisionId) {
    userManageForm.value.supervisionId = props.activeSupervisionId;
    getList();
  }
});
</script>
<template>
  <div class="flex flex-col h-full w-full">
    <SearchForm
      :form-config="formConfig"
      @search="handleSearch"
      placeholder="姓名/手机号"
      :custom-key="'keywords'"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: 10 })">
      <template #buttonGroup>
        <div>
          <!-- 只有江苏降到安全科技有限公司才有这个按钮 -->
          <span class="mr-[5px]" v-if="activeSectionObject?.type == 'ADMIN'">
            <el-button :disabled="selectedUsers.length === 0" type="primary" plain @click="openProjectAllocation"> 项目分配 </el-button>
          </span>

          <WithPermission :menu-code="'system:BackendUserManagement:addIdentity'">
            <el-button type="primary" plain @click="handleEdit('add')"> 新增身份 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:postORdepartment'">
            <el-button type="primary" plain @click="openGroups"> 部门/岗位 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:authManagement'">
            <el-button type="primary" plain @click="openPermissionsGroups">权限管理 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:desIdentity'">
            <el-button type="primary" plain @click="cancellation" :disabled="!isEligibleForCancellation"> 注销身份 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:allocAuth'">
            <el-button type="primary" plain @click="assignPermissions" :disabled="!isAssignPermissions"> 分配权限 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:resetPass'">
            <el-button type="primary" plain @click="passwordResets" :disabled="isButtonDisabled"> 密码重置 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:stopIdentity'">
            <el-button type="primary" plain @click="disableIdentity" :disabled="!isCurrentActive"> 身份停用 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:BackendUserManagement:openIdentity'">
            <el-button type="primary" plain @click="handleEnableIdentity" :disabled="!isSingleSelectedAndDisabled"> 身份启用 </el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>

    <el-table class="w-full" style="flex: 1" :data="userManageTable" @selection-change="handleSelectionChange" ref="tableRef" v-loading="loading">
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column label="标段号" align="center" key="code" prop="code" v-if="props?.pageType === '项目管理'">
        <template #default="scope">
          <span>{{ scope.row.code ? scope.row.code : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" key="name" prop="name">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="center" key="phoneNumber" prop="phoneNumber">
        <template #default="scope">
          <span>{{ scope.row.phoneNumber ? scope.row.phoneNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="部门" align="center" key="departmentName" prop="departmentName">
        <template #default="scope">
          <span>{{ scope.row.departmentName ? scope.row.departmentName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="岗位" align="center" key="postName" prop="postName">
        <template #default="scope">
          <span>{{ scope.row.postName ? scope.row.postName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="分配权限" align="center" key="roleName" prop="roleName">
        <template #default="scope">
          <span>{{ scope.row.roleName ? scope.row.roleName : '-' }}</span>
        </template>
      </el-table-column>
      <!-- projectCount -->
      <el-table-column label="分配项目" align="center" key="projectCount" prop="projectCount" v-if="activeSectionObject?.type == 'ADMIN'">
        <template #default="scope">
          <span class="!text-[#3F97F8] cursor-pointer" @click="handleProjectAllocation(scope.row.id, scope.row.projectCount)">{{
            scope.row.projectCount ? scope.row.projectCount : '-'
          }}</span>
        </template>
      </el-table-column>
      <el-table-column label="身份状态" align="center" key="status" prop="status">
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="center" prop="createTime" min-width="120" how-overflow-tooltip sortable></el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link v-permission="'system:BackendUserManagement:Identity'" type="primary" @click="handleEdit('edit', scope.row.id)"
            >编辑
          </el-button>
          <el-button link v-permission="'system:BackendUserManagement:detail'" type="primary" @click="handleDetails(scope.row.id)">详情 </el-button>
          <el-button
            link
            v-permission="'system:BackendUserManagement:del'"
            type="danger"
            @click="handleDelete(scope.row.id)"
            :disabled="scope.row.status !== 'CANCELLED'"
            >删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :page-sizes="defaultPageSizes"
      :total="initState.total"
      @change="getList" />

    <!-- 新增/编辑 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjEdit.dialogTitle"
      @close="dialogCloseEdit"
      v-model="dialogObjEdit.dialogVisible"
      width="35%"
      style="height: 50vh">
      <div v-loading="dialogLoading">
        <el-form ref="userManageFormRef" :model="userManageForm" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="手机号" prop="phoneNumber" :rules="rulesForm.phoneNumber">
                <el-input v-model="userManageForm.phoneNumber" placeholder="请输入" :disabled="disabledInput" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="部门">
                <el-select v-model="userManageForm.departmentId" placeholder="请选择" :loading="isDepartmentLoading" @change="selectDepartment">
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="岗位">
                <el-select v-model="userManageForm.postId" placeholder="请选择" :loading="isDepartmentLoading">
                  <el-option v-for="item in postOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分配权限" prop="roleId" :rules="rulesForm.roleId">
                <el-select v-model="userManageForm.roleId" placeholder="请选择">
                  <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div v-if="!dialogLoading">
          <el-button @click="resetForm(userManageFormRef, 'cancel')">取消</el-button>
          <el-button type="primary" @click="submitForm(userManageFormRef)"> 确定 </el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDetail"
      v-model="dialogObjDetail.dialogVisible"
      width="35%"
      style="height: 50vh">
      <div class="details-box" v-loading="dialogLoading">
        <el-row class="pb-6">
          <el-col :span="12">姓名：{{ userManageForm.name ? userManageForm.name : '-' }}</el-col>
          <el-col :span="12">手机号：{{ userManageForm.phoneNumber ? userManageForm.phoneNumber : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">部门：{{ userManageForm.departmentName ? userManageForm.departmentName : '-' }}</el-col>
          <el-col :span="12">岗位：{{ userManageForm.postName ? userManageForm.postName : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">分配权限：{{ userManageForm.roleName ? userManageForm.roleName : '-' }}</el-col>
          <el-col :span="12">创建时间：{{ userManageForm.createTime ? userManageForm.createTime : '-' }}</el-col>
        </el-row>
      </div>
    </DefaultDialog>
    <permissionManagement ref="permissionManagementRef" :activeSectionObject="props.activeSectionObject" />
    <!-- 分配权限 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" title="分配权限" v-model="allocationDialogVisible" width="45%">
      <div v-loading="dialogLoading">
        <el-form ref="allocationRef" :model="allocationForm" label-position="top">
          <el-form-item label="选择权限" prop="roleId" :rules="[{ trigger: 'change', required: true, message: '请选择' }]">
            <el-select clearable v-model="allocationForm.roleId" placeholder="请选择">
              <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div>
          <el-button class="mr-5" @click="resetAllocationForm()">取 消</el-button>
          <el-button type="primary" @click="submitAllocationForm()">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 部门/岗位 -->
    <DepartPosition ref="departPositionRef" :supervisionId="supervisionId" />
    <!-- 项目分配 -->
    <ProjectAllocationDialog ref="projectAllocationDialogRef" @success="getList" />
    <!-- 项目详情  -->
    <DefaultDialog destroy-on-close :lock-scroll="false" title="项目详情" v-model="dialogDetailsVisible" width="35%" @close="dialogClosed">
      <div class="h-[300px]" style="overflow-y: auto" v-loading="defaultLoading">
        <!-- projectDetailsList -->
        <div v-for="(item, index) in projectDetailsList" :key="index" class="pt-2 flex items-center">
          <div class="h-12 bg-[#F3F5FA] flex justify-between items-center rounded-2 w-[100%]">
            <p class="pl-4">{{ item.projectName ?? '-' }}</p>
            <el-icon class="m-20px" @click="releasePlay(item)">
              <Delete color="#F56C6C" />
            </el-icon>
          </div>
          <!-- <div class="pl-2 cursor-pointer" @click="releasePlay(item)">
            <el-icon class="w-5 h-5">
              <Delete color="#F56C6C" size="18" />
            </el-icon>
          </div> -->
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>

<script setup name="User" lang="ts"></script>

<style lang="scss" scoped>
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}
.wait,
.el-tag.el-tag--success.is-hit {
  border-color: #ff8726 !important;
}
:deep(.hide-scrollbar) {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.danger,
.el-tag.el-tag--success.is-hit {
  border-color: #ff3c3c !important;
  color: #ff3c3c;
}
.btn {
  :deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
  }
}
.details-box {
  margin: 15px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
  min-height: 20vh;
}
</style>
