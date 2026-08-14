<script setup lang="ts">
import { getCaseReviewedListApi, type QuestionVo, submitCaseReviewedListApi } from '@/data/onlineLearningApi/eventManagementApi';
import { defile } from '@/utils/jsencrypt';
import { QUESTION_CONFIG_TYPE } from './QuestionConfigurationList/config';
import { ElMessage, type TabPaneName } from 'element-plus';
import { computed, ref } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CaseQuestionAnswer from '@/views/OnlineLearning/onlineQuiz/components/caseQuestionAnswer.vue';
const { loading, wrapLoading } = useLoading();
const emits = defineEmits(['init']);
const infoDialog = ref(false);
const submitParams = ref<{
  activityManagementId?: string;
  identityId?: string;
  questionScoreList?: { remarkScore?: string | number; id: string; answerDetailsId: string }[];
}>({});

// 视频播放开关
const videoDialog = ref(false);
// 视频播放路径
const videoDialogUrl = ref('');
const activeName = ref<TabPaneName>('');
const CaseQuestionAnswerRef = ref<InstanceType<typeof CaseQuestionAnswer> | null>(null);

const caseList = ref<QuestionVo[]>([]);
const cancel = () => {
  infoDialog.value = false;
  videoDialog.value = false;
  caseList.value = [];
};

const caseReviewedVo = computed(() => {
  return caseList.value?.find((item) => item.activityAnswerDetailsId === activeName.value) ?? { sysActivityStudyQuestionBos: [] };
});
const handleChange = (name: TabPaneName) => {
  activeName.value = name ?? '';
  submitParams.value.questionScoreList = undefined;
  CaseQuestionAnswerRef.value?.clear();
};

const handleCaseScore = debounceFn((data: { remarkScore?: string; id: string; answerDetailsId: string }) => {
  if (data && data.remarkScore?.length) {
    const newData = submitParams.value.questionScoreList?.filter((item) => item.id !== data?.id) ?? [];
    submitParams.value.questionScoreList = [...newData, data];
  } else {
    const oldData = submitParams.value.questionScoreList?.filter((item) => item.id !== data?.id) ?? [];
    submitParams.value.questionScoreList = [...oldData, { ...data }];
  }
}, 500);
const handleSubmit = () => {
  const flag = submitParams.value.questionScoreList?.every((item) => String(item.remarkScore ?? '')?.length > 0);
  if (!flag) return ElMessage.warning('请填写所有评分！');
  wrapLoading(async () => {
    await submitCaseReviewedListApi(submitParams.value).then(() => {
      ElMessage.success('提交成功！');
      cancel();
      emits('init');
    });
  });
};

const handleGetQuestionConfig = (data: QuestionVo) => {
  const list = data.sysActivityStudyQuestionBos.filter((item) => item.questionType === 'SUBJECTIVE_QUESTIONS');
  submitParams.value.questionScoreList = list?.map((item) => ({
    remarkScore: undefined,
    id: item.id ?? '',
    answerDetailsId: item.activityAnswerDetailsId ?? '',
  }));
};

const getQuestionDetail = (id: string, identityId: string) => {
  wrapLoading(async () => {
    if (id) {
      await getCaseReviewedListApi(id, identityId)
        .then((res) => {
          caseList.value = res.data ?? [];
          activeName.value = caseList.value?.[0]?.activityAnswerDetailsId ?? '';
          handleGetQuestionConfig(res?.data?.[0]);
        })
        .catch(() => {
          cancel();
          ElMessage.error('获取数据失败！');
        });
    } else {
      cancel();
    }
  });
};

defineExpose<{
  open: (id: string, identityId: string) => void;
}>({
  open: (id: string, identityId: string) => {
    infoDialog.value = true;
    submitParams.value.identityId = identityId;
    submitParams.value.activityManagementId = id;
    getQuestionDetail(id, identityId);
  },
});
</script>

<template>
  <DrawerDialog
    v-model="infoDialog"
    size="85%"
    :header-class="'myDrawer'"
    style="overflow-x: hidden"
    :show-close="false"
    append-to-body
    destroy-on-close
    @close="cancel">
    <template #header>
      <div class="w-full h-full flex justify-between items-center">
        <div class="text-[16px] flex items-center gap-x-5px" @click="cancel">
          <!-- <el-icon :size="25"><Back /></el-icon> -->
          <img style="width: 24px; height: 24px" src="@/assets/images/backIcon.png" alt="" />
          <span>详情</span>
        </div>
        <div class="customTabs">
          <el-tabs v-model="activeName" @tab-change="handleChange">
            <el-tab-pane
              v-for="(item, index) in caseList"
              :key="item.activityAnswerDetailsId"
              :label="`案例题${index + 1}`"
              :name="item.activityAnswerDetailsId" />
          </el-tabs>
        </div>
        <div><el-button type="primary" :disabled="loading" @click="handleSubmit">提交</el-button></div>
      </div>
    </template>
    <div
      class="my-0 p-50px bg-[#f9f9f9] w-full h-full overflow-y-auto overflow-x-hidden"
      style="border-radius: 10px"
      ref="questionFormRef"
      v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="24" class="pb-10px text-[14px]">
          【{{ QUESTION_CONFIG_TYPE[caseReviewedVo.questionType ?? ''] }}】（{{ caseReviewedVo.score }}分）{{ caseReviewedVo.describetion }}
        </el-col>
      </el-row>
      <el-row>
        <CaseQuestionAnswer
          ref="CaseQuestionAnswerRef"
          :list="caseReviewedVo.sysActivityStudyQuestionBos ?? []"
          :is-score="true"
          @case-score="handleCaseScore"
          readonly />
      </el-row>
    </div>
    <el-dialog
      title="播放视频"
      v-model="videoDialog"
      width="50%"
      destroy-on-close
      :before-close="
        () => {
          videoDialog = false;
          videoDialogUrl = '';
        }
      ">
      <video style="max-height: 500px; width: 100%" controls autoplay :src="defile(videoDialogUrl)" />
    </el-dialog>
  </DrawerDialog>
</template>
<style scoped lang="scss">
.customTabs :deep(.el-tabs__nav-wrap)::after {
  display: none;
}

.customTabs :deep(.el-tabs__active-bar) {
  display: none;
}
:deep(.customTabs) {
  .el-tabs__header {
    margin: 0;
    .el-tabs__nav-wrap {
      display: flex;
      justify-content: center;
      .el-tabs__nav-scroll {
        background: #f2f2f2;
        padding: 0 4px;
        margin: 0;
        border-radius: 5px;
        // margin-bottom: 10px;

        .el-tabs__nav {
          padding: 4px 0;
          .el-tabs__item {
            display: flex;
            justify-content: space-around;
            row-gap: 10px;
            padding: 5px 10px;
            border-radius: 5px;
            height: auto;
            margin: 0 5px;
            font-weight: bold;
            font-family: '楷书';
          }

          .is-active {
            background-color: #fff;
            transition:
              background-color 0.5s ease,
              color 0.5s ease;
          }
        }
      }
    }
  }
}
</style>
