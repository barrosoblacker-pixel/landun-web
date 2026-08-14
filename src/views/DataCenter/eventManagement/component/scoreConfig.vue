<script setup lang="ts">
/**
 * 分值配置
 */
import { watch, ref, computed } from 'vue';
import { SCORE_MAP } from '../constants';
import { QUESTION_ITEM_TYPE } from './QuestionConfigurationList/config';
import { type ActivityConfigVo, type ScoreAllocationSortItem, scoreAllocationApi } from '@/data/onlineLearningApi/eventManagementApi';
import { useLoading } from '@/composables/useLoading';
import { objectToEnum } from '@/utils/utils';
const { loading, wrapLoading } = useLoading();
const configInfoRef = ref();
const props = defineProps<{
  modalValue: ActivityConfigVo;
  activityManagementId: string;
  readOnly: boolean;
  tabActive?: boolean;
  changedActivityTopicId?: string; // 题目数据变更（新增题干、题库选择、试题导入、编辑、删除成功后触发）
}>();

// 竞赛题型，默认只显示 单选题、多选题、判断题
// 如果有返回 主观题、看图题 分值需要给默认值：2分
const originSortTyp = ref<ScoreAllocationSortItem[]>([
  { questionScore: '1', quantity: 1, questionType: 'SINGLE' },
  { questionScore: '2', quantity: 1, questionType: 'MULTIPLE' },
  { questionScore: '1', quantity: 1, questionType: 'JUDGE' },
  // { questionScore: '2', quantity: 1, questionType: 'RESOURCE' },
  // { questionScore: '2', quantity: 1, questionType: 'SUBJECTIVE_QUESTIONS' },
]);
type FormInfoType = {
  activityTopicId: string;
  sortType: ScoreAllocationSortItem[];
  domSortTyp: ScoreAllocationSortItem[];
};
const formInfo = ref<FormInfoType>({
  activityTopicId: '',
  sortType: originSortTyp.value, // 提交或接口返回的数据
  // domSortTyp: originSortTyp.value.filter((item: ScoreAllocationSortItem) => !['RESOURCE', 'SUBJECTIVE_QUESTIONS'].includes(item.questionType ?? '')), // 页面展示的数据 实际上来自于 sortType 但需要过滤
  domSortTyp: originSortTyp.value, // 页面展示的数据 实际上来自于 sortType
});
// 试卷总分
const totalNum = computed(() => {
  return formInfo.value.sortType.reduce((sum, item) => {
    const score = item.questionScore ? Number(item.questionScore) * Number(item.quantity) : 0;
    return sum + score;
  }, 0);
});

const configInfo = ref<ActivityConfigVo>({ ...props.modalValue });
const orginSoActivityScoreAllocations = ref<ScoreAllocationSortItem[]>([]);
const orginActivityTopicId = ref('');

// 更新本地 configInfo
watch(
  () => props.modalValue,
  (newVal) => {
    configInfo.value = { ...newVal };
    configInfoRef.value?.clearValidate();

    // console.log('watch modalValue ===>', configInfo.value );
    // 首先判断 soActivityScoreAllocations 这个对象中是否有值，没有就为空
    if (configInfo.value.soActivityScoreAllocations?.length > 0) {
      // 有就取其中的 activityTopicId 去和 sysActivityTopicManVoList 这个对象里面的id匹配，匹配上回显，没有就为空
      orginSoActivityScoreAllocations.value = configInfo.value.soActivityScoreAllocations;
      orginActivityTopicId.value = configInfo.value.soActivityScoreAllocations?.[0]?.activityTopicId || '';

      if (configInfo.value.sysActivityTopicManVoList.some((item) => item.id === orginActivityTopicId.value)) {
        formInfo.value.activityTopicId = orginActivityTopicId.value;
        handdleActivityTopicIdChange(formInfo.value.activityTopicId, true);
      }
    } else if (configInfo.value.sysActivityTopicManVoList?.length === 1) {
      // 如果只有一套试卷 则直接使用此套试卷
      formInfo.value.activityTopicId = configInfo.value.sysActivityTopicManVoList?.[0]?.id || '';
      handdleActivityTopicIdChange(formInfo.value.activityTopicId, false);
    }
  }
);

// 分值变更时 同步改变源数据 以便在重新拉取配置时保留修改的分值
const handleScoreChange = (questionType: string, newScore: string) => {
  const targetItem = orginSoActivityScoreAllocations.value.find((item) => item.questionType === questionType);
  if (targetItem) {
    targetItem.questionScore = newScore;
  } else {
    orginSoActivityScoreAllocations.value.push({
      questionType,
      questionScore: newScore,
      activityTopicId: formInfo.value.activityTopicId,
      activityManagementId: props.activityManagementId,
      quantity: 1,
    });
  }
};

