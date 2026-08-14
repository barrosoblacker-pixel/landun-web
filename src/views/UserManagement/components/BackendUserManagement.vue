<script setup lang="ts">
import type { UserManage, GetIdentityListParams, SearchParams } from '@/data/userManage/userManage';
import { ref, onMounted, reactive, computed, watch } from 'vue';
import { objectToTagsEnum, isTopAdmin } from '@/utils/utils';
import { defaultPageSizes } from '@/constants/app';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import BasePagination from '@/components/base/BasePagination.vue';
const userManageTable = ref<UserManage[]>();
import { IdentityTypeEnum } from '@/enums/global';
import Import from '@/components/biz/ImportDialog.vue';
import type { FormInstance, ElForm } from 'element-plus';
import {
  getIdentityList,
  getIdentityInfo,
  deleteIdentity,
  disabledIdentity,
  enableIdentity,
  editUserInfer,
  addIdentity,
  identityLogout,
  passwordReset,
  editIdentity,
  getPersonInventorylImport,
} from '@/data/userManage/UserManagementInterface';
import DictTag from '@/components/base/DictTag.vue';
import { IdentityStatusOpt } from '@/data/IdentityApplication/IdentityApplication';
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
// import { getTitleType } from '@/utils/titleTypeShow';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { loading, wrapLoading } = useLoading();
const permissionManagementRef = ref();
const props = defineProps({
  activeSupervisionId: {
    type: String,
  },
  activeSectionObject: {
    type: Object,
  },
  activeSectionProjectId: {
    type: String,
  },
  isShowBtn: {
    type: Boolean,
    required: false,
  },
  pageType: {
    type: String,
  },
  activeProjectId: {
    //项目id
    type: String,
  },
  data: {
    //项目详情信息
    type: Object,
  },
});
const StatusTypeOptions: Record<string, toTagsType> = {
  ACTIVE: { type: 'success', label: '正常', class: 'customClass' },
  DISABLED: { type: 'warning', label: '停用', class: 'customClass' },
  CANCELLED: { type: 'danger', label: '注销', class: 'customClass' },
};
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const currentSearchParams = ref<SearchParams>({
  sort: '',
  statusList: [], // 初始化一个空数组，符合 string[] 类型
  // 其他属性默认值...
});
// const currentSearchParams = ref({ sort: 'DESC', statusList: [] });
const isShowBtn = computed(() => {
  return props.isShowBtn;
});
const formConfig = reactive<{ label: string; key: string; type: SearchFormType; props?: Record<string, unknown>; options?: OptionsTypes[] }[]>([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '手机号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '部门', key: 'departmentName', type: 'input', props: { placeholder: '请输入' } },
  { label: '身份状态', key: 'statusList', type: 'checkbox', options: IdentityStatusOpt.options },
]);
const departPositionRef = ref();
const dialogObjEdit = reactive({
  dialogVisible: false,
  dialogTitle: '编辑',
});

const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});

// const rules = reactive<FormRules<UserManage>>({
//   departmentId: [{ required: true, message: '请选择', trigger: 'blur' }],
//   postId: [{ required: true, message: '请选择', trigger: 'blur' }],
// });

