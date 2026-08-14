<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import type { DisAgreeFormVo, InitiateListVo, StartExaminationVo } from '@/data/examination/examinationType';
import { UploadFilled } from '@element-plus/icons-vue';
import type { FormRules } from 'element-plus';
import { reactive, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
const emits = defineEmits<{
  (e: 'submit', formData: DisAgreeFormVo): void;
}>();
// 打开意见弹窗
const basicInfo = ref<StartExaminationVo>({});
const ExpertConfirmVisible = ref<boolean>(false);
const form = ref<DisAgreeFormVo>({});
const formRef = ref<ElFormInstance | null>(null);
const formRules: FormRules = reactive({
  feedback: [{ required: true, message: '此项为必填项', trigger: 'blur' }],
});
const fileList = ref<FileInfo[]>([]);
// 关闭意见弹窗
const closeOpinionDialog = () => {
  ExpertConfirmVisible.value = false;
  fileList.value = [];
  basicInfo.value = {};
  formRef.value?.resetFields();
  form.value = {};
};
// 意见提交事件
const confirmOpinionDialog = () => {
  wrapLoading(async () => {
    form.value.feedbackFiles = fileList.value?.map((item) => item.id ?? '').filter(Boolean);
    emits('submit', form.value);
    closeOpinionDialog();
  });
};

defineExpose<{
  openExpertConfirmDialog: (info: InitiateListVo) => void;
}>({
  openExpertConfirmDialog: (info: InitiateListVo) => {
    ExpertConfirmVisible.value = true;
    basicInfo.value = info;
    form.value.feedback = info.feedback ?? '';
    form.value.feedbackFiles = info.feedbackFiles ?? [];
    fileList.value = info.feedbackFileList ?? [];
  },
});
</script>
<template>
  <DefaultDialog :show-close="true" title="专家组长二次确认" v-model="ExpertConfirmVisible" :before-close="closeOpinionDialog" destroy-on-close>
    <el-form label-position="top" ref="formRef" :model="form" :rules="formRules" class="px-10px">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item label="不同意说明" prop="feedback">
            <el-input type="textarea" :rows="5" v-model="form.feedback" maxlength="800" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item style="width: 100%" prop="feedbackFiles">
            <template #label> <span>附件：</span><span class="text-[13px] text-[#c3c3c3]">支持上传.pdf/png/jpg文件格式</span> </template>
            <FileUpload :nameWidth="500" class="w-full" :file-type="['pdf']" v-model="fileList">
              <template #default>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="35" class="el-icon--upload"><UploadFilled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="loading" @click="closeOpinionDialog">取消</el-button>
      <el-button :disabled="loading" type="primary" @click="confirmOpinionDialog">提交</el-button>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss">
.OpinionCard {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  font-size: 15px;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
