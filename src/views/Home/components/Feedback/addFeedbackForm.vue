<script setup lang="ts">
import { ElMessage, type ElForm, type FormRules } from 'element-plus';
import { reactive, ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ProblemTypeOptions } from '@/enums/global';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { addFeedback } from '@/data/account';
const { userAccount } = storeToRefs(useUserStore());
const shouldShowAdd = ref(false);
const formRef = ref<InstanceType<typeof ElForm> | null>(null);
const initialValues: formVo = reactive({
  issueDesc: '',
  questionType: '',
  accountId: userAccount.value?.id || '',
});

interface formVo {
  issueDesc: string;
  questionType: string;
  fileId?: UploadList[];
  accountId: string;
}
const { loading: addLoading, wrapLoading } = useLoading();
const { options } = ProblemTypeOptions;
const form = ref<formVo>({ ...initialValues });

const rules: FormRules = {
  issueDesc: { required: true, trigger: 'blur', message: '请输入问题描述' },
  questionType: { required: true, trigger: 'blur', message: '请选择问题类型' },
};

const emits = defineEmits<{
  (e: 'initList'): void;
}>();

const handleClose = () => {
  shouldShowAdd.value = false;
  formRef.value?.resetFields();
  form.value = { ...initialValues };
};

async function submitAddFeedback() {
  wrapLoading(async () => {
    await formRef.value?.validate();
    const params = {
      ...form.value,
      fileId: form.value.fileId?.map((item) => item.id ?? '') ?? [],
    };
    await addFeedback(params).then(() => {
      ElMessage.success('添加成功');
      handleClose();
      emits('initList');
    });
  });
}

defineExpose<{
  open: () => void;
}>({
  open: () => {
    shouldShowAdd.value = true;
  },
});
</script>

<template>
  <DefaultDialog width="686" title="新增意见反馈" v-model="shouldShowAdd" destroy-on-close :before-close="handleClose">
    <div class="p-10px">
      <el-form class="grid grid-cols-2 gap-x-4" ref="formRef" :model="form" :rules="rules">
        <el-form-item label="问题类型" label-position="top" prop="questionType" class="col-span-2">
          <el-select v-model="form.questionType" placeholder="请选择">
            <el-option v-for="{ value, label } in options" :label="label" :value="value" :key="value" />
          </el-select>
        </el-form-item>
        <el-form-item class="col-span-2" label="问题描述" label-position="top" prop="issueDesc">
          <el-input :type="'textarea'" :rows="5" maxlength="800" v-model="form.issueDesc" placeholder="请输入" />
        </el-form-item>
        <el-form-item class="col-span-2" label="照片" label-position="top" prop="sysModuleFileList">
          <template #label>
            <span>照片</span>
            <span class="text-[#999] text-[12px] ml-10px">支持上传jpg、jpeg、png文件格式</span>
          </template>
          <FileUpload :upload-type="'picture'" v-model="form.fileId" :fileType="['jpg', 'jpeg', 'png']" />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <div class="flex flex-row justify-center">
        <el-button @click="handleClose">取消</el-button>
        <el-button :loading="addLoading" type="primary" @click="submitAddFeedback">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
