<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import { initiateExpertConfirm } from '@/data/examination/examinationApi';
import type { InitiateFormVo, StartExaminationVo } from '@/data/examination/examinationType';
import { useUserStore } from '@/store/userStore';
import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage, type FormRules } from 'element-plus';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
// 打开意见弹窗
const basicInfo = ref<StartExaminationVo>({});
const ExpertConfirmVisible = ref<boolean>(false);
const form = ref<InitiateFormVo>({});
const formRef = ref<ElFormInstance | null>(null);
const formRules: FormRules = reactive({
  annexList: [{ required: true, message: '此项为必填项', trigger: 'blur' }],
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

const handleSuccess = () => {
  // formRef.value?.clearFields('');
};
// 意见提交事件
const confirmOpinionDialog = () => {
  wrapLoading(async () => {
    // await formRef.value?.validate();
    form.value.confirmFiles = fileList.value?.map((item) => item.id ?? '').filter(Boolean);
    const params = {
      ...form.value,
      projectId: userIdentity.value?.projectId ?? '',
      orgId: userIdentity.value?.orgId ?? '',
      opinionId: basicInfo.value.id,
      reviewId: basicInfo.value?.reviewId ?? '',
      planId: basicInfo.value?.planId ?? '',
    };
    await initiateExpertConfirm(params).then(() => {
      ElMessage.success('提交成功！');
      closeOpinionDialog();
    });
  });
};

defineExpose<{
  openExpertConfirmDialog: (info: StartExaminationVo) => void;
}>({
  openExpertConfirmDialog: (info: StartExaminationVo) => {
    ExpertConfirmVisible.value = true;
    basicInfo.value = info;
  },
});
</script>
<template>
  <DefaultDialog :show-close="true" title="专家组长二次确认" v-model="ExpertConfirmVisible" :before-close="closeOpinionDialog" destroy-on-close>
    <el-form label-position="top" ref="formRef" :model="form" :rules="formRules" class="px-10px" v-loading="loading">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-form-item style="width: 100%" prop="confirmFiles" :rules="[{ required: true, message: '请上传', trigger: 'change' }]">
            <template #label> <span>附件：</span><span class="text-[13px] text-[#c3c3c3]">支持上传pdf文件格式</span> </template>
            <FileUpload :nameWidth="500" class="w-full" :file-type="['pdf']" v-model="fileList" @on-success="handleSuccess">
              <template #default>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="35" class="el-icon--upload"><UploadFilled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="说明" prop="confirmIllustrate">
            <el-input type="textarea" :rows="5" v-model="form.confirmIllustrate" maxlength="800" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="loading" @click="closeOpinionDialog">取消</el-button>
      <el-button :disabled="loading" type="primary" @click="confirmOpinionDialog">确定</el-button>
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
