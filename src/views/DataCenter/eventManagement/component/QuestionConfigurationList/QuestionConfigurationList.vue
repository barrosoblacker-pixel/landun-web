<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  deleteQuestionApi,
  getQuestionApi,
  getQuestionDetailApi,
  answerCorrectionApi,
  importQuestionTemplateApi,
  type QuestionListVo,
  type QuestionVo,
} from '@/data/onlineLearningApi/eventManagementApi';
import ChangeQuestion from './changeQuestion.vue';
import DetailQuestion from './detailQuestion.vue';
import { QUESTION_CONFIG_TYPE, QUESTION_ITEM_TYPE } from './config';
import QuestionBankSelection from '../QuestionBankSelection.vue';
import type { answerQuestionListItem, QuestionListAnswerItem } from '@/data/onlineLearningApi/eventManagementType';
import { computed, nextTick, onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';

const QuestionBankSelectionRef = ref<InstanceType<typeof QuestionBankSelection> | null>(null);
const ChangeQuestionRef = ref<InstanceType<typeof ChangeQuestion> | null>(null);
const DetailQuestionRef = ref<InstanceType<typeof DetailQuestion> | null>(null);
const importDialogRef = ref<InstanceType<typeof Import> | null>(null);
const questionTableRef = ref();
const { loading, wrapLoading } = useLoading();
const total = ref(0);
const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const questionList = ref<QuestionListVo[]>([]);
const activityVisitable = ref(false);
const selectedQuestion = ref<QuestionListVo | null>(null);
const correctionForm = ref<QuestionVo>({ sysActivityStudyQuestionBos: [] });
const correctionAnswerList = ref<QuestionListAnswerItem[]>([]);
const correctionQuestionTypes = ['SINGLE', 'MULTIPLE', 'JUDGE', 'RESOURCE', 'INDETERMINATE_QUESTIONS', 'CASE_STUDY_QUESTION'];
const Statistic = ref<{
  judgeNum?: number;
  judgeSorce?: number;
  multipleNum?: number;
  multipleSorce?: number;
  resourceNum?: number;
  resourceSorce?: number;
  singleNum?: number;
  singleSorce?: number;
  caseStudyQuestionNumber?: number;
  caseStudyQuestionSorce?: number;
}>({});
const props = defineProps<{ id: string; readOnly: boolean }>();
const emits = defineEmits<{
  (e: 'init', activityTopicId: string): void; // 题目数据变更（新增题干、题库选择、试题导入、编辑、删除成功后触发）
}>();
const handleChangeQuestion = (type: 'add' | 'edit', row?: answerQuestionListItem) => {
  ChangeQuestionRef.value?.open(type, false, row);
};

const getQuestionList = () => {
  wrapLoading(async () => {
    await getQuestionApi({ ...queryParams.value, activityTopicId: props.id }).then((res) => {
      const { sysActivityQuestionVoTableDataInfo: data = [], ...other } = res.data;
      total.value = data?.total;
      questionList.value = data?.rows ?? [];
      Statistic.value = { ...other };
    });
  });
};

// 触发通知 并刷新当前列表
const notifyChangeAndRefresh = () => {
  getQuestionList();
  emits('init', props.id);
};

// 导入的方法
const submitImport = async (formData: FormData) => {
  wrapLoading(async () => {
    formData.append('activityTopicId', props.id);
    await importQuestionTemplateApi(formData).then(() => {
      notifyChangeAndRefresh();
    });
  });
};
// 总分值
// const allCroce = computed(() => {
//   const { judgeSorce = 0, singleSorce = 0, multipleSorce = 0, resourceSorce = 0, caseStudyQuestionSorce = 0 } = Statistic.value;
//   return judgeSorce + singleSorce + multipleSorce + resourceSorce + caseStudyQuestionSorce;
// });

// 题库选择按钮事件
const handleChangeBank = () => {
  QuestionBankSelectionRef.value?.open(props.id);
};

// 题库选择完成后
const handleAfterBankSelection = () => {
  notifyChangeAndRefresh();
};

const handleGetDetail = (row: answerQuestionListItem) => {
  DetailQuestionRef.value?.open(row);
};

const resetCorrection = () => {
  activityVisitable.value = false;
  correctionForm.value = { sysActivityStudyQuestionBos: [] };
  correctionAnswerList.value = [];
};

const handleCancel = () => {
  resetCorrection();
};

const handleQuestionSelectionChange = (selection: QuestionListVo[]) => {
  if (selection.length > 1) {
    const currentRow = selection[selection.length - 1];
    questionTableRef.value?.clearSelection();
    nextTick(() => {
      questionTableRef.value?.toggleRowSelection(currentRow, true);
    });
    selectedQuestion.value = currentRow;
    return;
  }
  selectedQuestion.value = selection[0] ?? null;
};

// 答案纠错只修改客观题的正确答案，主观题没有标准选项答案，始终不可纠错。
const isSubjectiveQuestion = (questionType?: string) => questionType === 'SUBJECTIVE_QUESTIONS' || questionType === '主观题';
const canCorrectQuestion = (questionType?: string) => !isSubjectiveQuestion(questionType) && correctionQuestionTypes.includes(questionType ?? '');
// 多选、看图/视频、不定项选择可以设置多个正确答案；单选、判断只能保留一个正确答案。
const isMultipleCorrectType = (questionType?: string) =>
  questionType === 'MULTIPLE' || questionType === 'RESOURCE' || questionType === 'INDETERMINATE_QUESTIONS';
const isSingleCorrectType = (questionType?: string) => questionType === 'SINGLE' || questionType === 'JUDGE';
const getAnswerValue = (row: QuestionListAnswerItem) => `${row.id ?? row.number ?? ''}`;
const getSingleCorrectValue = (list: QuestionListAnswerItem[] = []) =>
  getAnswerValue(list.find((item) => item.correct) ?? ({} as QuestionListAnswerItem));
// 列表按钮只根据当前选中行的题型放行；案例题内部再按子题过滤主观题。
const selectedQuestionCanCorrect = computed(() => !!selectedQuestion.value && canCorrectQuestion(selectedQuestion.value.questionType));
const correctableCaseQuestions = computed(() =>
  (correctionForm.value.sysActivityStudyQuestionBos ?? []).filter((item) => canCorrectQuestion(item.questionType))
);

const handleAnswerCorrection = () => {
  if (!selectedQuestion.value?.id) {
    ElMessage.warning('请选择一条题目');
    return;
  }
  if (!canCorrectQuestion(selectedQuestion.value.questionType)) {
    ElMessage.warning('当前题型不支持答案纠错');
    return;
  }

  wrapLoading(async () => {
    await getQuestionDetailApi(selectedQuestion.value?.id ?? '').then((res) => {
      correctionForm.value = res.data;
      correctionAnswerList.value = res.data.answer ?? [];
      if (res.data.questionType === 'CASE_STUDY_QUESTION' && !correctableCaseQuestions.value.length) {
        ElMessage.warning('当前案例题没有可纠错的客观题');
        return;
      }
      activityVisitable.value = true;
    });
  });
};

const handleCorrectChange = (row: QuestionListAnswerItem, list: QuestionListAnswerItem[], questionType?: string) => {
  if (isSingleCorrectType(questionType)) {
    const checkedValue = getAnswerValue(row);
    list.forEach((item) => {
      item.correct = getAnswerValue(item) === checkedValue;
    });
  }
};

const validateCorrectionAnswer = (list: QuestionListAnswerItem[] = [], questionType?: string) => {
  const correctCount = list.filter((item) => item.correct).length;
  if (!correctCount) {
    ElMessage.error('请选择正确答案');
    return false;
  }
  if (isSingleCorrectType(questionType) && correctCount !== 1) {
    ElMessage.error('请选择一个正确答案');
    return false;
  }
  return true;
};

const handleSubmitCorrection = () => {
  wrapLoading(async () => {
    if (correctionForm.value.questionType === 'CASE_STUDY_QUESTION') {
      // 案例题只提交客观子题的答案纠错，主观子题不参与正确答案校验。
      const valid = correctableCaseQuestions.value.every((item) =>
        validateCorrectionAnswer((item.answer as QuestionListAnswerItem[]) ?? [], item.questionType)
      );
      if (!valid) return;
    } else if (!validateCorrectionAnswer(correctionAnswerList.value, correctionForm.value.questionType)) {
      return;
    }
    await answerCorrectionApi({
      ...correctionForm.value,
    }).then(() => {
      ElMessage.success('提交成功');
      resetCorrection();
      notifyChangeAndRefresh();
    });
  });
};

const handleQuestionImport = () => {
  importDialogRef.value?.showDialog();
};

const handleDelete = (row: QuestionListVo) => {
  ElMessageBox.confirm('是否确认删除该题目?', '提示', { type: 'warning' }).then(async () => {
    wrapLoading(async () => {
      await deleteQuestionApi([row.id ?? '']).then(() => {
        ElMessage.success('删除成功');
        notifyChangeAndRefresh();
      });
    });
  });
};

// 导入
// const templateObj = ref({
//   title: '活动试题导入模板.xlsx',
//   url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xQmcRMIUCG+YfU7doUJHeNz33CWUrRL4tHmj+2ZrdUoZ/huNxGU2fYJSx2V8R1ZYEXh8QtPoRdaSQSutYecTIjdU4f061PrTiTFqMMbVvfGhCTfWD8xJzTEKgs20xUf+2/540Eh//7YmhTuOeySP2I1CADF03x0YS0XnO7YcRVpi7Pl3CLQQyKDcgQf9PWVtg==',
// });
const templateObj = ref([
  {
    title: '活动试题导入模板.xlsx',
    url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xQmcRMIUCG+YfU7doUJHeNz33CWUrRL4tHmj+2ZrdUoZ/huNxGU2fYJSx2V8R1ZYEXh8QtPoRdaSQSutYecTIjdU4f061PrTiTFqMMbVvfGhCTfWD8xJzTEKgs20xUf+2/540Eh//7YmhTuOeySP2I1CADF03x0YS0XnO7YcRVpi7Pl3CLQQyKDcgQf9PWVtg==',
  },
  {
    title: '活动试题导入模板2.xlsx',
    url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xQmcRMIUCG+YfU7doUJHeNz33CWUrRL4tHmj+2ZrdUoZ/huNxGU2fYJSx2V8R1ZYEXh8QtPoRdaSQSutYecTIjdU4f061PrTiTFqMMbVvfGhCTfWD8xJzTEKgs20xUf+2/540Eh//7YmhTuOeySP2I1CADF03x0YS0XnO7YcRVpi7Pl3CLQQyKDcgQf9PWVtg==',
  },
]);

onMounted(() => {
  getQuestionList();
});
</script>
<template>
  <DefaultDialog title="答案纠错" width="40vw" v-model="activityVisitable" destroy-on-close :before-close="handleCancel">
    <div class="correction-dialog-content">
      <el-form :model="correctionForm" v-loading="loading" label-position="top">
        <div class="correction-question mb-16px">
          【{{ QUESTION_CONFIG_TYPE[correctionForm.questionType ?? ''] ?? '-' }}】{{ correctionForm.describetion ?? '-' }}
        </div>
        <el-form-item v-if="correctionForm.questionType !== 'CASE_STUDY_QUESTION'" required label="答案纠错">
          <el-table :data="correctionAnswerList" class="w-full">
            <el-table-column label="选项" width="100" align="center" prop="number" />
            <el-table-column label="选项内容" align="center" prop="content">
              <template #default="{ row }">
                {{ row.content ?? '-' }}
              </template>
            </el-table-column>
            <el-table-column label="正确答案" width="120" align="center" prop="correct">
              <template #default="{ row }">
                <el-checkbox v-if="isMultipleCorrectType(correctionForm.questionType)" v-model="row.correct" />
                <el-radio
                  v-else-if="isSingleCorrectType(correctionForm.questionType)"
                  :model-value="getSingleCorrectValue(correctionAnswerList)"
                  :value="getAnswerValue(row)"
                  @change="() => handleCorrectChange(row, correctionAnswerList, correctionForm.questionType)"
                  >是</el-radio
                >
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <template v-else>
          <el-form-item required label="答案纠错">
            <div class="w-full">
              <div v-for="(question, index) in correctableCaseQuestions" :key="question.id ?? index" class="case-correction-item">
                <div class="correction-question mb-10px">
                  【{{ QUESTION_ITEM_TYPE[question.questionType ?? ''] ?? '-' }}】{{ question.describetion ?? '-' }}
                </div>
                <el-table :data="(question.answer as QuestionListAnswerItem[]) ?? []" class="w-full mb-16px">
                  <el-table-column label="选项" width="100" align="center" prop="number" />
                  <el-table-column label="选项内容" align="center" prop="content">
                    <template #default="{ row }">
                      {{ row.content ?? '-' }}
                    </template>
                  </el-table-column>
                  <el-table-column label="正确答案" width="120" align="center" prop="correct">
                    <template #default="{ row }">
                      <el-checkbox v-if="isMultipleCorrectType(question.questionType)" v-model="row.correct" />
                      <el-radio
                        v-else-if="isSingleCorrectType(question.questionType)"
                        :model-value="getSingleCorrectValue((question.answer as QuestionListAnswerItem[]) ?? [])"
                        :value="getAnswerValue(row)"
                        @change="() => handleCorrectChange(row, (question.answer as QuestionListAnswerItem[]) ?? [], question.questionType)"
                        >是</el-radio
                      >
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-form-item>
        </template>
      </el-form>
    </div>
    <template #footer>
      <div class="flex justify-center pb-20px gap-10px">
        <el-button :disabled="loading" @click="handleCancel">取消</el-button>
        <el-button :disabled="loading" type="primary" @click="handleSubmitCorrection">提交</el-button>
      </div>
    </template>
  </DefaultDialog>
  <div class="w-full h-full flex-1 flex flex-col overflow-hidden pb-12px">
    <div class="mb-10px" v-if="!readOnly">
      <el-button type="primary" @click="() => handleChangeQuestion('add')">新增题干</el-button>
      <el-button type="primary" plain @click="handleChangeBank">题库选择</el-button>
      <el-button type="primary" plain @click="handleQuestionImport">试题导入</el-button>
      <!-- <span class="text-[#919191] text-[13px] ml-10px">{{
        `总分值${allCroce ?? 0}分, 单选题共${Statistic?.singleNum ?? 0}题占比${Statistic?.singleSorce ?? 0}分, 判断题${Statistic.judgeNum ?? 0}题占比${
          Statistic.judgeSorce ?? 0
        }分, 多选题${Statistic.multipleNum ?? 0}题占比${Statistic.multipleSorce ?? 0}分, 看图/视频答题${Statistic.resourceNum ?? 0}题占比${Statistic.resourceSorce ?? 0}分;案例题共${Statistic?.caseStudyQuestionNumber ?? 0}题,占比${Statistic?.caseStudyQuestionSorce ?? 0}分;`
      }}</span> -->
      <span class="text-[#919191] text-[13px] ml-10px">{{
        `单选题共${Statistic?.singleNum ?? 0}题, 判断题${Statistic.judgeNum ?? 0}题, 多选题${Statistic.multipleNum ?? 0}题, 看图/视频答题${Statistic.resourceNum ?? 0}题;案例题共${Statistic?.caseStudyQuestionNumber ?? 0}题;`
      }}</span>
    </div>
    <!-- 答案纠错 选择题目后启用，仅活动进行中、结束功能可用 不支持批量操作 只能选选择一个-->
    <el-button v-if="readOnly" type="primary" class="w-80px mb-10px" plain :disabled="!selectedQuestionCanCorrect" @click="handleAnswerCorrection"
      >答案纠错</el-button
    >
    <el-table
      ref="questionTableRef"
      class="flex-table w-full flex-1"
      :data="questionList"
      v-loading="loading"
      @selection-change="handleQuestionSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column type="index" align="center" label="序号" width="60" />
      <el-table-column prop="describetion" label="题干" align="center">
        <template #default="{ row }">
          <el-tooltip :content="row.describetion ?? ''" placement="top">
            <span class="truncate px-24px">{{ row.describetion ?? '-' }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column prop="questionType" label="类型" align="center">
        <template #default="{ row }">
          {{ QUESTION_CONFIG_TYPE[row.questionType] ?? QUESTION_ITEM_TYPE[row.questionType] ?? '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column prop="score" label="分值" align="center">
        <template #default="{ row }">
          {{ row.score ?? '-' }}
        </template>
      </el-table-column> -->
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button v-if="!readOnly" type="primary" link @click="() => handleChangeQuestion('edit', row)">编辑</el-button>
          <el-button type="primary" link @click="() => handleGetDetail(row)">详情</el-button>
          <el-button v-if="!readOnly" type="danger" link @click="() => handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNumber"
      v-model:limit="queryParams.pageSize"
      @change="() => getQuestionList()" />
    <ChangeQuestion ref="ChangeQuestionRef" @init="notifyChangeAndRefresh" :id="props.id" :is-case="false" />
    <DetailQuestion ref="DetailQuestionRef" />
    <QuestionBankSelection ref="QuestionBankSelectionRef" @getDataList="handleAfterBankSelection" />
    <Import ref="importDialogRef" title="试题导入" :templateObj="templateObj" @submit="submitImport" />
  </div>
</template>
<style scoped lang="scss">
.correction-dialog-content {
  max-height: calc(80vh - 140px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 8px;
}

:deep(.flex-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
  .el-table__inner-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
    &::before {
      display: none;
    }
  }
  .el-table__body-wrapper {
    flex: 1;
    overflow-y: auto;
  }
}
</style>
