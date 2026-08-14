<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { useLoading } from '@/composables/useLoading';
import AppViewer from '@/components/biz/AppViewer.vue';
import type { allStartExaminationForm, StartExaminationVo } from '@/data/examination/examinationType';
import { ExpertResultOptions } from '@/enums/examination';
import { submitAllOpinionsList } from '@/data/examination/examinationApi';
import { ElMessage, type FormInstance } from 'element-plus';
import { ref, computed, nextTick } from 'vue';

const { loading, wrapLoading } = useLoading();
const mainData = ref<StartExaminationVo>({});

const emits = defineEmits<{
  (e: 'init'): void;
}>();

const { mapper, options } = ExpertResultOptions;
const opinionFormRef = ref<FormInstance | null>(null);
const actionType = ref<string>('');
// 打开意见弹窗
const OpinionVisible = ref<boolean>(false);
// 意见表单实例
const opinionForm = ref<allStartExaminationForm>({});
const title = computed(() => (actionType.value === 'view' ? '总意见详情' : '填写总意见'));
// 关闭意见弹窗
const closeOpinionDialog = () => {
  opinionFormRef.value?.resetFields();
  opinionForm.value = { generalList: [] };
  actionType.value = '';
  OpinionVisible.value = false;
};
// 意见提交事件
const confirmOpinionDialog = () => {
  wrapLoading(async () => {
    opinionForm.value.generalAnnex = opinionForm.value.generalList?.map((item) => item.id);
    const params = {
      ...opinionForm.value,
      id: mainData.value?.id ?? '',
      projectId: mainData.value?.projectId ?? '',
      orgId: mainData.value?.orgId ?? '',
      planId: mainData.value?.planId ?? '',
      type: mainData.value?.type,
    };
    await submitAllOpinionsList(params).then(() => {
      ElMessage.success('提交成功');
      closeOpinionDialog();
      emits('init');
    });
  });
};

defineExpose<{
  openOpinionDialog: (type: string, data: StartExaminationVo) => void;
}>({
  openOpinionDialog: (type: string, data: StartExaminationVo) => {
    mainData.value = data;
    OpinionVisible.value = true;
    actionType.value = type;
    nextTick(() => {
      opinionFormRef.value?.resetFields();
      opinionForm.value = {
        generalConclusion: data?.generalConclusion ?? '',
        generalOpinion: data?.generalOpinion ?? '',
        generalList: data?.generalList ?? [],
      };
    });
  },
});
</script>
<template>
  <DefaultDialog :show-close="true" :title="title" v-model="OpinionVisible" :before-close="closeOpinionDialog" destroy-on-close>
    <div class="px-10px h-60vh overflow-y-auto overflow-x-hidden" v-loading="loading">
      <el-form v-if="actionType !== 'view'" label-position="top" :model="opinionForm" ref="opinionFormRef" :disabled="actionType === 'view'">
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="论证结论" prop="generalConclusion" :rules="[{ required: true, message: '此项为必填项', trigger: 'change' }]">
              <el-select v-model="opinionForm.generalConclusion">
                <el-option :label="item.label" :value="item.value" v-for="item in options" :key="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="论证总意见" prop="generalOpinion" :rules="[{ required: true, message: '此项为必填项', trigger: 'blur' }]">
              <el-input type="textarea" :rows="8" maxlength="800" v-model="opinionForm.generalOpinion" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item style="width: 100%">
              <template #label> <span>附件：</span><span class="text-[13px] text-[#c3c3c3]">支持上传pdf文件格式</span> </template>
              <FileUpload :nameWidth="500" class="w-full" :file-type="['pdf']" v-model="opinionForm.generalList">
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
      <el-form v-else>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="论证结论：">{{ mapper[opinionForm?.generalConclusion ?? ''] ?? '-' }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="意见内容：">{{ opinionForm?.generalOpinion ?? '-' }}</el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item class="w-full flex flex-col items-start list">
              <template #label> <span>附件：</span> </template>
              <div class="w-full flex-1">
                <AppViewer v-if="opinionForm.generalList?.length" :viewer-type="'file'" :file-list="opinionForm.generalList" />
                <span v-else>{{ '-' }}</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer v-if="actionType !== 'view'">
      <el-button :disabled="loading" @click="closeOpinionDialog">取消</el-button>
      <el-button :disabled="loading" type="primary" @click="confirmOpinionDialog">确定</el-button>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss">
:deep(.el-form-item__content) {
  width: 100%;
  flex: 1;
}
</style>
