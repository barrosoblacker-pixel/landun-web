<script setup lang="ts">
import defaultBgUrl from '@/assets/images/pg.png?url';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, type UploadRawFile } from 'element-plus';
import { computed, reactive, ref } from 'vue';
import Delete from '@/assets/svg/Delete.svg?component';
import BgSelected from '@/assets/svg/bgSelected.svg?component';
import { getFileExtension } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { clientId, language } from '@/constants/app';
import { ClientType } from '@/enums/auth';
import { useRoute } from 'vue-router';
import { getAccountInfo, updateBgList } from '@/data/account';
import { defile } from '@/utils/jsencrypt';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { token, userAccount } = storeToRefs(useUserStore());
const backgroundUrl = ref(defaultBgUrl);
const baseUrl = import.meta.env.VITE_APP_BASE_API;
const uploadFileUrl = computed(() => baseUrl + '/file/upload');
const fileType = ref(['jpg', 'png', 'jpeg']);
const route = useRoute();
const selectedId = computed(() => userAccount.value?.backgroundFileId ?? '');

const defaultParams = reactive({
  storageType: '2',
  projectId: userAccount.value?.projectId ?? '',
  orgId: userAccount.value?.orgId ?? '',
  module: route.name,
});
const headers = ref({
  ContentType: 'application/json;charset=utf-8',
  ContentLanguage: language,
  Token: token.value,
  Clientid: clientId,
  ClientType: ClientType.PC,
});
const handleUploadSuccess = async (res: { code: number; data: UploadList; msg: string }) => {
  if (res?.code === 200) {
    const { id } = res.data;
    const fileIds = userAccount.value?.sysFiles?.map((item) => item.id) ?? [];
    updatePersonBgList([id ?? '', ...fileIds], userAccount.value?.backgroundFileId ?? '');
  }
};
const beforeBgUpload = (file: UploadRawFile) => {
  const fileName = file.name;
  const isTypeOk = fileType.value.includes(getFileExtension(fileName.toLocaleLowerCase()));
  if (!isTypeOk) {
    ElMessage.error(`文件格式不正确, 请上传${fileType.value.join('/')}格式文件!`);
    return false;
  }
  return true;
};

const handleDeleteBg = async (id: string) => {
  wrapLoading(() => {
    if (id) {
      const bgId = id === selectedId.value ? '' : selectedId.value;
      const fileIds = (userAccount.value?.sysFiles?.filter((item) => item.id !== id) ?? []).map((item) => item.id ?? '');
      updatePersonBgList(fileIds, bgId, '删除成功！');
    }
  });
};

const updatePersonBgList = async (fileIds: string[], selectId: string, msg: string = '上传成功！') => {
  wrapLoading(async () => {
    await updateBgList({
      fileIds: fileIds,
      backgroundRecordNo: userAccount.value?.backgroundRecordNo ?? '',
      backgroundFileId: selectId,
      accountIds: [userAccount.value?.id ?? ''],
    }).then(async () => {
      ElMessage.success(msg);
      await getAccountInfo().then((res) => {
        userAccount.value = res.data;
      });
    });
  });
};

const handleClick = async (id: string) => {
  const fileIds = userAccount.value?.sysFiles?.map((item) => item.id) ?? [];
  updatePersonBgList(fileIds, id ?? '', '更换成功！');
};
</script>
<template>
  <div style="height: calc(100vh - 84px)" class="pt-10px" v-loading="loading">
    <div class="font-bold text-15px pb-15px">系统背景</div>
    <div class="position-relative w-200px h-120px rounded-10px">
      <el-image
        class="w-200px h-120px rounded-10px"
        :src="backgroundUrl"
        :zoom-rate="1.2"
        :max-scale="7"
        :min-scale="0.2"
        show-progress
        fit="cover"
        @click="() => handleClick('')" />
      <el-icon :size="40" class="position-absolute inset-0 mx-auto my-auto" v-if="!selectedId?.length"><BgSelected /></el-icon>
    </div>
    <div class="font-bold text-15px pb-15px flex gap-10px items-end">
      <span>自定义背景</span>
      <span class="text-11px font-300 text-[#999999]">支持上传jpg/png/jpeg格式文件，建议尺寸1920*1080像素</span>
    </div>
    <div class="flex gap-10px flex-wrap">
      <el-upload
        class="avatar-uploader"
        :action="uploadFileUrl"
        :accept="fileType.join(',')"
        :show-file-list="false"
        :headers="headers"
        :data="defaultParams"
        :on-success="handleUploadSuccess"
        :before-upload="beforeBgUpload">
        <div class="w-200px h-120px rounded-10px bg-#F5F7FA border-1 border-#dee1e6 flex justify-center items-center">
          <el-icon :size="30" color="#abaeb4"><Plus /></el-icon>
        </div>
      </el-upload>
      <!--      <div class="flex gap-10px">-->
      <!--        -->
      <!--      </div>-->
      <div v-for="item in userAccount?.sysFiles ?? []" :key="item.id" class="position-relative w-200px h-120px" @click="() => handleClick(item?.id)">
        <el-image
          class="w-200px h-120px rounded-10px"
          :src="defile(item.filePath ?? '')"
          :zoom-rate="1.2"
          :max-scale="7"
          :min-scale="0.2"
          show-progress
          fit="cover" />
        <el-icon class="position-absolute bottom-8px right-5px cursor-pointer" :size="16" @click.stop="() => handleDeleteBg(item.id)">
          <Delete />
        </el-icon>
        <el-icon :size="40" class="position-absolute inset-0 mx-auto my-auto" v-if="selectedId === item.id"><BgSelected /></el-icon>
      </div>
    </div>
  </div>
</template>
