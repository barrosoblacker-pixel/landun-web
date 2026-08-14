<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { createManagementApi, getManagementDetailApi, updateManagementApi } from '@/data/ManagementSystem/management_systemApi';
import type { ManagementSystemListVo } from '@/data/ManagementSystem/management_systemType';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());
const emits = defineEmits(['init']);
const { loading, wrapLoading } = useLoading();
const nameFlag = ref<boolean>(false);
const action = ref<string>('create');
const form = ref<ManagementSystemListVo>({});

const getManagementDetailInfo = (id?: string) => {
  wrapLoading(async () => {
    if (id) {
      await getManagementDetailApi({ id: id }).then((res) => {
        form.value = res?.data ?? {};
      });
    }
  });
};

const handleSave = () => {
  // 制度名称不能为空
  if (!form.value?.systemName) {
    ElMessage.error('制度名称不能为空');
    return;
  }
  wrapLoading(async () => {
    if (action.value === 'create') {
      const params = {
        systemName: form.value?.systemName ?? '',
        orgId: userIdentity.value?.orgId ?? '',
        projectId: userIdentity.value?.projectId ?? '',
      };
      await createManagementApi(params).then(() => {
        ElMessage.success('新增成功');
        handleClose();
        emits('init');
      });
    } else {
      const params = {
        ...form.value,
        orgId: form.value?.orgId ?? userIdentity.value?.orgId ?? '',
        projectId: form.value?.projectId ?? userIdentity.value?.projectId ?? '',
      };
      await updateManagementApi(params).then(() => {
        ElMessage.success('修改成功');
        handleClose();
        emits('init');
      });
    }
  });
};

const handleClose = () => {
  nameFlag.value = false;
  form.value = {};
};

defineExpose<{
  open: (type: string, row?: ManagementSystemListVo) => void;
}>({
  open: (type: string, row?: ManagementSystemListVo) => {
    action.value = type;
    nameFlag.value = true;
    if (row) getManagementDetailInfo(row?.id ?? '');
  },
});
</script>
<template>
  <DefaultDialog width="400px" :title="`${action === 'create' ? '新增' : '修改'}`" v-model="nameFlag" :before-close="handleClose" destroy-on-close>
    <div v-loading="loading">
      <el-input v-model="form.systemName" maxlength="50" placeholder="请输入制度名称" />
    </div>
    <template #footer>
      <div class="flex justify-center gap-x-10px">
        <el-button :disabled="loading" @click="handleClose">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
