<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import AppViewer from '@/components/biz/AppViewer.vue';
import { getInitiateExpertConfirm, submitAgainConfirm } from '@/data/examination/examinationApi';
import type { DisAgreeFormVo, InitiateListVo, StartExaminationVo } from '@/data/examination/examinationType';
import DisagreeExplanation from './DisagreeExplanation.vue';
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
const { loading, wrapLoading } = useLoading();
const DisagreeExplanationRef = ref<InstanceType<typeof DisagreeExplanation> | null>(null);
const actionType = ref<string>('');
const actionId = ref<string>('');
const defaultData = ref<StartExaminationVo>({});
// 打开意见弹窗
const ExpertConfirmVisible = ref<boolean>(false);
// 确认数据
const confirmData = ref<InitiateListVo[]>([]);

// dialog----title
const title = computed(() => {
  switch (actionType.value) {
    case 'confirm':
      return '专家组长二次确认';
    case 'view':
      return '专家组长二次确认详情';
    default:
      return '专家组长二次确认详情';
  }
});

const handleChange = (val?: string | number | boolean, id?: string) => {
  if (val === false) {
    actionId.value = id ?? '';
    DisagreeExplanationRef.value?.openExpertConfirmDialog(defaultData.value);
  }
};

const handleUpdate = (data: DisAgreeFormVo) => {
  confirmData.value.forEach((item) => {
    if (item.id === actionId.value) {
      item.feedback = data?.feedback ?? '';
      item.feedbackFiles = data?.feedbackFiles ?? [];
    }
  });
};
// 关闭意见弹窗
const closeOpinionDialog = () => {
  ExpertConfirmVisible.value = false;
  defaultData.value = {};
  confirmData.value = [];
  actionId.value = '';
  actionType.value = '';
};
// 意见提交事件
const confirmOpinionDialog = (type: string) => {
  ExpertConfirmVisible.value = false;
  const params = confirmData.value.find((item) => !item.submitFlag);
  wrapLoading(async () => {
    await submitAgainConfirm({ ...params, submitFlag: type === 'submit' }).then(() => {
      ElMessage.success(`${type === 'submit' ? '提交成功！' : '保存成功！'}`);
    });
  });
};

// 获取意见详情
const getExpertConfirmDetail = (data: StartExaminationVo) => {
  wrapLoading(async () => {
    if (data?.reviewId && data?.planId) {
      await getInitiateExpertConfirm({ reviewId: data?.reviewId ?? '', planId: data?.planId ?? '' }).then((res) => {
        confirmData.value = res?.data ?? [];
      });
    } else {
      confirmData.value = [];
    }
  });
};

defineExpose<{
  openExpertConfirmDialog: (type: 'confirm' | 'view', data: StartExaminationVo) => void;
}>({
  openExpertConfirmDialog: (type: 'confirm' | 'view', data: StartExaminationVo) => {
    ExpertConfirmVisible.value = true;
    actionType.value = type;
    defaultData.value = data;
    getExpertConfirmDetail(data);
  },
});
</script>
<template>
  <DefaultDialog :show-close="true" :title="title" v-model="ExpertConfirmVisible" :before-close="closeOpinionDialog" destroy-on-close>
    <el-form label-position="top" v-loading="loading" class="w-full h-60vh overflow-x-hidden overflow-y-auto gap-y-20px px-10px flex flex-col">
      <div v-for="item in confirmData" :key="item.id" class="OpinionCard">
        <el-row :gutter="24" class="gap-y-15px items-center">
          <el-col :span="24">
            <span>说明：</span>
            <span>{{ item.confirmIllustrate ?? '-' }}</span>
          </el-col>
          <el-col :span="8">
            <span>发起人：</span>
            <span>{{ item.sponsorName ?? '-' }}</span>
          </el-col>
          <el-col :span="8">
            <div class="flex w-full">
              <span>发起日期：</span>
              <el-tooltip :content="item.createTime ?? ''">
                <span class="truncate flex-1">{{ item.createTime ?? '-' }}</span>
              </el-tooltip>
            </div>
          </el-col>
          <el-col :span="8">
            <el-radio-group
              :disabled="actionType === 'view' || item.submitFlag"
              v-model="item.result"
              @change="(val?: string | number | boolean) => handleChange(val, item.id)">
              <el-radio label="同意" :value="true" />
              <el-radio label="不同意" :value="false" />
            </el-radio-group>
          </el-col>
          <el-col :span="24">
            <span>附件：</span>
            <AppViewer v-if="item?.confirmFileList?.length" :viewer-type="'file'" :file-list="item?.confirmFileList ?? []" />
            <span v-else>{{ '-' }}</span>
          </el-col>
        </el-row>
      </div>
    </el-form>
    <template #footer v-if="actionType !== 'view'">
      <el-button :disabled="loading" @click="closeOpinionDialog">取消</el-button>
      <el-button :disabled="loading || confirmData.every((item) => item.submitFlag)" type="primary" @click="() => confirmOpinionDialog('save')"
        >保存</el-button
      >
      <el-button :disabled="loading || confirmData.every((item) => item.submitFlag)" type="primary" @click="() => confirmOpinionDialog('submit')"
        >保存并提交</el-button
      >
    </template>
  </DefaultDialog>
  <DisagreeExplanation ref="DisagreeExplanationRef" @submit="handleUpdate" />
</template>
<style scoped lang="scss">
.OpinionCard {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  font-size: 15px;
}
</style>
