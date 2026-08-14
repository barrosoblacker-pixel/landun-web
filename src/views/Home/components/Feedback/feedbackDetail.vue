<template>
  <DefaultDialog width="686" :title="dialogType === 'answer' ? '回复' : '详情'" v-model="shouldShowDetail" destroy-on-close>
    <el-scrollbar height="500px">
      <div class="w-full py-20px px-10px">
        <el-form ref="formRef" :model="originData" :rules="rules" v-loading="loading" label-position="top" class="w-full overflow-x-hidden">
          <el-row :gutter="20">
            <el-col :span="24">
              <div class="flex items-center mb-18px">
                <span class="text-[#666] shrink-0">问题类型：</span>
                <span class="text-[#333]">{{ originData.questionType ? mapper[originData.questionType] : '-' }}</span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="flex items-start mb-18px">
                <span class="text-[#666] shrink-0">问题描述：</span>
                <span class="text-[#333] flex-1">{{ originData?.issueDesc }}</span>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="flex flex-col mb-18px">
                <span class="text-[#666] mb-2">照片：</span>
                <AppViewer :viewer-type="'picture'" :file-list="originData?.files ?? []" />
              </div>
            </el-col>
            <el-col :span="24" v-if="dialogType === 'answer' || originData.reply">
              <el-form-item label="回复内容" prop="reply">
                <el-input
                  type="textarea"
                  v-model="originData.reply"
                  :disabled="dialogType !== 'answer'"
                  :autosize="{ minRows: 4, maxRows: 6 }"
                  show-word-limit
                  maxlength="10000"
                  placeholder="请输入回复内容"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="dialogType === 'answer' || originData.replyFiles?.length">
              <el-form-item>
                <template #label>
                  附件：<span style="color: #999999; font-size: 13px; font-weight: 400">支持上传.jpeg.jpg.png.pdf文件格式</span>
                </template>
                <FileUpload
                  class="w-full"
                  :labelRequired="false"
                  :showUpload="dialogType == 'answer'"
                  :showDel="dialogType == 'answer'"
                  :limit="999"
                  :showLabel="false"
                  :show-tips="false"
                  :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                  :disabled="dialogType != 'answer'"
                  v-model="originData.replyFiles"
                  :showDownload="true">
                  <template #default>
                    <div class="w-[660px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff" class="text-sm">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </el-scrollbar>
    <template #footer v-if="dialogType === 'answer'">
      <div class="dialog-footer">
        <el-button @click="shouldShowDetail = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">提 交</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getFeedbackDetail } from '@/data/account';
import { ProblemTypeOptions } from '@/enums/global';
import { replyFeedbackService } from '@/data/personnelSelection';
import { ref } from 'vue';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
const shouldShowDetail = ref(false);
const { mapper } = ProblemTypeOptions;
const originData = ref({});
const { loading, wrapLoading } = useLoading();
const formRef = ref(null);
const rules = {
  reply: [{ required: true, message: '请输入回复内容', trigger: 'blur' }],
};
const queryFeedbackDetail = async (id) => {
  wrapLoading(async () => {
    await getFeedbackDetail(id).then((res) => {
      const data = res?.data ?? {};
      originData.value = {
        ...data,
        reply: data.reply || data.answerContent || '',
        replyFiles: data.replyFiles || data.answerFiles || [],
      };
    });
  });
};
const dialogType = ref('');
// 提交
const handleSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      const params = {
        reply: originData.value.reply,
        replyFileIds: originData.value.replyFiles.map((item) => item.id),
        id: originData.value.id,
      };
      replyFeedbackService(params).then(() => {
        emit('refreshList');
        ElMessage.success('提交成功');
        shouldShowDetail.value = false;
      });
    }
  });
};
//弹窗打开
function open(id, type) {
  shouldShowDetail.value = true;
  dialogType.value = type || '';
  queryFeedbackDetail(id);
}
const emit = defineEmits(['refreshList']);
defineExpose({
  open,
});
</script>
<style lang="scss" scoped>
:deep(.el-form-item__content) {
  display: flex;
  align-items: start;
}
</style>
