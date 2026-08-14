<script setup lang="ts">
import { defile } from '@/utils/jsencrypt';
import { ArrowRightBold } from '@element-plus/icons-vue';
import UserAvatarIcon from '@/assets/icons/userAvatarIcon.svg?component';
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { sexOptions } from '@/enums/person';
import EditPassword from './EditPassword.vue';
import EditPhoneNumber from './EditPhoneNumber.vue';
import { ElMessage } from 'element-plus';
import majorDialog from './majorDialog.vue';
import { getAccountInfo, updateAccountAvatarApi, useDestroyAccount } from '@/data/account';
import { router } from '@/router';
import defaultBgUrl from '@/assets/images/pg.png?url';
import { usePermissionStore } from '@/store/permissionStore';
import autographDialog from './autographDialog.vue';
import autographList from './autographList.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DangerIcon from '@/assets/images/dangerIcon.svg?component';
import { useLoading } from '@/composables/useLoading';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import type { UploadItem } from '@/components/biz/FileUpload/composable.ts';
const { userAccount, userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
// 修改密码弹窗
const EditPasswordRef = ref<InstanceType<typeof EditPassword> | null>(null);
const EditPhoneNumberRef = ref<InstanceType<typeof EditPhoneNumber> | null>(null);
const majorDialogRef = ref<InstanceType<typeof majorDialog> | null>(null);
const destroyModel = ref(false);
const userAvatar = ref<UploadItem[]>([]);
// 修改密码
const handleUpdatePassword = () => {
  EditPasswordRef.value?.showDialog(true);
};

// 换绑手机号
const handleUpdatePhone = () => {
  EditPhoneNumberRef.value?.showDialog();
};

const { destroyAccount } = useDestroyAccount({
  onSuccess: () => {
    useUserStore().clearLoginState();
    usePermissionStore().clearPermissions();
    ElMessage.success('操作成功');
    router.go(0);
  },
});

const handleUploadSuccess = (file: UploadItem) => {
  wrapLoading(async () => {
    const id = file?.id ?? '';
    userAvatar.value = [];
    await updateAccountAvatarApi({ avatar: id, id: userAccount.value?.id, operateFlag: 'PROFILE_PICTURE' });
    await getAccountInfo().then((res) => {
      userAccount.value = res.data;
    });
  });
};

// 账号注销
const handleDestroy = () => {
  // 注销账号
  wrapLoading(async () => {
    await destroyAccount({ accountId: userAccount?.value!.id });
  });
};
const autographListRef = ref({
  showDialog: Function,
});
const autographDialogRef = ref({
  showDialog: Function,
});
function openSignatureAdd() {
  autographDialogRef.value.showDialog();
}

function openSignatureList() {
  autographListRef.value.showDialog();
}
// 专业
function openMajorDialog(major?: string) {
  majorDialogRef.value?.showDialog(major);
}
</script>
<template>
  <div class="flex flex-col gap-15px rounded-10px">
    <div class="bg-[#fff]">
      <div class="box_cell">
        <span>姓名</span>
        <span>{{ userAccount?.userName ?? userAccount?.accountName ?? '' }}</span>
      </div>
      <div class="box_cell">
        <span>性别</span>
        <div class="flex flex-row gap-10px items-center">
          <span>{{ sexOptions.mapper[userAccount?.sex ?? ''] }}</span>
        </div>
      </div>
      <div class="box_cell">
        <span>个人头像</span>
        <FileUpload
          class="flex items-center"
          v-model="userAvatar"
          :limit="1"
          :fileSize="100"
          :file-type="['jpg', 'jpeg', 'png']"
          :showFile="false"
          @on-success="handleUploadSuccess">
          <template #default>
            <div class="position-relative avatarBox">
              <el-avatar shape="circle" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" :size="30" />
              <el-icon
                class="bg-[#999] w-30px h-30px rounded-50px position-absolute opacity-0 z-100 top-0 left-0 avatarOpacity"
                color="#fff"
                :size="20">
                <UserAvatarIcon />
              </el-icon>
            </div>
          </template>
        </FileUpload>
      </div>
      <div class="box_cell">
        <span>签名管理</span>
        <div class="flex flex-row gap-10px">
          <el-button size="small" @click="openSignatureList" :type="'primary'" link>查看签名</el-button>
          <el-button size="small" @click="openSignatureAdd" :type="'primary'" link>添加</el-button>
        </div>
      </div>
      <div class="box_cell end" v-if="userIdentity?.type === 'INDUSTRY_EXPERT'">
        <span>专业</span>
        <div class="flex flex-row gap-10px">
          <el-button size="small" :type="'info'" link>{{ userIdentity?.major || '请添加专业信息' }}</el-button>
          <el-button @click="openMajorDialog(userIdentity?.major)" size="small" :type="'primary'" link>{{
            userIdentity?.major ? '修改' : '添加'
          }}</el-button>
        </div>
      </div>
    </div>
    <div class="bg-[#fff]">
      <div class="box_cell">
        <span>登录手机号换绑</span>
        <div class="flex flex-row gap-10px">
          <span class="text-[#409EFF] text-12px">{{ userAccount?.loginAccount ?? '' }}</span>
          <el-button size="small" :type="'danger'" link @click="handleUpdatePhone">换绑</el-button>
        </div>
      </div>
      <div class="box_cell" @click="handleUpdatePassword">
        <span>修改密码</span>
        <el-icon><ArrowRightBold /></el-icon>
      </div>
    </div>
    <div class="bg-[#fff]">
      <div class="box_cell">
        <span>账号注销</span>
        <el-button size="small" :type="'danger'" link @click="() => (destroyModel = true)">立即注销</el-button>
      </div>
    </div>
    <EditPassword ref="EditPasswordRef" />
    <EditPhoneNumber ref="EditPhoneNumberRef" />
    <!-- 签名 -->
    <autographDialog ref="autographDialogRef" />
    <autographList ref="autographListRef" />
    <!-- 专业 -->
    <majorDialog ref="majorDialogRef" />
    <DefaultDialog destroy-on-close v-model="destroyModel" width="500px" title="账号注销" :before-close="() => (destroyModel = false)">
      <div class="w-full flex gap-10px p-24px" v-loading="loading">
        <el-icon :size="30"><DangerIcon /></el-icon>
        <div class="text-[15px]">注意：账号注销后将无法登录系统平台，且数据将会同步清空历史数据无法保留，请谨慎操作！</div>
      </div>
      <template #footer>
        <div class="w-full flex justify-center">
          <el-button :disabled="loading" @click="() => (destroyModel = false)">取消</el-button>
          <el-button :disabled="loading" type="danger" @click="handleDestroy">确认注销</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-descriptions) {
  padding: 10px 15px;
  background-color: #fff;
  border-radius: 5px;
}

:deep(.el-descriptions__table) {
  border: 1px solid #ebeef5;
}

.box_cell {
  padding: 10px 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #5d6063;
  border-bottom: 1px solid rgba($color: #efe9e9dc, $alpha: 0.2);
  font-family: '楷书';
  font-size: 14px;
}

.avatarOpacity {
  /* 添加过渡效果 */
  transition: opacity 0.3s ease-in-out;
}

.avatarBox:hover .avatarOpacity {
  opacity: 0.9;
}

.end {
  border: 0 !important;
}
</style>
