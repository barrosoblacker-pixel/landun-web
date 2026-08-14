<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue';
import { identityApplication, queryList, queryProjectList, querySelectionList } from '@/data/IdentityInterface';
import { professionalOptions, IdentityTypeOptions } from '@/data/IdentityApplication/IdentityApplication';
import type { FormInstance } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import type { UserInfoForm } from '@/views/Home/components/weather.config';
import { useGetIdentityList } from '@/data/account';
import { useDepartmentPostOptions } from '@/composables/options/useDepartmentOptions';
const userStore = useUserStore();
const { userAccount, userIdentityList } = storeToRefs(userStore);
const { loading, wrapLoading } = useLoading();
const queryLoading = ref(false);
const initState = {
  name: '',
  type: '',
  departmentId: '', // 部门id
  postId: '', // 岗位id
  orgId: '',
  accountId: '',
  sectionId: '',
  supervisionId: '', //监管单位 ID
  accountName: '',
};

const emit = defineEmits<{
  (e: 'submit'): void;
}>();

// const isDepartmentLoading = ref(false);
const projectOpts = ref<{ id: string; label: string; supervisionId: string }[]>([]); //项目选项
const unitOpts = ref<{ id: string; label: string }[]>([]); //单位选项
const sectionOpts = ref<{ id: string; label: string; name: string }[]>([]);
const initFlagType = ref(false);
const userInfoForm = ref<UserInfoForm>({ ...initState });
const departmentOptionParams = computed(() => ({
  identityType: userInfoForm.value.type,
  orgId: userInfoForm.value.type === 'ADMIN' ? '100' : userInfoForm.value.orgId,
  isShowAll: false,
}));
const {
  departmentOptions: departmentOpts,
  postOptions: postOpts,
  refresh: refreshDepartmentOptions,
  selectDepartment: syncPostOptions,
  clear: clearDepartmentOptions,
} = useDepartmentPostOptions(departmentOptionParams, { immediate: false });

const userInfoFormRef = ref<FormInstance>();
const identityTypeLabelMap: Record<string, string> = {
  ADMIN: '系统管理（系统管理员）',
  INDUSTRY_SUPERVISION: '行业监管（质量安全监督机构）',
  ENTERPRISE_SUPERVISION: '企业监管',
  PROJECT_SUPERVISION: '项目监管',
  PROJECT_MANAGER: '项目管理（参建三方）',
  INDUSTRY_EXPERT: '行业专家',
};
const addIdentityTypeOptions = computed(() =>
  (IdentityTypeOptions?.options || []).map((item) => ({
    ...item,
    label: identityTypeLabelMap[String(item.value)] || item.label,
  }))
);

// 切换用户类型重置
const reset = () => {
  clearDepartmentOptions();
  sectionOpts.value = [];
  projectOpts.value = [];
};

const dialogObj = reactive({
  dialogTitle: '新增身份',
  dialogVisible: false,
});
const dialogClose = () => {
  dialogObj.dialogVisible = false;
  const { name, accountId } = userInfoForm.value;
  userInfoForm.value = {
    ...initState,
    name,
    accountId,
  };
  if (userInfoFormRef.value) {
    userInfoFormRef.value.resetFields();
  }
};

const init = async (data: UserInfoForm) => {
  initFlagType.value = true;
  if (data.identityType) await selectUserType(data.identityType);
  if (data.identityType === 'PROJECT_MANAGER') {
    if (data.projectId) changeProjectOpts(data.projectId);
    if (data.orgId) handleChangeSection(data.orgId, data.departmentId);
  } else if (data.orgId) handleFocus(data.orgId, data.departmentId);
};

const addIdentity = async (formData?: UserInfoForm) => {
  wrapLoading(async () => {
    initFlagType.value = false;
    if (formData) await init(formData);
    nextTick(() => {
      dialogObj.dialogVisible = true;
      if (formData) {
        userInfoForm.value = {
          accountId: userAccount.value?.id ?? '',
          type: formData.identityType,
          projectId: formData.projectId,
          orgId: formData.orgId,
          departmentId: formData.departmentId,
          postId: formData.postId,
          name: formData.name,
          id: formData.id,
          accountName: userAccount.value?.accountName ?? '',
        };
      }
    });
    if (userAccount.value) {
      userInfoForm.value.name = userAccount.value?.accountName ?? userAccount.value.userName ?? '';
      userInfoForm.value.accountId = userAccount.value.id;
    }
  });
};
const resetForm = (formEl: FormInstance | undefined) => {
  dialogObj.dialogVisible = false;
  userInfoForm.value = { ...initState };
  if (!formEl) return;
  formEl.resetFields();
};

