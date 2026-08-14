<script setup lang="ts">
import { reactive, ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage, type FormRules } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { useLoading } from '@/composables/useLoading';
import {
  createManagementApi,
  getManagementDetailApi,
  updateManagementApi,
  uploadManagementFileApi,
} from '@/data/ManagementSystem/management_systemApi';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import type { ManagementSystemListVo, ManagementSystemParams } from '@/data/ManagementSystem/management_systemType';
const emits = defineEmits(['init']);
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const action = ref<string>('create');
const form = ref<ManagementSystemParams>({});
const fileList = ref<FileInfo[]>([]);
const formRef = ref<ElFormInstance | null>(null);
const dialogVisible = ref(false);
const editable = ref(false);
const formRules: FormRules = reactive({
  systemName: [{ required: true, message: '请输入制度名称', trigger: 'blur' }],
  file: [
    {
      validator(_rule, _value, cb) {
        if (fileList.value && fileList.value?.length) {
          formRef.value?.clearValidate('file');
          cb();
        } else {
          cb('请上传文件');
        }
      },
      trigger: 'change',
    },
  ],
});

const getManagementDetailInfo = (type: string, id?: string) => {
  wrapLoading(async () => {
    if (id) {
      await getManagementDetailApi({ id: id }).then((res) => {
        form.value = res?.data ?? {};
        if (type === 'upload') {
          fileList.value = res?.data.files?.length ? res?.data.files : [];
        } else {
          fileList.value = res?.data.makeFiles?.length ? res?.data.makeFiles : [];
        }
      });
    }
  });
};

function handleFileChange() {
  formRef.value?.validateField('file');
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  fileList.value = [];
  action.value = 'create';
  editable.value = false;
  formRef.value?.resetFields();
  form.value = {};
}
async function submitForm() {
  if (!editable.value) return;
  await formRef.value?.validate();
  wrapLoading(async () => {
    form.value.fileIds = fileList.value?.map((item) => item.id ?? '')?.filter(Boolean) ?? [];
    const params = {
      ...form.value,
      orgId: form.value?.orgId ?? userIdentity.value?.orgId ?? '',
      projectId: form.value?.projectId ?? userIdentity.value?.projectId ?? '',
    };
    switch (action.value) {
      case 'upload':
        await uploadManagementFileApi(params).then(() => {
          ElMessage.success('上传成功');
          dialogClosed();
          emits('init');
        });
        break;
      case 'update':
        await updateManagementApi(params).then(() => {
          ElMessage.success('修改成功');
          dialogClosed();
          emits('init');
        });
        break;
      case 'create':
        await createManagementApi(params).then(() => {
          ElMessage.success('新增成功');
          dialogClosed();
          emits('init');
        });
    }
  });
}
defineExpose<{
  showDialog: (type: string, row?: ManagementSystemListVo, canEdit?: boolean) => void;
}>({
  showDialog: (type: string, row?: ManagementSystemListVo, canEdit = true) => {
    action.value = type;
    editable.value = canEdit;
    dialogVisible.value = true;
    if (row) getManagementDetailInfo(type, row?.id ?? '');
  },
});
</script>
<template>
  <DefaultDialog :lock-scroll="false" title="文件上传" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <el-form v-loading="loading" label-position="top" ref="formRef" :model="form" :rules="formRules">
      <el-form-item prop="systemName" label="制度名称" v-if="action !== 'upload'">
        <el-input v-model="form.systemName" maxlength="50" placeholder="请输入" />
      </el-form-item>
      <el-form-item prop="file">
        <template #label>
          <div class="w-full flex items-end gap-x-10px fileInfo">
            <span>附件</span>
            <span class="text-[#999999] text-[12px]">仅支持上传pdf格式</span>
          </div>
        </template>
        <FileUpload
          v-model="fileList"
          :customModule="'MANAGEMENT_INSTITUTION'"
          :disabled="!editable"
          :showDel="editable"
          :showUpload="editable"
          :showUploadBtn="editable && !fileList?.length"
          @change="handleFileChange"
          :limit="1"
          class="w-full"
          :file-type="['pdf']">
          <template #default>
            <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
              <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
            </div>
          </template>
        </FileUpload>
      </el-form-item>
    </el-form>
    <template #footer>
      <div style="text-align: center" v-if="editable">
        <el-button :disabled="loading" @click="dialogClosed">取 消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss">
.fileInfo::before {
  content: '*';
  width: 0px;
  color: red;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
