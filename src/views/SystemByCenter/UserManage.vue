<script setup lang="ts">
// 系统中心--用户管理
import type { UserManage } from '@/data/userManage/userManage';
import { ref, onMounted, reactive, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { defaultPageSizes } from '@/constants/app';
import DictTag from '@/components/base/DictTag.vue';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { objectToTagsEnum, isTopAdmin } from '@/utils/utils';
import { getTitleType } from '@/utils/titleTypeShow';
import { IdentityStatusOpt, professionalOptions } from '@/data/IdentityApplication/IdentityApplication';
import { IdentityTypeOptions } from '@/enums/global';
import { ArrowDown } from '@element-plus/icons-vue';
const userManageTable = ref<UserManage[]>();
import type { ElForm, FormInstance } from 'element-plus';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const { orgList, sectionId, projectId } = storeToRefs(useSectionStore());
import DepartPosition from '@/components/biz/DepartmentPosition/DepartPosition.vue';
import {
  getIdentityList,
  getIdentityInfo,
  deleteIdentity,
  disabledIdentity,
  enableIdentity,
  editUserInfer,
  editIdentity,
  identityLogout,
  addIdentity,
  getPersonInventorylImport,
} from '@/data/userManage/UserManagementInterface';
import Import from '@/components/biz/ImportDialog.vue';
import { getRoleList, type RoleListVO } from '@/data/Authorization/authorizationPage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import { useTableColStore } from '@/store/tableColStore';
import permissionManagement from './components/permissionManagement.vue';
const { loading, wrapLoading } = useLoading();
const tableColStore = useTableColStore();
const TABLE_CONFIG_CODE = 'BEFOREUSERMANAGEMENT_TABLE';
const tableConfigReady = ref(false);
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const permissionManagementRef = ref();
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
const route = useRoute();
const StatusTypeOptions: Record<string, toTagsType> = {
  ACTIVE: { type: 'success', label: '正常', class: 'customClass' },
  DISABLED: { type: 'warning', label: '停用', class: 'customClass' },
  CANCELLED: { type: 'danger', label: '注销', class: 'customClass' },
};
const dialogObjEdit = reactive({
  dialogVisible: false,
  dialogTitle: '编辑',
});
const dialogObjDetail = reactive({
  dialogVisible: false,
  dialogTitle: '详情',
});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const formConfig: SearchFormConfig[] = reactive([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '手机号', key: 'phoneNumber', type: 'input', props: { placeholder: '请输入' } },
  { label: '部门', key: 'departmentId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => departmentOpt.value) },
  { label: '身份状态', key: 'statusList', type: 'checkbox', options: IdentityStatusOpt.options },
]);
const initState = {
  phoneNumber: '', // 手机
  departmentName: '', // 部门
  postName: '', // 岗位
  name: '',
  orgId: '',
  createTime: '',
  type: '',
  total: 0,
  roleId: '',
};
const currentSearchParams = ref({ sort: 'DESC' });

const userManageForm = ref<UserManage>({ ...initState });
const dialogLoading = ref(false);
const departmentQueryOrgId = ref<string | number>('');
const {
  departmentOptions: sharedDepartmentOptions,
  postOptions: sharedPostOptions,
  loading: isDepartmentLoading,
  refresh: refreshDepartmentOptions,
  selectDepartment: syncDepartmentPostOptions,
} = useDepartmentPostOptions(
  computed(() => ({ isShowAll: false, orgId: departmentQueryOrgId.value })),
  { immediate: false, watch: false }
);
const departmentOpt = ref<{ value: string; label: string }[]>([]);
const departmentOpts = ref<{ id: string; label: string }[]>([]);
const postOpts = ref<{ id: string; label: string }[]>([]);
const syncDepartmentOptionState = () => {
  departmentOpts.value = sharedDepartmentOptions.value.map((item) => ({ id: item.id, label: item.label }));
  departmentOpt.value = sharedDepartmentOptions.value.map((item) => ({ value: item.value, label: item.label }));
};
const syncPostOptionState = (departmentId?: string | number) => {
  syncDepartmentPostOptions(departmentId);
  postOpts.value = sharedPostOptions.value.map((item) => ({ id: item.id, label: item.label }));
};

const departPositionRef = ref();

const userManageFormRef = ref<FormInstance>();

// const orgOptions = ref<{ id: string; label: string }[]>([]);

const selectedUsers = ref<UserManage[]>([]);

function sortChange(data: { order: string }) {
  if (!data.order) {
    return;
  }
  const sortOrder = data.order as keyof typeof SORT_MAP;
  currentSearchParams.value.sort = SORT_MAP[sortOrder];
  getList();
}

// 编辑
const handleEdit = async (id: string | number, type: string, row?: UserManage) => {
  dialogLoading.value = true;
  dialogObjEdit.dialogVisible = true;
  const data = await getIdentityInfo(id);
  if (data) {
    Object.assign(userManageForm.value, data);
    // await getUnitOrProjectOpts(type as string);
    await getRoleListFunc(row);
  }
  if (type !== 'INDUSTRY_SUPERVISION') {
    await screenData(row);
  }

  dialogLoading.value = false;
};

//  部门、岗位筛选
const screenData = async (row?: UserManage) => {
  let orgIdTemp;
  if (row?.orgId) {
    orgIdTemp = row.orgId;
  } else {
    orgIdTemp = userManageForm.value.supervisionId || (userIdentity.value ? userIdentity.value.orgId : '');
  }
  departmentQueryOrgId.value = orgIdTemp || '';
  await refreshDepartmentOptions(true);
  syncDepartmentOptionState();
  if (row?.departmentId) {
    syncPostOptionState(row.departmentId);
  }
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

const resetForm = (formEl: FormInstance | undefined) => {
  dialogObjEdit.dialogVisible = false;
  userManageForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  await formEl.validate(async (valid) => {
    if (valid) {
      dialogLoading.value = true;
      editUserInfer({ ...userManageForm.value })
        .then(() => {
          ElMessage.success('编辑成功');
          dialogObjEdit.dialogVisible = false;
          dialogLoading.value = false;
          getList();
        })
        .catch(() => {
          dialogObjEdit.dialogVisible = false;
          dialogLoading.value = false;
        });
    }
  });
};

const dialogCloseEdit = () => {
  userManageForm.value = { ...initState };
  dialogObjEdit.dialogVisible = false;
  userManageFormRef.value?.resetFields();
};

const matchedIdentityName = computed(() => {
  const type = userManageForm.value.type;
  if (!type) {
    return '-';
  }
  if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type)) {
    return '项目管理';
  }
  return IdentityTypeOptions?.mapper[type] || '-';
});