// 根据 activityTopicId 自动刷新当前试卷的分值配置
watch(
  () => props.changedActivityTopicId,
  (newVal, oldVal) => {
    // 如果是空值（被父组件清空了） 则使用上一次的旧值
    const valToUse = newVal || oldVal;
    if (!valToUse) return;
    if (valToUse === formInfo.value.activityTopicId) {
      // 重新拉取分值配置
      handdleActivityTopicIdChange(valToUse, true);
    }
  }
);

// 重置 formInfo
const resetFormInfo = () => {
  formInfo.value = {
    activityTopicId: '',
    sortType: [...originSortTyp.value],
    domSortTyp: originSortTyp.value.filter(
      (item: ScoreAllocationSortItem) => !['RESOURCE', 'SUBJECTIVE_QUESTIONS'].includes(item.questionType ?? '')
    ),
  };
  configInfoRef.value?.clearValidate();
};

const handdleActivityTopicIdChange = async (val: string, needMatch: boolean) => {
  if (val) {
    wrapLoading(async () => {
      const res = await scoreAllocationApi({ activityTopicId: val, sortType: formInfo.value.sortType });
      const normalizedSortType = (res || []).map(
        (item): ScoreAllocationSortItem => ({
          activityTopicId: item.activityTopicId || val,
          activityManagementId: item.activityManagementId || props.activityManagementId,
          questionScore: setQuestionScore(item, needMatch),
          questionType: item.questionType,
          score: item.score,
          quantity: item.quantity,
        })
      );
      formInfo.value.sortType = normalizedSortType;
      // 过滤出展示项
      // formInfo.value.domSortTyp = normalizedSortType.filter((item) => !['RESOURCE', 'SUBJECTIVE_QUESTIONS'].includes(item.questionType ?? ''));
      formInfo.value.domSortTyp = normalizedSortType;
    });
  } else {
    resetFormInfo();
  }
};
// 在需要匹配时 根据详情中的数据 回显当前题型对应的分数
const setQuestionScore = (item: ScoreAllocationSortItem, needMatch: boolean) => {
  // 单选题、判断题默认1分 其他默认2分
  let score = ['SINGLE', 'JUDGE'].includes(item.questionType || '') ? '1' : '2';
  if (needMatch) {
    const orginItem = orginSoActivityScoreAllocations.value?.find((config) => config.questionType === item.questionType);
    if (orginItem) {
      score = !orginItem?.questionScore ? score : String(orginItem?.questionScore);
    }
  } else {
    score = !item?.questionScore ? score : String(item?.questionScore);
  }
  return score;
};

defineExpose<{
  getFormInfo: () => { sortType: ScoreAllocationSortItem[]; totalNum: number };
  validate: () => boolean;
}>({
  getFormInfo() {
    // 将 domSortTyp 中修改的 questionScore 合并回 sortType
    const domScoreByType = new Map(formInfo.value.domSortTyp.map((item) => [item.questionType ?? '', item.questionScore]));
    const mergedSortType: ScoreAllocationSortItem[] = formInfo.value.sortType.map((item) => {
      let newQuestionScore = domScoreByType.get(item.questionType ?? '') ?? item.questionScore;
      return {
        ...item,
        questionScore: newQuestionScore,
        score: Number(newQuestionScore) * Number(item.quantity),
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
    <div class="questionConfig" v-loading="loading">
      <el-form class="w-full" label-position="top" ref="configInfoRef" :model="formInfo" :disabled="readOnly">
        <el-form-item class="w-full" label="竞赛试题确认" required v-show="configInfo.sysActivityTopicManVoList.length > 1">
          <div class="rowBox">
            <div class="rowBox_rowContent">
              <div>本次竞赛试题采用</div>
              <el-form-item prop="activityTopicId" required :rules="{ required: true, message: '此项为必填项', trigger: 'change' }">
                <el-select
                  v-model="formInfo.activityTopicId"
                  placeholder="请选择"
                  style="width: 200px"
                  clearable
                  @change="(val) => handdleActivityTopicIdChange(val, false)">
                  <el-option v-for="dict in configInfo.sysActivityTopicManVoList" :key="dict.id" :label="dict.questionsName" :value="dict.id ?? ''" />
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="w-full" label="竞赛题型分值设置" required>
          <div class="rowBox">
            <div class="rowBox_total">试卷总分{{ totalNum }}分</div>
            <div class="rowBox_rowContent" v-for="item in formInfo.domSortTyp" :key="item.questionType">
              <div>{{ `${QUESTION_ITEM_TYPE[item.questionType ?? '']}分值` }}</div>
              <el-form-item prop="questionScore">
                <el-select
                  v-model="item.questionScore"
                  placeholder="请选择"
                  style="width: 200px"
                  @change="(val) => handleScoreChange(item.questionType ?? '', val)">
                  <el-option v-for="dict in objectToEnum(SCORE_MAP)" :key="dict.value" :label="dict.label" :value="dict.value" />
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
