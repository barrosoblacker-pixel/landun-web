<script setup lang="ts">
import DictTag from '@/components/base/DictTag.vue';
import AddIdentityInfo from '@/components/biz/AddIdentityInfo.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { useGetIdentityList, useLogout, type IdentityInfo } from '@/data/account';
import { professionalOptions } from '@/data/IdentityApplication/IdentityApplication';
import { deleteIdentity, destroyIdentity } from '@/data/userManage/UserManagementInterface';
import { AccountStatusOptions, ClientType } from '@/enums/auth';
import { IdentityTypeOptions } from '@/enums/global';
import { ApproveStatusOptions } from '@/enums/userAuditEnum';
import { router } from '@/router';
import { usePermissionStore } from '@/store/permissionStore';
import { useUserStore } from '@/store/userStore';
import { objectToTagsEnum } from '@/utils/utils';
import dayjs from 'dayjs';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { onMounted, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
const { userAccount, userIdentityList, userIdentity } = storeToRefs(useUserStore());
const AddIdentityInfoRef = ref<InstanceType<typeof AddIdentityInfo> | null>(null);
// 身份类型枚举转换器
const { mapper } = IdentityTypeOptions;
const { mapper: professionMapper } = professionalOptions;

const destroyOpen = ref(false);
const destroyForm = ref<{ remark?: string; identityId?: string }>({});
const formRef = ref<ElFormInstance | null>(null);
const types = ['PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
// 删除
const handleDelete = (row: IdentityInfo) => {
  ElMessageBox.confirm('确定要删除该身份信息吗？', '提示', { type: 'warning' }).then(async () => {
    await deleteIdentity(row?.id ?? '').then(() => {
      ElMessage.success('删除成功！');
      getIdentityList({ accountId: userAccount.value?.id ?? '' });
    });
  });
};

// 申请注销点击事件
const handleDestroy = async (row: IdentityInfo) => {
  destroyOpen.value = true;
  destroyForm.value.identityId = row?.id;
};

// 取消注销事件
const handleCancel = () => {
  destroyOpen.value = false;
  formRef.value?.resetFields();
  destroyForm.value = {};
};

const { logout } = useLogout({
  onSuccess(data) {
    ElMessage.success(data.msg);
    useUserStore().clearLoginState();
    usePermissionStore().clearPermissions();
    router.go(0);
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

// 注销身份信息
const handleDestroyIdentity = () => {
  wrapLoading(async () => {
    await formRef.value?.validate();
    await destroyIdentity(destroyForm.value).then(async () => {
      ElMessage.success('注销成功！');
      const userId = destroyForm.value?.identityId;
      handleCancel();
      if (userId === userIdentity.value?.id) {
        logout({ clientType: ClientType.PC, id: userIdentity?.value?.id });
      } else {
        await getIdentityList({ accountId: userAccount.value?.id ?? '' });
      }
    });
  });
};

// 打开添加身份
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const openAdd = (formData?: any) => {
  AddIdentityInfoRef.value?.addIdentity(formData);
};

const { getIdentityList } = useGetIdentityList({
  onSuccess: (data) => {
    userIdentityList.value = data?.data;
  },
});

onMounted(() => {
  getIdentityList({ accountId: userAccount.value?.id ?? '' });
});
</script>
<template>
  <div class="flex flex-col gap-25px rounded-10px overflow-y-auto pt-15px h-full">
    <div v-for="item in userIdentityList" :key="item.id">
      <div class="text-[#999999] pb-10px">{{ dayjs(item?.createTime).format('YYYY-MM-DD HH:mm:ss') }}</div>
      <el-form>
        <el-row>
          <el-col :span="12">
            <el-form-item label="身份类型：">{{ types.includes(item?.type) ? mapper['PROJECT_MANAGER'] : mapper[item.type] }}</el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份状态：">
              <DictTag
                v-if="item?.applyType === '0' && item?.approveStatus !== 'APPROVAL'"
                :options="objectToTagsEnum(ApproveStatusOptions) ?? []"
                :value="item.approveStatus ?? ''" />
              <DictTag v-else :options="objectToTagsEnum(AccountStatusOptions) ?? []" :value="item.status ?? ''" />
            </el-form-item>
          </el-col>
          <template v-if="types.includes(item.type)">
            <el-col :span="12">
              <el-form-item label="项目名称：">{{ item?.projectName ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标段号：">{{ item?.code ?? '-' }} </el-form-item>
            </el-col>
          </template>
          <el-col :span="12">
            <el-form-item label="单位名称：">{{ item?.orgName || '-' }} </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="部门：">{{ item?.departmentName ?? '-' }} </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位：">{{ item?.postName ?? '-' }} </el-form-item>
          </el-col>
          <template v-if="item.type === 'INDUSTRY_EXPERT'">
            <el-col :span="12">
              <el-form-item label="专业：">{{ item?.major ?? '-' }} </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="职称：">{{ item?.profession ? professionMapper[item.profession] : '-' }} </el-form-item>
            </el-col>
          </template>
          <el-col :span="12" v-if="types.includes(item.type)">
            <el-form-item label="分配权限：">{{ item?.roleName ?? '-' }} </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item v-if="item.approveStatus !== 'PENDING_REVIEW'">
              <el-button
                v-if="(item?.applyType === '1' || (item?.applyType === '0' && item.approveStatus === 'APPROVAL')) && item?.status === 'ACTIVE'"
                link
                type="primary"
                @click="() => handleDestroy(item)"
                >申请注销</el-button
              >
              <el-button v-if="item?.approveStatus === 'FAILED' && item?.applyType === '0'" link type="primary" @click="() => openAdd(item)"
                >重新认证</el-button
              >
              <el-button
                v-if="item?.status === 'CANCELLED' || (item?.approveStatus === 'FAILED' && item?.applyType === '0')"
                link
                type="danger"
                @click="() => handleDelete(item)"
                >删除</el-button
              >
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <AddIdentityInfo ref="AddIdentityInfoRef" />
    <DefaultDialog destroy-on-close v-model="destroyOpen" width="400px" title="身份注销申请" :before-close="handleCancel">
      <el-form :model="destroyForm" ref="formRef" label-position="top" v-loading="loading">
        <div class="text-[red] pb-10px">注：在申请的过程中当前身份将会被停用无法进行访问！</div>
        <el-form-item prop="remark" label="原因" :rules="[{ required: true, message: '请填写注销原因', trigger: 'blur' }]">
          <el-input placeholder="请在此处说明注销原因" type="textarea" v-model="destroyForm.remark" maxlength="800" :rows="5" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="w-full flex justify-center gap-x-10px">
          <el-button :disabled="loading" @click="handleCancel">取消</el-button>
          <el-button :disabled="loading" type="primary" @click="handleDestroyIdentity">确认</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-form) {
  padding: 10px 18px;
  background-color: #fff;
  border-radius: 10px;
  .el-form-item {
    margin-bottom: 10px;
  }
}
</style>