const isProjectManager = computed(() => {
  const type = userManageForm.value.type;
  if (type) {
    return ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type);
  } else {
    return true;
  }
});

const rulesForm = computed(() => ({
  major: [{ required: userManageForm.value.type === 'INDUSTRY_EXPERT', message: '请输入', trigger: 'blur' }],
  profession: [{ required: userManageForm.value.type === 'INDUSTRY_EXPERT', message: '请选择', trigger: 'blur' }],
  postId: [{ required: userManageForm.value.type === 'ADMIN' || isProjectManager.value, message: '请选择', trigger: 'blur' }],
  departmentId: [{ required: isProjectManager.value || userManageForm.value.type === 'ADMIN', message: '请选择', trigger: 'blur' }],
  orgId: [{ required: userManageForm.value.type !== 'INDUSTRY_EXPERT', message: '请选择', trigger: 'change blur' }],
  roleId: [{ required: true, message: '请选择', trigger: 'change' }],
}));

const isEligibleForCancellation = computed(() => {
  if (selectedUsers.value.length < 1) return false;
  const hasCancelledStatus = selectedUsers.value.some((user) => user.status === 'CANCELLED');
  return !hasCancelledStatus;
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
// 处理表格选择变化
const handleSelectionChange = (val: UserManage[]) => {
  selectedUsers.value = val;
};

const openGroups = () => {
  if (departPositionRef.value) {
    if (userIdentity?.value && userIdentity?.value?.type) {
      // 监管和匠道身份
      if (['INDUSTRY_SUPERVISION', 'ADMIN', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userIdentity?.value?.type)) {
        departPositionRef.value.showDrawer({ supervisionId: userIdentity?.value?.supervisionId });
      } else {
        departPositionRef.value.showDrawer({ orgId: userIdentity?.value?.orgId });
      }
    }
  }
};
const openPermissionsGroups = () => {
  if (permissionManagementRef.value) {
    permissionManagementRef.value?.openPermissionDrawer();
  }
};
const assignPermissions = () => {
  allocationDialogVisible.value = true;
  getRoleListFunc();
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

const getList = () => {
  wrapLoading(async () => {
    const SUPERVISION_TYPES = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
    const unionSupervisionId =
      userIdentity?.value?.type && SUPERVISION_TYPES.includes(userIdentity.value.type) ? userIdentity.value.supervisionId : undefined;
    const { rows, total } = await getIdentityList({
      ...paginationParams.value,
      projectId: projectId.value || '',
      sectionId: sectionId.value || undefined,
      ...currentSearchParams.value,
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
      excludeIdentityTypes: ['WORKER'],
      unionSupervisionId,
    });
    userManageTable.value = rows;
    initState.total = total;
    // getRoleListFunc();
  });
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
          allocationDialogVisible.value = false;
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

function isNumeric(str: string) {
  return /^\d+$/.test(str);
}

// async function getUnitOrProjectOpts(type: string) {
//   queryList({ type }).then((res) => {
//     if (Array.isArray(res)) {
//       const transformedData = res.map((item) => ({
//         id: item.id,
//         label: item.name,
//       }));
//       if (userManageForm.value.orgId == '100') {
//         orgOptions.value = [
//           {
//             label: '江苏匠道安全科技有限公司',
//             id: '100',
//           },
//         ];
//       } else {
//         orgOptions.value = transformedData;
//       }
//     }
//   });
// }

const selectDepartment = (val: string, initFlag?: boolean) => {
  userManageForm.value.departmentId = val;
  postOpts.value = [];
  if (!initFlag) userManageForm.value.postId = '';
  if (!val) return;
  syncPostOptionState(val);
};

// 调用权限接口
const getRoleListFunc = async (row?: UserManage) => {
  let params = {
    identityType: row?.type ? row?.type : userIdentity.value?.type,
    isDefault: '0',
    projectId: row?.projectId ? row?.projectId : userIdentity.value?.projectId,
    supervisionId: row?.supervisionId ? row?.supervisionId : userIdentity.value?.supervisionId,
    orgId: row?.orgId ? row?.orgId : userIdentity.value?.orgId,
  };
  if (userIdentity.value?.type === 'ADMIN') {
    delete params.orgId;
  }
  getRoleList(params).then((res) => {
    allocationOpts.value = res.data;
  });
};
// 新增人员弹窗
const userPeopleFormrules = computed(() => ({
  postId: [{ required: true, message: '请选择', trigger: 'blur' }],
  departmentId: [{ required: true, message: '请选择', trigger: 'blur' }],
  orgId: [{ required: true, message: '请选择', trigger: 'change blur' }],
  roleId: [{ required: true, message: '请选择', trigger: 'change blur' }],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    // 判断性别sex有无选择
    {
      validator: (_rule: unknown, _value: unknown, callback: (arg: Error | undefined) => void) => {
        if (!userPeopleForm.value.sex) {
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
const userPeopleFormRef = ref<FormInstance>();
const dialogPeopleVisible = ref(false);
const userPeopleForm = ref({
  name: '',
  sex: '',
  idNumber: '',
  phoneNumber: '',
  departmentId: '',
  postId: '',
  orgId: '',
  roleId: '',
  type: '',
  supervisionId: '',
  projectId: '',
});
// 新增人员弹窗关闭
const dialogClosePeople = () => {
  dialogPeopleVisible.value = false;
  peopleResetForm(userPeopleFormRef.value);
};
const peopleResetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.resetFields();
  userPeopleForm.value.sex = '';
};
const addPersonnel = () => {
  getRoleListFunc();
  dialogPeopleVisible.value = true;
};

const selectPersonnelDepartment = (val: string, initFlag?: boolean) => {
  userPeopleForm.value.departmentId = val;
  postOpts.value = [];
  if (!initFlag) userPeopleForm.value.postId = '';
  if (!val) return;
  syncPostOptionState(val);
};
//保存
const submitPeopleForm = (formEl: FormInstance | undefined, continueFlag?: string) => {
  if (!formEl) return;
  formEl.validate((valid) => {
    if (valid) {
      const sectionType = userIdentity.value?.type as string;
      userPeopleForm.value.projectId = userIdentity.value?.projectId as string;
      if (sectionType) {
        // 参见三方标段
        if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(sectionType)) {
          userPeopleForm.value.orgId = userIdentity.value?.orgId as string;
          userPeopleForm.value.supervisionId = '';
        }
        userPeopleForm.value.type = sectionType;
      }

      addIdentity(userPeopleForm.value).then((res) => {
        if (res.code == 200) {
          ElMessage.success('新增成功');
          getList();
          if (continueFlag == 'continue') {
            peopleResetForm(userPeopleFormRef.value);
          } else {
            dialogClosePeople();
          }
        } else {
          ElMessage.error(res.msg || '新增失败');
        }
      });
    } else {
      console.log('校验失败');
    }
  });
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
const submitImpot = (formData: FormData | File) => {
  getPersonInventorylImport(formData as FormData).then((res) => {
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
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
  screenData();
  // getDepartment();

  if (route.query.openDrawer) {
    openGroups();
  }
});

watch(
  () => orgList.value,
  () => {
    getList();
  }
);
</script>
<template>
  <div class="flex flex-col h-full w-full new-settings">
    <SearchForm
      title="用户管理"
      :form-config="formConfig"
      :batch-actions="['分配权限', '注销身份', '身份停用', '身份启用']"
      @search="handleSearch"
      placeholder="姓名/手机号"
      search-input-mode="hover"
      button-group-position="after-search">
      <template #buttonGroup>
        <div class="user-manage-toolbar-actions">
          <el-button plain @click="openGroups" class="batch-btn" v-permission="'system:userManage:department'"> 部门/岗位 </el-button>
          <el-button plain class="batch-btn" @click="openPermissionsGroups" v-permission="'system:userManage:permission'"> 权限管理 </el-button>
          <el-button v-permission="'system:userManage:assignment'" :disabled="!isAssignPermissions" @click="assignPermissions"> 分配权限 </el-button>
          <el-button v-permission="'system:userManage:logout'" :disabled="!isEligibleForCancellation" @click="cancellation"> 注销身份 </el-button>
          <el-button v-permission="'system:userManage:disable'" :disabled="!isCurrentActive" @click="disableIdentity"> 身份停用 </el-button>
          <el-button v-permission="'system:userManage:enable'" :disabled="!isSingleSelectedAndDisabled" @click="handleEnableIdentity">
            身份启用
          </el-button>
          <el-dropdown trigger="click" popper-class="user-manage-toolbar-dropdown">
            <el-button type="primary">
              新增人员<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-permission="'system:userManage:addPeople'" @click="addPersonnel()"> 新增人员 </el-dropdown-item>
                <el-dropdown-item v-permission="'system:userManage:addPeople'" @click="importDialogVisibleFunc"> 批量登记 </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      :data="userManageTable"
      @selection-change="handleSelectionChange"
      ref="tableRef"
      v-loading="loading"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      border>
      <el-table-column type="selection" width="50" align="left" />
      <el-table-column type="index" label="序号" width="55" align="left" fixed />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        column-key="projectName"
        :width="colWidths.projectName"
        v-if="getTitleType('projectName')"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        column-key="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="姓名"
        align="left"
        key="name"
        prop="name"
        column-key="name"
        :width="colWidths.name"
        :show-overflow-tooltip="true"
        min-width="100">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="手机号"
        align="left"
        key="phoneNumber"
        prop="phoneNumber"
        column-key="phoneNumber"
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
        column-key="departmentName"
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
        column-key="postName"
        :width="colWidths.postName"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.postName ? scope.row.postName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="分配权限"
        align="left"
        key="roleName"
        prop="roleName"
        column-key="roleName"
        :width="colWidths.roleName"
        :show-overflow-tooltip="true"
        min-width="120">
        <template #default="scope">
          <span>{{ scope.row.roleName ? scope.row.roleName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="身份状态"
        align="left"
        key="status"
        prop="status"
        column-key="status"
        :width="colWidths.status"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          <DictTag v-if="row.status" round :options="objectToTagsEnum(StatusTypeOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="120"
        show-overflow-tooltip
        sortable="custom"></el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            v-permission="'system:userManage:edit'"
            link
            type="primary"
            @click="handleEdit(scope.row.id, scope.row.type, scope.row)"
            :disabled="scope.row.status === 'CANCELLED'"
            >编辑
          </el-button>
          <el-button v-permission="'system:userManage:details'" link type="primary" @click="handleDetails(scope.row.id)">详情 </el-button>
          <el-button
            v-permission="'system:userManage:del'"
            link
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
    <!-- 编辑 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjEdit.dialogTitle"
      @close="dialogCloseEdit"
      v-model="dialogObjEdit.dialogVisible"
      destroy-on-close
      width="45%"
      class="min-h-3/5">
      <div v-loading="dialogLoading">
        <el-form ref="userManageFormRef" :model="userManageForm" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="用户类型" prop="type">
                <el-input v-model="matchedIdentityName" placeholder="请输入" :disabled="true" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="name">
                <el-input v-model="userManageForm.name" placeholder="请输入" :disabled="true" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="项目" v-if="isProjectManager">
                <el-input v-model="userManageForm.projectName" :disabled="true" />
              </el-form-item>
              <el-form-item label="单位名称" prop="orgId" v-if="!isProjectManager">
                <el-input v-model="userManageForm.orgName" placeholder="请输入" :disabled="true" />
              </el-form-item>
            </el-col>
            <template v-if="isProjectManager">
              <el-col :span="4">
                <el-form-item label="标段">
                  <el-input v-model="userManageForm.orgCode" placeholder="请输入" :disabled="true" />
                </el-form-item>
              </el-col>
              <el-col :span="8" style="position: relative">
                <el-form-item label="" style="position: absolute; top: 29px" class="w-[92%]">
                  <el-input :disabled="true" v-model="userManageForm.orgName" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </template>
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
              <el-form-item label="权限" prop="postId" :rules="rulesForm.roleId">
                <el-select v-model="userManageForm.roleId" placeholder="请选择" :loading="isDepartmentLoading">
                  <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <!-- 行业专家 -->
            <template v-if="userManageForm?.type === 'INDUSTRY_EXPERT'">
              <el-col :span="12">
                <el-form-item label="专业">
                  <el-input v-model="userManageForm.major" placeholder="请输入" :disabled="true" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="职称" prop="profession" :rules="rulesForm.profession">
                  <el-select clearable filterable v-model="userManageForm.profession" placeholder="请选择">
                    <el-option v-for="item in professionalOptions.options" :key="item.value" :value="item.value" :label="item.label" />
                  </el-select>
                </el-form-item>
              </el-col>
            </template>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <div class="dialog-footer">
          <el-button @click="resetForm(userManageFormRef)">取 消</el-button>
          <el-button type="primary" @click="submitForm(userManageFormRef)">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="dialogObjDetail.dialogTitle"
      @close="dialogCloseDetail"
      v-model="dialogObjDetail.dialogVisible"
      width="38%"
      destroy-on-close
      style="height: 55vh">
      <div class="details-box" v-loading="dialogLoading">
        <!-- 用户类型和姓名 -->
        <el-row class="pb-6">
          <el-col :span="12">用户类型：{{ matchedIdentityName }}</el-col>
          <el-col :span="12">姓名：{{ userManageForm.name ? userManageForm.name : '-' }}</el-col>
        </el-row>
        <!-- 单位名称仅在非项目管理时显示 -->
        <el-row class="pb-6">
          <el-col :span="12">手机号：{{ userManageForm.phoneNumber ? userManageForm.phoneNumber : '-' }}</el-col>
          <el-col :span="12" v-if="!isProjectManager">单位名称：{{ userManageForm.orgName ? userManageForm.orgName : '-' }}</el-col>
        </el-row>

        <!-- 项目管理 -->
        <template v-if="isProjectManager">
          <el-row class="pb-6">
            <el-col :span="12">标段号：{{ userManageForm.orgCode ? userManageForm.orgCode : '-' }}</el-col>
            <el-col :span="12">项目：{{ userManageForm.projectName ? userManageForm.projectName : '-' }}</el-col>
          </el-row>
        </template>

        <!-- 行业专家 -->
        <template v-if="userManageForm?.type === 'INDUSTRY_EXPERT'">
          <el-row class="pb-6">
            <el-col :span="12">专业：{{ userManageForm.major ? userManageForm.major : '-' }}</el-col>
            <el-col :span="12">职称： {{ professionalOptions?.options.find((type) => type.value === userManageForm.profession)?.label }}</el-col>
          </el-row>
        </template>
        <!-- 公共部分 -->
        <el-row class="pb-6">
          <el-col :span="12">部门：{{ userManageForm.departmentName ? userManageForm.departmentName : '-' }}</el-col>
          <el-col :span="12">岗位：{{ userManageForm.postName ? userManageForm.postName : '-' }}</el-col>
        </el-row>
        <el-row class="pb-6">
          <el-col :span="12">分配权限：{{ userManageForm.roleName ? userManageForm.roleName : '-' }}</el-col>
        </el-row>
      </div>
    </DefaultDialog>
    <permissionManagement ref="permissionManagementRef" />
    <!-- 分配权限 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" title="分配权限" v-model="allocationDialogVisible" width="45%">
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
        <div class="dialog-footer">
          <el-button class="mr-5" @click="resetAllocationForm()">取 消</el-button>
          <el-button type="primary" @click="submitAllocationForm()">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 部门/岗位 -->
    <DepartPosition ref="departPositionRef" />
    <!-- 新增人员-->
    <DefaultDialog
      :lock-scroll="false"
      title="新增人员"
      @close="dialogClosePeople"
      v-model="dialogPeopleVisible"
      width="35%"
      style="height: 50vh"
      destroy-on-close>
      <div v-loading="dialogLoading">
        <div class="p-2 mb-4 bg-[#DFEFFE] rounded-md flex justify-center">
          <div class="text-[#2289F7]">新增人员默认初始密码为 jsjd8888</div>
        </div>
        <el-form ref="userPeopleFormRef" :model="userPeopleForm" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="姓名" prop="name" :rules="userPeopleFormrules.name">
                <el-input style="width: 65%" v-model="userPeopleForm.name" placeholder="请输入" />
                <el-select v-model="userPeopleForm.sex" placeholder="请选择" style="width: 32%; margin-left: 3%">
                  <el-option label="男" value="MAN" />
                  <el-option label="女" value="FEMALE" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="手机号" prop="phoneNumber" :rules="userPeopleFormrules.phoneNumber">
                <el-input v-model="userPeopleForm.phoneNumber" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="身份证号" prop="idNumber" :rules="userPeopleFormrules.idNumber">
                <el-input v-model="userPeopleForm.idNumber" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="部门" prop="departmentId" :rules="userPeopleFormrules.departmentId">
                <el-select
                  v-model="userPeopleForm.departmentId"
                  placeholder="请选择"
                  :loading="isDepartmentLoading"
                  @change="selectPersonnelDepartment">
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="岗位" prop="postId" :rules="userPeopleFormrules.postId">
                <el-select v-model="userPeopleForm.postId" placeholder="请选择" :loading="isDepartmentLoading">
                  <el-option v-for="item in postOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分配权限" prop="roleId" :rules="userPeopleFormrules.roleId">
                <el-select v-model="userPeopleForm.roleId" placeholder="请选择" filterable>
                  <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer v-if="!dialogLoading">
        <el-button @click="dialogClosePeople()">取消</el-button>
        <el-button type="primary" @click="submitPeopleForm(userPeopleFormRef)"> 保存 </el-button>
        <el-button type="primary" @click="submitPeopleForm(userPeopleFormRef, 'continue')"> 保存并继续 </el-button>
      </template>
    </DefaultDialog>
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
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.danger,
.details-box {
  margin: 15px 0;
  padding: 16px;
  border-radius: 10px;
  background-color: #f8f9fa;
}

.user-manage-toolbar-actions {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;

  :deep(.el-button) {
    margin-left: 0 !important;

    &:not(.el-button--primary) {
      background-color: #f1f2f4 !important;
      border-color: #f1f2f4 !important;
      color: #303133 !important;
      border-radius: 6px !important;
      font-weight: 500 !important;
      height: 32px;

      &:hover,
      &:focus {
        background-color: #e4e7ed !important;
        border-color: #e4e7ed !important;
        color: #303133 !important;
      }
    }
  }

  :deep(.el-dropdown) {
    line-height: 1;
  }
}

:global(.user-manage-toolbar-dropdown) {
  min-width: 110px;
  padding: 6px 0 !important;
}

:global(.user-manage-toolbar-dropdown .el-dropdown-menu__item) {
  justify-content: center;
  height: 32px;
  line-height: 32px;
  padding: 0 16px !important;
}
</style>
