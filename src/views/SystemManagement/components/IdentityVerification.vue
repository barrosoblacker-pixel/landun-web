<template>
  <!-- 身份审核 -->
  <div>
    <div v-if="userData?.length && hasAuditPermission">
      <el-card shadow="never" class="py-2" v-for="o in props.userData" :key="o.id">
        <div class="grid grid-cols-4 gap-4 project-review h-27 p-6 w-full">
          <TooltipItem label="用户类型" :value="matchedIdentityName(o.type) ?? ''" />
          <TooltipItem label="姓名" :value="o.name ?? ''" />
          <TooltipItem label="项目名称" :value="o.projectName ?? ''" />
          <TooltipItem label="标段号" :value="o.orgCode ?? ''" />
          <TooltipItem label="单位名称" :value="o.orgName ?? ''" />
          <TooltipItem label="部门" :value="o.departmentName ?? ''" />
          <TooltipItem label="岗位" :value="o.postName ?? ''" />
          <el-tooltip
            v-if="getStatusDescription(o.approveStatus)"
            effect="light"
            :content="getStatusDescription(o.approveStatus)"
            placement="top-start">
            <div>
              状态：<span class="type">{{ getStatusDescription(o.approveStatus) }}</span>
            </div>
          </el-tooltip>
          <div v-else>状态：<span class="type">-</span></div>
        </div>
        <div class="flex justify-between">
          <el-button class="w-full pass" style="border-right: none; border-top: none" @click="handleStatusChange('FAILED', o)">不通过</el-button>
          <el-button class="w-full pass" style="border-top: none; margin-left: 0" @click="handleClick(o)">通过</el-button>
        </div>
      </el-card>
    </div>
    <el-empty v-else class="h-full" description="暂无数据" :image-size="120" />
    <!-- 新增/编辑 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="'审核通过'" v-model="dialogVisible" width="35%" style="height: 50vh">
      <div v-loading="loading">
        <el-form ref="userManageFormRef" :model="userManageForm" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="手机号" prop="phoneNumber">
                <el-input v-model="userManageForm.phoneNumber" placeholder="请输入" :disabled="true" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="部门" prop="departmentId">
                <el-select v-model="userManageForm.departmentId" placeholder="请选择" disabled>
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="岗位" prop="postId">
                <el-select v-model="userManageForm.postId" placeholder="请选择" disabled>
                  <el-option v-for="item in postOpts" :key="item.id" :label="item.label" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="分配权限" prop="roleId">
                <el-select v-model="userManageForm.roleId" placeholder="请选择" filterable>
                  <el-option v-for="item in allocationOpts" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="resetForm(userManageFormRef, 'cancel')">取消</el-button>
        <el-button type="primary" @click="handleStatusChange('APPROVAL', userManageForm)"> 确定 </el-button>
      </template>
    </DefaultDialog>
  </div>
</template>

<script lang="ts" setup>
import { isTopAdmin } from '@/utils/utils';
import { getRoleList, type RoleListVO } from '@/data/Authorization/authorizationPage';
import TooltipItem from './TooltipItem.vue';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';
// const userStore = useUserStore();
// const { userIdentity } = storeToRefs(userStore);
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { computed, ref } from 'vue';
import type { FormInstance, ElForm } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import type { UserManage } from '@/data/userManage/userManage';
import { IdentityTypeOptions } from '@/data/IdentityApplication/IdentityApplication';
import { ApproveStatusEnum, ApproveStatusWithOptions } from '@/enums/userAuditEnum';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';

import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());

const hasAuditPermission = permissions.value?.includes('system:identityAudit:audit');

// system:identityAudit:audit
const props = defineProps({
  userData: {
    type: Array as () => UserManage[],
  },
});
const userManageFormRef = ref<FormInstance>();
const { mapper } = ApproveStatusWithOptions;
const emit = defineEmits<{
  (e: 'handleStatusChange', status: 'APPROVAL' | 'FAILED', item?: UserManage, type?: string): void;
}>();
const departmentQueryOrgId = ref<string | undefined>('');
const departmentOptionParams = computed(() => ({
  orgId: departmentQueryOrgId.value,
  isShowAll: false,
}));
const {
  departmentOptions: departmentOpts,
  postOptions: postOpts,
  refresh: refreshDepartmentOptions,
  selectDepartment: syncPostOptions,
} = useDepartmentPostOptions(departmentOptionParams, { immediate: false });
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
const allocationOpts = ref<RoleListVO[]>([]);
const userManageForm = ref<UserManage>({ ...initState });
const dialogVisible = ref(false);
const handleStatusChange = (status: 'APPROVAL' | 'FAILED', item?: UserManage) => {
  emit('handleStatusChange', status, item, 'identity');
  dialogVisible.value = false;
};
const getStatusDescription = (status: string | undefined) => {
  if (!status) return '-';
  switch (status as ApproveStatusEnum) {
    case ApproveStatusEnum.PENDING_REVIEW:
      return mapper.PENDING_REVIEW;
    case ApproveStatusEnum.APPROVAL:
      return mapper.APPROVAL;
    case ApproveStatusEnum.FAILED:
      return mapper.FAILED;
    default:
      return '-';
  }
};

const handleClick = (item?: UserManage) => {
  if (item) {
    dialogVisible.value = true;
    userManageForm.value = item;
    screenData(item);
    getRoleListFunc(item);
  }
};

const resetForm = (formEl: FormInstance | undefined, status?: 'cancel') => {
  if (status === 'cancel') {
    dialogVisible.value = false;
  }
  const { supervisionId, type } = userManageForm.value;
  userManageForm.value = {
    ...initState,
    supervisionId,
    type,
  };
  userManageForm.value.roleId = '';
  if (!formEl) return;
  formEl.resetFields();
};

const matchedIdentityName = (type?: string) => {
  if (type) {
    const matchedOption = IdentityTypeOptions?.options.find((option) => option.value === type);
    if (['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(type)) {
      return '项目管理';
    }
    return matchedOption?.label || '-';
  }
};

// 部门岗位筛选
const screenData = (row?: UserManage, type?: string) => {
  wrapLoading(async () => {
    departmentQueryOrgId.value = row?.orgId ? row.orgId : row?.supervisionId;
    await refreshDepartmentOptions(true);
    syncPostOptions(type === 'add' ? '' : row?.departmentId);
  });
};

// 权限的方法
const getRoleListFunc = async (row?: UserManage) => {
  let params = {
    identityType: row?.type,
    isDefault: '0',
    supervisionId: row?.supervisionId,
  };
  getRoleList(params).then((res) => {
    allocationOpts.value = res.data;
  });
};
</script>

<style scoped>
.project-review {
  background-color: rgb(249, 249, 249);
}
:deep(.el-card__body) {
  padding: 0;
}
:deep(.el-card__footer) {
  border-top: 0;
  padding: 0;
}

:deep(.el-button .pass) {
  color: rgb(61, 129, 229);
  margin-left: 0;
  border-top: none;
  font-size: 12px;
}
.type {
  color: #ff8726;
}
</style>