const initState = {
  supervisionId: '', //监管单位 ID
  projectId: '',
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

const userManageForm = ref<UserManage>({ ...initState });
const dialogLoading = ref(false);
// const roleOpts = ref<{ id: string; label: string }[]>([]);

// const identityInfo = reactive({
//   projectId: '', //项目id
//   orgId: '', //机构/标段id
//   identityType: '', // 身份类型
//   supervisionId: '', //监管单位id
// });

const departmentQueryOrgId = ref<string | undefined>('');
const departmentOptionParams = computed(() => ({
  orgId: departmentQueryOrgId.value,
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
// const users = ref<UserManage[]>([]);

// 编辑
const handleEdit = async (val: string, row?: UserManage) => {
  dialogObjEdit.dialogVisible = true;
  dialogLoading.value = true;
  dialogObjEdit.dialogTitle = val === 'add' ? '新增身份' : '编辑';
  if (val === 'add') {
    resetForm(userManageFormRef.value);
  } else if (row?.id) {
    const data = await getIdentityInfo(row?.id);
    Object.assign(userManageForm.value, data);
  }
  await screenData(row, val);
  await fetchRoleList(row);
  dialogLoading.value = false;
};

// 部门岗位筛选
const screenData = async (row?: UserManage, type?: string) => {
  // 新增取当前左侧选中的单位/标段，编辑取当前行的所属组织。
  departmentQueryOrgId.value = row?.id ? row?.orgId : props.activeSupervisionId;
  await refreshDepartmentOptions(true);
  syncPostOptions(type === 'add' ? '' : row?.departmentId);
};

function isNumeric(str: string) {
  return /^\d+$/.test(str);
}

const handleSearch = (params?: Record<string, FormValueType>) => {
  const obj = { name: '', phoneNumber: '' };
  if (params?.keywords) {
    if (isNumeric(params.keywords)) {
      obj.phoneNumber = params.keywords;
    } else {
      obj.name = params.keywords;
    }
  }

  // 赋值时，补上 statusList（如果接口要求必传，这里必须有值）
  currentSearchParams.value = {
    ...obj,
    ...params,
    sort: currentSearchParams.value.sort,
    statusList: params?.statusList ? params?.statusList : [], // 假设默认传这些，或者从其他地方取
  };
  getList();
};

const selectDepartment = (val: string) => {
  userManageForm.value.departmentId = val;
  userManageForm.value.postId = '';
  syncPostOptions(val);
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

const submitForm = async (formEl: FormInstance | undefined, actionType?: 'continue') => {
  if (!formEl) return;
  try {
    await formEl.validate();
    const formData: UserManage = { ...userManageForm.value };
    const { id } = formData;
    dialogLoading.value = true;
    const action = id ? editUserInfer : addIdentity;
    const sectionType = props.activeSectionObject?.type;
    if (sectionType) {
      // 参见三方标段
      if (['CONSTRUCTION_SECTION', 'CONSTRUCTION_COMPANY_SECTION', 'SUPERVISOR_SECTION'].includes(sectionType)) {
        formData.orgId = props.activeSupervisionId;
        formData.supervisionId = '';
      }
      if (sectionType === 'CONSTRUCTION_SECTION') {
        formData.type = IdentityTypeEnum.CONSTRUCTION;
      } else if (sectionType === 'CONSTRUCTION_COMPANY_SECTION') {
        formData.type = IdentityTypeEnum.CONSTRUCTION_COMPANY;
      } else if (sectionType === 'SUPERVISOR_SECTION') {
        formData.type = IdentityTypeEnum.SUPERVISOR_UNIT;
      }
    }
    if (props?.data) {
      formData.projectName = props?.data?.name;
      formData.projectId = props?.data?.id;
    }
    action(formData)
      .then(() => {
        ElMessage.success(id ? '编辑成功' : '新增成功');
        // 判断是不是点击的继续添加按钮
        if (actionType !== 'continue') {
          dialogObjEdit.dialogVisible = false;
        } else {
          resetForm(userManageFormRef.value);
        }
        if (props.pageType === 'project') {
          getList(formData.projectId);
        } else {
          getList(formData.orgId);
        }
      })
      .catch(() => {
        ElMessage.error(id ? '编辑失败' : '新增失败');
        dialogObjEdit.dialogVisible = false;
      });
  } catch (error) {
    console.error('表单提交失败:', error);
  } finally {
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

const dialogCloseEdit = () => {
  dialogObjEdit.dialogVisible = false;
  resetForm(userManageFormRef.value);
};

// const matchedIdentityName = computed(() => {
//   const type = userManageForm.value.type ?? '';
//   return IdentityType[type as keyof typeof IdentityType];
// });

const disabledInput = computed(() => {
  return dialogObjEdit.dialogTitle === '编辑' ? true : false;
});

watch([() => props.activeSupervisionId, () => props.activeProjectId], ([newSupervisionId, newProjectId]) => {
  if (newSupervisionId && newSupervisionId.length) {
    userManageForm.value.supervisionId = newSupervisionId;
    getList();
  }
  if (newProjectId) {
    userManageForm.value.projectId = newProjectId;
  }
});
// projectId 就是activeSectionProjectId
// orgId 就是props.activeSectionObject.id
// eslint-disable-next-line vue/no-dupe-keys
const activeSectionObject = ref({
  id: '',
  type: '',
  projectId: '',
});
watch([() => props.activeSectionObject], ([newId]) => {
  if (newId) {
    activeSectionObject.value.id = newId.id;
    activeSectionObject.value.type = newId.type;
    if (isShowBtn.value) {
      fetchRoleList();
    }
    return;
    // type GetRoleListParams = {
    //   projectId?: string;
    //   supervisionId?: string;
    //   orgId?: string;
    //   identityType?: string;
    //   isDefault?: string;
    // };
    // // 调用权限接口
    // let params: GetRoleListParams = {
    //   identityType: activeSectionObject.value?.type,
    //   isDefault: '0',
    //   projectId: props.activeSectionProjectId,
    //   supervisionId: userIdentity.value?.supervisionId,
    //   orgId: activeSectionObject.value?.id,
    // };
    // // 监管类型  行业监管  企业监管 项目监管
    // if (
    //   userIdentity.value?.type == 'INDUSTRY_SUPERVISION' ||
    //   userIdentity.value?.type == 'ENTERPRISE_SUPERVISION' ||
    //   userIdentity.value?.type == 'PROJECT_SUPERVISION'
    // ) {
    //   delete params.orgId;
    // } else {
    //   delete params.supervisionId;
    // }
    // if (isShowBtn.value) {
    //   getRoleList(params).then((res) => {
    //     debugger;
    //     allocationOpts.value = res.data;
    //   });
    // }
  }
});
// 权限的方法
const fetchRoleList = async (row?: UserManage) => {
  // if (!activeSectionObject.value) return;
  if (Object.values(activeSectionObject.value).length !== 0) {
    localStorage.setItem('activeSectionObject', JSON.stringify(activeSectionObject.value));
  }
  type GetRoleListParams = {
    projectId?: string;
    supervisionId?: string;
    orgId?: string;
    identityType?: string;
    isDefault?: string;
  };
  let params: GetRoleListParams = {
    isDefault: '0',
  };
  if (row?.id) {
    params = {
      identityType: row?.type,
      isDefault: '0',
      projectId: row?.projectId,
      supervisionId: userIdentity.value?.supervisionId,
      orgId: row?.orgId,
    };
  } else {
    let sourceData;
    if (Object.values(activeSectionObject.value).length === 0) {
      // 从localStorage获取
      const storedData = localStorage.getItem('activeSectionObject');
      sourceData = storedData ? JSON.parse(storedData) : {};
    } else {
      // 从activeSectionObject.value获取
      sourceData = activeSectionObject.value;
      localStorage.setItem('activeSectionObject', JSON.stringify(sourceData));
    }

    params = {
      identityType: sourceData?.type,
      projectId: sourceData?.projectId,
      orgId: sourceData?.id,
      isDefault: '0',
      supervisionId: userIdentity.value?.supervisionId,
    };
  }

  // 根据用户身份类型调整参数
  if (
    userIdentity.value?.type === 'INDUSTRY_SUPERVISION' ||
    userIdentity.value?.type === 'ENTERPRISE_SUPERVISION' ||
    userIdentity.value?.type === 'PROJECT_SUPERVISION'
  ) {
    delete params.orgId;
  } else {
    delete params.supervisionId;
  }

  // 调用接口并更新权限选项
  try {
    const res = await getRoleList(params);
    allocationOpts.value = res.data || [];
  } catch (error) {
    console.error('获取角色列表失败:', error);
    allocationOpts.value = [];
  }
};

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
  dialogLoading.value = true;
  await allocationRef.value.validate((valid: boolean) => {
    if (valid) {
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
  await fetchRoleList();
  allocationDialogVisible.value = true;
};
const assignPermissions = () => {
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

// 获取权限角色
// const getRoleLists = async () => {
//   const { type, supervisionId } = userManageForm.value;
//   identityInfo.identityType = type!;
//   identityInfo.supervisionId = supervisionId!;
//   const data = await queryRoleList({ ...identityInfo });
//   if (data && Array.isArray(data)) {
//     roleOpts.value = data.map((item) => ({
//       id: item.id,
//       label: item.name,
//     })) as { id: string; label: string }[];
//   }
// };

const rulesForm = computed(() => ({
  postId: [{ required: true, message: '请选择', trigger: 'blur' }],
  departmentId: [{ required: true, message: '请选择', trigger: 'blur' }],
  orgId: [{ required: true, message: '请选择', trigger: 'change blur' }],
  roleId: [{ required: true, message: '请选择', trigger: 'change blur' }],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    // 判断性别sex有无选择
    {
      validator: (_rule: unknown, _value: unknown, callback: (arg: Error | undefined) => void) => {
        if (!userManageForm.value.sex) {
          callback(new Error('请选择性别'));
        } else {
          callback(undefined);
        }
      },
      trigger: 'change blur',
    },
  ],
  idNumber: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    {
      required: true,
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[Xx0-9]?$/,
      message: '请输入正确的身份证号',
      trigger: 'blur',
    },
  ],
  phoneNumber: [
    {
      required: true,
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur',
    },
  ],
}));

// 处理表格选择变化
const handleSelectionChange = (val: UserManage[]) => {
  selectedUsers.value = val;
};

const getList = (id?: string) => {
  wrapLoading(async () => {
    if (id) {
      userManageForm.value.supervisionId = id;
    }
    const { supervisionId } = userManageForm.value;

    // 初始化 params 时，明确类型
    const params: GetIdentityListParams = {
      ...paginationParams.value,
      ...currentSearchParams.value,
      excludeIdentityTypes: ['WORKER'],
      statusList: currentSearchParams.value.statusList ? currentSearchParams.value.statusList : ['ACTIVE', 'DISABLED', 'CANCELLED'],
    };

    if (props.pageType === 'project') {
      params.projectId = props.activeSupervisionId; // 直接点语法，更清晰
    } else if (props.pageType === 'section') {
      params.orgId = props.activeSupervisionId;
    } else {
      params.supervisionId = supervisionId;
    }

    const { rows, total } = await getIdentityList(params);
    userManageTable.value = rows;
    initState.total = total;
  });
};

const openGroups = () => {
  if (departPositionRef.value) {
    if (activeSectionObject.value.type) {
      // 监管和匠道身份
      if (['INDUSTRY_SUPERVISION', 'ADMIN', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(props.activeSectionObject?.type)) {
        departPositionRef.value.showDrawer({ supervisionId: props.activeSupervisionId });
      } else {
        departPositionRef.value.showDrawer({ orgId: props.activeSupervisionId });
      }
    }
  }
};
// 人员导入
const templateObj = ref({
  title: '批量登记模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerEL2+FnkULn2M3R2EGt1ZOpwW3dOkObR6ur02ksnBDQ2U/mzq4KDDEE1vkFDn+A834hCTfWD8xJzTEKgs20xUf+xPuc3hnW0G9/ATk0ZbmxGQpnazA5x5bfxpJJ9tLh40RQIK9pUd60qhVbimiAablAA==',
});
const importDialogRef = ref();
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImpot = (formData: FormData) => {
  if (props.activeSupervisionId) {
    formData.set('orgId', props.activeSupervisionId);
  }
  getPersonInventorylImport(formData).then((res) => {
    // if (res?.data?.length > 0) {
    //   res.data.forEach((item) => {
    //     ElMessage.error(item);
    //   });
    // } else {
    //   ElMessage.success(res.msg);
    // }

    const data = res?.data || [];
    if (Array.isArray(data) && data.length > 0) {
      data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res?.msg ?? '');
    }
    getList();
  });
};
onMounted(() => {
  if (props.activeSupervisionId) {
    userManageForm.value.supervisionId = props.activeSupervisionId;
    getList();
  }
});
</script>
<template>
  <div class="flex flex-col h-full w-full overflow-hidden">
    <SearchForm
      :custom-key="'keywords'"
      class="pt-4"
      :form-config="formConfig"
      placeholder="姓名/手机号"
      @search="handleSearch"
      :iconDirection="!isShowBtn"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: 10 })">
      <template #buttonGroup>
        <div class="pb-4" v-if="isShowBtn">
          <WithPermission :menu-code="'system:projectManagement:addIdentity'">
            <el-button type="primary" plain @click="handleEdit('add')"> 新增人员 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:addIdentity'">
            <el-button type="primary" plain @click="importDialogVisibleFunc"> 批量登记 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:postORdepart'">
            <el-button type="primary" plain @click="openGroups"> 部门/岗位 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:authManagement'">
            <el-button type="primary" plain @click="openPermissionsGroups">权限管理 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:desIdentity'">
            <el-button type="primary" plain @click="cancellation" :disabled="!isEligibleForCancellation"> 注销身份 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:allocAuth'">
            <el-button type="primary" plain @click="assignPermissions" :disabled="!isAssignPermissions"> 分配权限 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:resetPass'">
            <el-button type="primary" plain @click="passwordResets" :disabled="isButtonDisabled"> 密码重置 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:stopIdentity'">
            <el-button type="primary" plain @click="disableIdentity" :disabled="!isCurrentActive"> 身份停用 </el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:projectManagement:openIdentity'">
            <el-button type="primary" plain @click="handleEnableIdentity" :disabled="!isSingleSelectedAndDisabled"> 身份启用 </el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>

    <el-table
      class="flex-1 h-full w-full"
      :style="{ padding: isShowBtn ? '' : '16px 0' }"
      :data="userManageTable"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      @sort-change="sortChange"
      v-loading="loading">
      <el-table-column type="selection" width="50" align="center" fixed />
      <el-table-column
        fixed
        label="标段号"
        align="center"
        key="orgCode"
        prop="orgCode"
        v-if="props.pageType === 'project'"
        min-width="170"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="姓名" align="center" key="name" prop="name" min-width="150" show-overflow-tooltip fixed>
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="手机号" align="center" key="phoneNumber" prop="phoneNumber" min-width="170" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.phoneNumber ? scope.row.phoneNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="部门" align="center" key="departmentName" prop="departmentName" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.departmentName ? scope.row.departmentName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="岗位" align="center" key="postName" prop="postName" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.postName ? scope.row.postName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="分配权限" align="center" key="roleName" prop="roleName" min-width="170" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.roleName ? scope.row.roleName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="身份状态" align="center" key="status" prop="status" min-width="170" show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="center" prop="createTime" min-width="170" show-overflow-tooltip sortable></el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link v-permission="'system:projectManagement:edit'" type="primary" @click="handleEdit('edit', scope.row)">编辑 </el-button>
          <el-button link v-permission="'system:projectManagement:Identity'" type="primary" @click="handleDetails(scope.row.id)">详情 </el-button>
          <el-button link v-permission="'system:projectManagement:del'" type="danger" @click="handleDelete(scope.row.id)">删除 </el-button>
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
        <div v-if="!disabledInput" class="p-2 mb-4 bg-[#DFEFFE] rounded-md flex justify-center">
          <div class="text-[#2289F7]">新增人员默认初始密码为 jsjd8888</div>
        </div>
        <el-form ref="userManageFormRef" :model="userManageForm" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12" v-if="!disabledInput">
              <el-form-item label="姓名" prop="name" :rules="rulesForm.name">
                <el-input style="width: 65%" v-model="userManageForm.name" placeholder="请输入" :disabled="disabledInput" />
                <el-select v-model="userManageForm.sex" placeholder="请选择" style="width: 32%; margin-left: 3%">
                  <el-option label="男" value="MAN" />
                  <el-option label="女" value="FEMALE" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号" prop="phoneNumber" :rules="rulesForm.phoneNumber">
                <el-input v-model="userManageForm.phoneNumber" placeholder="请输入" :disabled="disabledInput" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="!disabledInput">
              <el-form-item label="身份证号" prop="idNumber" :rules="rulesForm.idNumber">
                <el-input v-model="userManageForm.idNumber" placeholder="请输入" :disabled="disabledInput" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="部门" prop="departmentId" :rules="rulesForm.departmentId">
                <el-select v-model="userManageForm.departmentId" placeholder="请选择" :loading="isDepartmentLoading" @change="selectDepartment">
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="岗位" prop="postId" :rules="rulesForm.postId">
                <el-select v-model="userManageForm.postId" placeholder="请选择" :loading="isDepartmentLoading">
                  <el-option v-for="item in postOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分配权限" prop="roleId" :rules="rulesForm.roleId">
                <el-select v-model="userManageForm.roleId" placeholder="请选择" filterable>
                  <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <el-button @click="resetForm(userManageFormRef, 'cancel')">取消</el-button>
        <el-button type="primary" @click="submitForm(userManageFormRef)"> 保存 </el-button>
        <el-button type="primary" v-if="!disabledInput" @click="submitForm(userManageFormRef, 'continue')"> 保存并继续 </el-button>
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
    <permissionManagement :projectId="activeSectionProjectId" :activeSectionObject="props.activeSectionObject" ref="permissionManagementRef" />
    <!-- 分配权限 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" title="分配权限" v-model="allocationDialogVisible" width="35%">
      <div v-loading="dialogLoading">
        <el-form ref="allocationRef" :model="allocationForm" label-position="top">
          <el-form-item label="选择权限" prop="roleId" :rules="[{ trigger: 'change', required: true, message: '请选择' }]">
            <el-select clearable v-model="allocationForm.roleId" placeholder="请选择">
              <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div>
          <el-button @click="resetAllocationForm()">取 消</el-button>
          <el-button type="primary" @click="submitAllocationForm()">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 部门/岗位 -->
    <DepartPosition ref="departPositionRef" :orgId="userIdentity?.orgId" />
    <!-- 人员导入弹窗 -->
    <Import ref="importDialogRef" title="批量导入" :templateObj="templateObj" @submit="submitImpot" :fileType="['xls', 'xlsx']">
      <template #tips>
        <div class="color-[#666666] w-full pl-4 pb-4">
          注：批量登记进场后需要分配权限才可正常使用，部门/岗位需要同系统内保持一致，初始密码均为 jsjd8888
        </div>
      </template>
    </Import>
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
:deep(.el-dialog__footer) {
  .dialog-footer {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translate(-50%, -50%);
  }
}
</style>
