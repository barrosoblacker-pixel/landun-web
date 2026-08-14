<script setup lang="ts">
/**
 * 题型分配
 * 原 知识竞赛-分值配置
 */
import { watch, ref, computed } from 'vue';
import { SCORE_MAP, NUM_QUE_MAP } from '../constants';
import { QUESTION_ITEM_TYPE } from './QuestionConfigurationList/config';
import {
  type ActivityConfigVo,
  type ScoreAllocationSortItem,
  // scoreAllocationApi
} from '@/data/onlineLearningApi/eventManagementApi';
import { objectToEnum } from '@/utils/utils';
const configInfoRef = ref();
const props = defineProps<{
  modalValue: ActivityConfigVo;
  activityManagementId: string;
  readOnly: boolean;
  tabActive?: boolean;
}>();

// 竞赛题型，默认只显示 单选题、多选题、判断题
// 如果有返回 主观题、看图题 分值需要给默认值：2分
const originSortTyp = ref<ScoreAllocationSortItem[]>([
  { questionScore: '1', numberQuestions: '40', questionType: 'SINGLE' },
  { questionScore: '2', numberQuestions: '20', questionType: 'MULTIPLE' },
  { questionScore: '1', numberQuestions: '20', questionType: 'JUDGE' },
  // { questionScore: '2', numberQuestions: 1, questionType: 'RESOURCE' },
  // { questionScore: '2', numberQuestions: 1, questionType: 'SUBJECTIVE_QUESTIONS' },
]);
type FormInfoType = {
  sortType: ScoreAllocationSortItem[];
  domSortTyp: ScoreAllocationSortItem[];
};
const formInfo = ref<FormInfoType>({
  sortType: originSortTyp.value, // 提交或接口返回的数据
  domSortTyp: originSortTyp.value, // 页面展示的数据 实际上来自于 sortType
});
// 试卷总分
const totalNum = computed(() => {
  return formInfo.value.sortType.reduce((sum, item) => {
    const score = item.questionScore ? Number(item.questionScore) * Number(item.numberQuestions) : 0;
    return sum + score;
  }, 0);
});

const configInfo = ref<ActivityConfigVo>({ ...props.modalValue });

// 更新本地 configInfo
watch(
  () => props.modalValue,
  (newVal) => {
    configInfo.value = { ...newVal };
    configInfoRef.value?.clearValidate();
    if (configInfo.value.soActivityScoreAllocations?.length > 0) {
      let newSortTyp = configInfo.value.soActivityScoreAllocations.map((item) => {
        return {
          questionScore: String(item.questionScore),
          numberQuestions: String(item.numberQuestions),
          questionType: item.questionType,
        };
      });
      formInfo.value = {
        sortType: [...newSortTyp],
        domSortTyp: newSortTyp.filter((item: ScoreAllocationSortItem) => !['RESOURCE', 'SUBJECTIVE_QUESTIONS'].includes(item.questionType ?? '')),
      };
    } else {
      resetFormInfo();
    }
  }
);

// 重置 formInfo
const resetFormInfo = () => {
  formInfo.value = {
    sortType: [...originSortTyp.value],
    domSortTyp: originSortTyp.value.filter(
      (item: ScoreAllocationSortItem) => !['RESOURCE', 'SUBJECTIVE_QUESTIONS'].includes(item.questionType ?? '')
    ),
  };
  configInfoRef.value?.clearValidate();
};

defineExpose<{
  getFormInfo: () => { sortType: ScoreAllocationSortItem[]; totalNum: number };
  validate: () => boolean;
}>({
  getFormInfo() {
    // 将 domSortTyp 中修改的 questionScore 合并回 sortType
    const domScoreByType = new Map(formInfo.value.domSortTyp.map((item) => [item.questionType ?? '', item.questionScore]));
    const domNumberQuestionsByType = new Map(formInfo.value.domSortTyp.map((item) => [item.questionType ?? '', item.numberQuestions]));
    const mergedSortType: ScoreAllocationSortItem[] = formInfo.value.sortType.map((item) => {
      let newQuestionScore = domScoreByType.get(item.questionType ?? '') ?? item.questionScore;
      let newNumberQuestions = domNumberQuestionsByType.get(item.questionType ?? '') ?? item.numberQuestions;
      return {
        ...item,
        activityManagementId: configInfo.value.sysActivityManagementVo.id,
        numberQuestions: newNumberQuestions,
        questionScore: newQuestionScore,
        score: Number(newQuestionScore) * Number(item.numberQuestions),
      };
    });
    return {
      sortType: mergedSortType,
      totalNum: totalNum.value,
    };
  },
  validate: () => {
    return configInfoRef.value.validate();
  },
});
</script>
<template>
  <div class="overflow-auto w-full h-full">
    <div class="questionConfig">
      <div class="title-box">系统会根据当前题型设置规则结合当前题库自动生成定期考核试卷！</div>
      <el-form class="w-full" label-position="top" ref="configInfoRef" :model="formInfo" :disabled="readOnly">
        <el-form-item class="w-full" label="试卷题型分值设置" required>
          <div class="rowBox">
            <div class="rowBox_total">试卷总分{{ totalNum }}分</div>
            <div class="rowBox_rowContent" v-for="item in formInfo.domSortTyp" :key="item.questionType">
              <div>{{ `${QUESTION_ITEM_TYPE[item.questionType ?? '']}分值` }}</div>
              <el-form-item prop="questionScore">
                <el-select v-model="item.questionScore" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(SCORE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="题量设置" required>
          <div class="rowBox">
            <div class="rowBox_rowContent" v-for="item in formInfo.domSortTyp" :key="item.questionType">
              <div>{{ `${QUESTION_ITEM_TYPE[item.questionType ?? '']}题型数量` }}</div>
              <el-form-item prop="numberQuestions">
                <el-select v-model="item.numberQuestions" placeholder="请选择" style="width: 200px">
                  <el-option v-for="dict in objectToEnum(NUM_QUE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped lang="scss">
.questionConfig {
  .title-box {
    color: #409eff;
  }

  width: 60%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  .rowBox {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      font-size: 16px;
    }
    &_total {
      position: absolute;
      top: -34px;
      right: 0;
      color: #606266;
    }
    &_rowContent {
      display: flex;
      justify-content: space-between;
      border: 1px solid #e8e8e8;
      padding: 12px;
      border-radius: 6px;
      align-items: center;
    }
  }
}
</style>