const submitForm = async (formEl: FormInstance | undefined) => {
  // return;
  if (!formEl) return;
  wrapLoading(async () => {
    await formEl.validate(async (valid) => {
      if (valid) {
        if (['INDUSTRY_SUPERVISION', 'ADMIN', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userInfoForm.value.type)) {
          // 行业监管身份
          if (['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userInfoForm.value.type)) {
            userInfoForm.value.supervisionId = userInfoForm.value.orgId;
          } else {
            // 匠道身份改为监管id字段
            userInfoForm.value.supervisionId = '100';
          }
          userInfoForm.value.orgId = '';
        }
        await identityApplication({ ...userInfoForm.value })
          .then(() => {
            dialogObj.dialogVisible = false;
            ElMessage.success('提交成功！');
            emit('submit');
            getIdentityList({ accountId: userAccount.value?.id ?? '' });
          })
          .catch((error) => {
            dialogObj.dialogVisible = false;
            ElMessage.error(`${error}`);
          });
      }
    });
  });
};

const { getIdentityList } = useGetIdentityList({
  onSuccess: (data) => {
    userIdentityList.value = data?.data;
  },
});

// 标段切换事件
const handleChangeSection = async (value: string, initId?: string) => {
  userInfoForm.value.departmentId = '';
  userInfoForm.value.postId = '';
  clearDepartmentOptions();
  if (value) {
    userInfoForm.value.orgId = value;
    await screenData(initId);
  }
};

// // 标段选中
// const handleChangeSection = (value: string, initId?: string) => {
//   userInfoForm.value.orgId = value;
//   screenData(initId);
// };

// 单位选择
const handleFocus = (val: string, initId?: string) => {
  userInfoForm.value.departmentId = '';
  userInfoForm.value.postId = '';
  if (val) {
    if (['ENTERPRISE_SUPERVISION', 'INDUSTRY_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userInfoForm.value?.type)) {
      screenData(initId);
    }
  } else {
    userInfoForm.value.departmentId = '';
    userInfoForm.value.postId = '';
    clearDepartmentOptions();
  }
};

// 用户类型选择
const selectUserType = async (value: string) => {
  reset();
  const { type, name, accountId } = userInfoForm.value;
  userInfoForm.value = {
    ...initState,
    type,
    name,
    accountId,
  };
  if (userInfoFormRef.value) {
    userInfoFormRef.value.resetFields();
  }

  switch (value) {
    case 'ADMIN':
      unitOpts.value = [
        {
          label: '江苏匠道安全科技有限公司',
          id: '100',
        },
      ];
      userInfoForm.value.orgId = '100';
      screenData();
      break;
    case 'PROJECT_MANAGER':
      queryProjectPManagement();
      // screenData();
      break;
    default:
      getUnitOrProjectOpts(value);
      break;
  }
};

const changeProjectOpts = async (val: string) => {
  userInfoForm.value.orgId = '';
  userInfoForm.value.postId = '';
  userInfoForm.value.departmentId = '';
  const matchedProject = projectOpts.value.find((project: { id: string }) => project.id === val);
  if (matchedProject) {
    matchedProject.supervisionId = userInfoForm.value.supervisionId;
  }
  const data = await querySelectionList({ projectId: val });
  if (Array.isArray(data)) {
    sectionOpts.value = data.map((item) => ({
      id: item.id,
      label: item.code,
      name: item.name,
    }));
  }
};

// 查询项目集合
const queryProjectPManagement = async () => {
  const data = await queryProjectList();
  if (Array.isArray(data)) {
    projectOpts.value = data.map((item) => ({
      id: item.id,
      label: item.name,
      supervisionId: item.supervisionId,
    }));
  }
};

// 监管单位
async function getUnitOrProjectOpts(type: string) {
  await queryList({ type }).then((res) => {
    if (Array.isArray(res)) {
      const transformedData = res.map((item) => ({
        id: item.id,
        label: item.name,
      }));
      unitOpts.value = transformedData;
    }
  });
}

const screenData = async (initId?: string) => {
  await refreshDepartmentOptions(true);
  if (initId) selectDepartment(initId, true);
};

const selectDepartment = (val: string, initFlag?: boolean) => {
  userInfoForm.value.departmentId = val;
  if (!initFlag) userInfoForm.value.postId = '';
  syncPostOptions(val);
};

// 标段
const sectionName = computed(() => {
  const selected = sectionOpts.value.find((item) => item.id === userInfoForm.value.orgId);
  return selected ? selected.name : '';
});

const rulesForm = computed(() => ({
  postId: [{ required: userInfoForm.value.type === 'ADMIN' || userInfoForm.value.type === 'PROJECT_MANAGER', message: '请选择', trigger: 'blur' }],
  type: [{ required: true, message: '请选择', trigger: 'blur' }],
  name: [{ required: true, message: '请输入', trigger: 'blur' }],
  departmentId: [
    { required: userInfoForm.value.type === 'PROJECT_MANAGER' || userInfoForm.value.type === 'ADMIN', message: '请选择', trigger: 'blur' },
  ],
  major: [{ required: userInfoForm.value.type === 'INDUSTRY_EXPERT', message: '请输入', trigger: 'blur' }],
  profession: [{ required: userInfoForm.value.type === 'INDUSTRY_EXPERT', message: '请选择', trigger: 'blur' }],
  orgId: [{ required: userInfoForm.value.type !== 'INDUSTRY_EXPERT', message: '请选择', trigger: 'change blur' }],
  sectionId: [{ required: userInfoForm.value.type === 'PROJECT_MANAGER', message: '请选择', trigger: 'change blur' }],
  supervisionId: [{ required: true, message: '请选择监管单位', trigger: 'change' }],
}));
defineExpose({
  addIdentity,
});
</script>
<template>
  <DefaultDialog
    destroy-on-close
    :lock-scroll="false"
    :title="dialogObj.dialogTitle"
    @close="dialogClose"
    class="min-h-3/5"
    v-model="dialogObj.dialogVisible"
    width="43%">
    <div v-loading="loading">
      <el-form ref="userInfoFormRef" :model="userInfoForm" label-position="top">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="身份类型" prop="type" :rules="rulesForm.type">
              <el-select v-model="userInfoForm.type" placeholder="请选择" @change="selectUserType" :disabled="initFlagType">
                <el-option v-for="item in addIdentityTypeOptions" :key="item.value" :label="item.label" :value="item.value"> </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name" :rules="rulesForm.name">
              <el-input v-model="userInfoForm.name" maxlength="50" placeholder="请输入" :disabled="true" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目" v-if="userInfoForm.type === 'PROJECT_MANAGER'" :rules="rulesForm.departmentId">
              <el-select clearable filterable v-model="userInfoForm.projectId" placeholder="请选择" @change="changeProjectOpts">
                <el-option v-for="item in projectOpts" :key="item.id" :label="item.label" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="单位名称" prop="orgId" v-else :rules="rulesForm.orgId">
              <el-select
                :loading="queryLoading"
                @change="handleFocus"
                clearable
                filterable
                v-if="['INDUSTRY_SUPERVISION', 'ADMIN', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userInfoForm.type)"
                v-model="userInfoForm.orgId"
                placeholder="请选择"
                :disabled="userInfoForm.type === 'ADMIN'">
                <el-option v-for="item in unitOpts" :key="item.id" :label="item.label" :value="item.id" />
              </el-select>
              <el-input v-else v-model="userInfoForm.orgId" maxlength="50" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <template v-if="userInfoForm.type === 'PROJECT_MANAGER'">
            <el-col :span="12">
              <el-form-item label="标段" :rules="rulesForm.orgId">
                <div class="flex justify-between w-full gap-x-10px">
                  <el-select v-model="userInfoForm.orgId" placeholder="请选择" @change="handleChangeSection" clearable filterable>
                    <el-option v-for="item in sectionOpts" :key="item.id" :label="item.label" :value="item.id" />
                  </el-select>
                  <el-input v-model="sectionName" maxlength="50" placeholder="请输入" />
                </div>
              </el-form-item>
            </el-col>
          </template>
          <el-col :span="12">
            <el-form-item label="部门" prop="departmentId" :rules="rulesForm.departmentId">
              <el-select
                clearable
                filterable
                v-model="userInfoForm.departmentId"
                placeholder="请选择"
                @change="selectDepartment"
                v-if="userInfoForm.type !== 'INDUSTRY_EXPERT'">
                <el-option v-for="item in departmentOpts" :key="item.id" :label="item.label" :value="item.id" />
              </el-select>
              <el-input clearable v-else v-model="userInfoForm.departmentName" placeholder="请输入"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="postId" :rules="rulesForm.postId">
              <el-select clearable filterable v-model="userInfoForm.postId" placeholder="请选择" v-if="userInfoForm.type !== 'INDUSTRY_EXPERT'">
                <el-option v-for="item in postOpts" :key="item.id" :label="item.label" :value="item.id" />
              </el-select>
              <el-input clearable v-else v-model="userInfoForm.postName" placeholder="请输入"></el-input>
            </el-form-item>
          </el-col>
          <template v-if="userInfoForm.type === 'INDUSTRY_EXPERT'">
            <el-col :span="12">
              <el-form-item label="专业" prop="major" :rules="rulesForm.major">
                <el-input v-model="userInfoForm.major" maxlength="50" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职称" prop="profession" :rules="rulesForm.profession">
                <el-select clearable filterable v-model="userInfoForm.profession" placeholder="请选择">
                  <el-option v-for="item in professionalOptions.options" :key="item.value" :value="item.value" :label="item.label" />
                </el-select>
              </el-form-item>
            </el-col>
          </template>
        </el-row>
      </el-form>
    </div>
    <template #footer v-if="!loading">
      <el-button @click="resetForm(userInfoFormRef)" :disabled="loading">取 消</el-button>
      <el-button type="primary" @click="submitForm(userInfoFormRef)" :disabled="loading">保 存</el-button>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss"></style>
