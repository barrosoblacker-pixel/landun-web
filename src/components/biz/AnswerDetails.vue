<template>
  <!-- 答题详情 -->
  <DefaultDialog v-model="visible" width="20vw" :show-close="false" class="answerDetails-dialog" destroy-on-close @close="handleClose">
    <!-- 自定义关闭按钮 -->
    <div class="custom-close" @click="handleClose">
      <span class="iconfont">×</span>
    </div>
    <!-- 头像 -->
    <div class="result-container">
      <div class="top-decoration">
        <div class="avatar-box">
          <el-avatar style="width: 100%; height: 100%" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" />
        </div>
      </div>

      <div class="score-section">
        <div class="score-number">{{ detailInfo.result || 0 }}</div>
        <div class="score-label">本次答题得分</div>
      </div>

      <div class="stats-grid">
        <!-- 答题耗时 -->
        <div class="stat-item time-box">
          <div class="stat-value">
            <span v-if="timeLog.minutes">{{ timeLog.minutes }}:</span>
            <span>{{ timeLog.seconds }}</span>
          </div>
          <div class="stat-label">答题耗时</div>
        </div>

        <!-- 答对题数 -->
        <div class="stat-item correct-box">
          <div class="stat-value">{{ detailInfo.correctNum || 0 }}</div>
          <div class="stat-label">答对</div>
        </div>

        <!-- 答错题数  -->
        <div class="stat-item wrong-box" :class="{ clickable: wrongQuestions.length > 0 }" @click="goWrongQuestionPage">
          <div class="stat-value">{{ wrongQuestions.length || 0 }}</div>
          <div class="stat-label">答错</div>
        </div>

        <!-- 奖励蓝盾币 -->
        <div class="stat-item reward-box" v-if="detailInfo.blueCoinType">
          <div class="stat-value">
            {{ detailInfo.blueShieldNum || 0 }}
          </div>
          <div class="stat-label">奖励蓝盾币</div>
        </div>
      </div>
    </div>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { defile } from '@/utils/jsencrypt';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';

import { compareArrays, convertToTimestamp } from '@/utils/utils.ts';
import dayjs from 'dayjs';
import { queryQuestionPracticeDetail } from '@/data/onlineLearningApi/onlineQuizApi.ts';
import { questionTopDetail, regularlyDetailsInfo, getStudyPersonalAnswerDetailApi } from '@/data/onlineLearningApi/eventManagementApi.ts';

// Store

const { userAccount } = storeToRefs(useUserStore());
import defaultBgUrl from '@/assets/images/loginBackground.png?url';

const props = defineProps({
  dataId: String,
  type: String,
});
const emit = defineEmits(['update:modelValue', 'close']);

const visible = ref(false);
const currentDataId = ref('');
const detailType = ref(null);

const detailInfo = ref({});
const questionsList = ref([]);
const timeLog = ref({ minutes: '0', seconds: '0' });
const wrongQuestions = ref([]);

const getQuestionAnswerType = (question) => {
  const correctAnswerList = (question?.answer || []).filter((item) => item.correct).map((item) => (item.number || '').toUpperCase());
  const selectedAnswerList = (question?.answer || []).filter((item) => item.selected).map((item) => (item.number || '').toUpperCase());

  question.userAnswer = {
    correct: correctAnswerList,
    selected: selectedAnswerList,
  };

  // 后端所有 selected 都为 false 时表示用户未作答，按答错处理
  if (correctAnswerList.length > 0 && selectedAnswerList.length === 0) return 2;
  return compareArrays(correctAnswerList, selectedAnswerList);
};

const createCaseAnswerType = (question, type) => {
  if (!question.sysActivityStudyQuestionBos) return type === 'type' ? 0 : [];
  let arr = question.sysActivityStudyQuestionBos.filter((item) => item.questionType !== 'SUBJECTIVE_QUESTIONS');
  let arr2 = arr.map((obj) => {
    if (obj.questionType === 'SUBJECTIVE_QUESTIONS') {
      obj.answerType = obj.remark ? 1 : 0;
    } else {
      obj.answerType = getQuestionAnswerType(obj);
    }
    return { ...obj };
  });
  if (type === 'type') return getAnswerTypeStatus(arr2);
  return arr2;
};

const getAnswerTypeStatus = (arr) => {
  if (!Array.isArray(arr) || arr.length === 0) return 0;
  let hasType2 = false;
  let allType0 = true;
  for (let item of arr) {
    const type = item.answerType;
    if (type === undefined) continue;
    if (type === 2) hasType2 = true;
    if (type !== 0) allType0 = false;
  }
  if (hasType2) return 2;
  if (allType0) return 0;
  return 1;
};

const creatQuestionList = (questions) => {
  if (!questions) {
    questionsList.value = [];
    wrongQuestions.value = [];
    return;
  }

  questionsList.value = questions.map((obj) => {
    if (obj.questionType === 'CASE_STUDY_QUESTION') {
      obj.sysActivityStudyQuestionBos = createCaseAnswerType(obj, 'obj');
      obj.answerType = createCaseAnswerType(obj, 'type');
    } else {
      obj.answerType = getQuestionAnswerType(obj);
    }
    return obj;
  });

  wrongQuestions.value = questionsList.value.filter((item) => item.answerType === 2);
};

const getQuestionKey = (item = {}) => String(item.questionId || item.id || item.soQuestionId || item.questionBankId || item.activityTopicId || '');

const getAnswerCardList = (res = {}) => (Array.isArray(res?.data?.answerCard) ? res.data.answerCard : []);

const getSelectedNumbers = (card = {}) => {
  const numbers = card.number || card.numbers || card.answer || card.answers;
  return (Array.isArray(numbers) ? numbers : numbers ? [numbers] : []).map((item) => String(item).toUpperCase());
};

const syncAnswerSelected = (question, selectedNumbers) => {
  if (!Array.isArray(question.answer)) return question;
  const selectedSet = new Set(selectedNumbers);
  question.answer = question.answer.map((option) => ({
    ...option,
    selected: selectedSet.has(String(option.number || '').toUpperCase()),
  }));
  return question;
};

const syncCaseAnswerSelected = (question, cardList) => {
  const children = question.sysActivityStudyQuestionBos || question.questionStudyQuestionBos || [];
  if (!Array.isArray(children) || !children.length) return question;

  const cardMap = new Map(cardList.map((card) => [getQuestionKey(card), card]));
  question.sysActivityStudyQuestionBos = children.map((child) => {
    const card = cardMap.get(getQuestionKey(child));
    return card ? syncAnswerSelected({ ...child }, getSelectedNumbers(card)) : child;
  });
  return question;
};

const normalizeStudyMaterialsQuestion = (question = {}, card = {}) => {
  const nextQuestion = {
    ...question,
    questionType: question.questionType || question.type,
    describetion: question.describetion || question.description || question.title,
  };
  const answerCard = Array.isArray(card?.answerCard) ? card.answerCard : [];

  if (nextQuestion.questionType === 'CASE_STUDY_QUESTION') return syncCaseAnswerSelected(nextQuestion, answerCard);
  return syncAnswerSelected(nextQuestion, answerCard.length ? getSelectedNumbers(answerCard[0]) : getSelectedNumbers(card));
};

const createStudyMaterialsQuestionList = (res, questions = []) => {
  const answerCardList = getAnswerCardList(res);
  if (!answerCardList.length) return questions.map((item) => normalizeStudyMaterialsQuestion(item));

  const questionMap = new Map();
  questions.forEach((question) => {
    const key = getQuestionKey(question);
    if (key) questionMap.set(key, question);
  });

  const usedKeys = new Set();
  const orderedQuestions = answerCardList
    .map((card) => {
      const key = getQuestionKey(card);
      const question = questionMap.get(key);
      if (!question) return null;
      usedKeys.add(key);
      return normalizeStudyMaterialsQuestion(question, card);
    })
    .filter(Boolean);

  const restQuestions = questions.filter((question) => !usedKeys.has(getQuestionKey(question))).map((item) => normalizeStudyMaterialsQuestion(item));
  return [...orderedQuestions, ...restQuestions];
};

const createDetailInfo = (res, questions) => {
  detailInfo.value = res?.data || {};
  creatQuestionList(questions);

  let { startTime, endTime } = res.data || {};
  if (!startTime || !endTime) {
    timeLog.value = { minutes: '0', seconds: '0' };
    return;
  }

  const start = startTime ? dayjs(startTime).valueOf() : 0;
  const end = endTime ? dayjs(endTime).valueOf() : 0;
  let differenceMs = 0;

  if (detailType.value === 'activity') {
    differenceMs = convertToTimestamp(endTime) - convertToTimestamp(startTime);
  } else {
    differenceMs = end - start;
  }

  const minutes = Math.floor(differenceMs / 60000);
  const seconds = Math.floor((differenceMs % 60000) / 1000);

  timeLog.value = {
    minutes: String(minutes),
    seconds: String(seconds).padStart(2, '0'),
  };
};

const createStudyMaterialsInfo = (res, questions) => {
  detailInfo.value = res?.data || {};
  if (questions && Array.isArray(questions)) {
    creatQuestionList(createStudyMaterialsQuestionList(res, questions));
  } else {
    questionsList.value = [];
    wrongQuestions.value = [];
  }
  let { startTime, endTime } = res?.data || {};
  if (!startTime || !endTime) {
    timeLog.value = { minutes: '0', seconds: '0' };
    return;
  }
  const start = dayjs(startTime).valueOf();
  const end = dayjs(endTime).valueOf();
  let differenceMs = start && end ? end - start : 0;
  if (differenceMs < 0) differenceMs = 0;

  const minutes = Math.floor(differenceMs / 60000);
  const seconds = Math.floor((differenceMs % 60000) / 1000);
  timeLog.value = {
    minutes: String(minutes),
    seconds: String(seconds).padStart(2, '0'),
  };
};

// 获取答题详情
const getAnswerDetail = async ({ dataId, type }) => {
  if (!dataId) return;
  try {
    detailType.value = type || 'detail';
    let res;
    if (type === 'activity') {
      // 竞赛
      res = await questionTopDetail(dataId);
      createDetailInfo(res, res?.data?.sysActivityQuestionVos || []);
    } else if (type == 'assessment') {
      //定期考核答题详情
      res = await regularlyDetailsInfo(dataId);
      createDetailInfo(res, res?.data?.soQuestionVos || []);
    } else if (type === 'studyMaterials') {
      res = await getStudyPersonalAnswerDetailApi(dataId);
      createStudyMaterialsInfo(res, res?.data?.soQuestionVos);
    } else {
      // 模拟考试、专项练习
      res = await queryQuestionPracticeDetail(dataId);
      createDetailInfo(res, res?.data?.questions || []);
    }
  } catch (error) {
    console.error('获取答题详情失败:', error);
  }
};

const goWrongQuestionPage = () => {
  if (wrongQuestions.value.length > 0) {
    console.log('跳转错题页，数据:', wrongQuestions.value);
    // example: router.push({ name: 'WrongQuestions', query: { ... } })
  }
};

const handleClose = () => {
  visible.value = false;
  emit('update:modelValue', false);
  emit('close');
};

defineExpose({
  open: (params = {}) => {
    currentDataId.value = params.dataId || props.dataId;
    detailType.value = params.type || props.type;
    visible.value = true;
    getAnswerDetail({ dataId: currentDataId.value, type: detailType.value });
  },
});

// // 监听 props 变化自动打开（可选）
// watch(
//   () => props.dataId,
//   (newVal) => {
//     if (newVal && visible.value) {
//       getAnswerDetail({ dataId: newVal, type: detailType.value });
//     }
//   }
// );
</script>

<style scoped lang="scss">
.answerDetails-dialog {
  :deep(.el-dialog__header) {
    padding: 0;
    display: none;
    background-color: transparent !important;
  }
  :deep(.el-dialog__body) {
    padding: 0;
    overflow: visible;
    width: 200px !important;
  }
  :deep(.el-dialog) {
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
    background: transparent;
  }
}

.result-container {
  background: #ffffff;
  border-radius: 16px;
  padding: 30px 20px 20px;
  position: relative;
  text-align: center;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 自定义关闭按钮 */
.custom-close {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 24px;
  height: 24px;
  cursor: pointer;
  z-index: 10;
  color: #999;
  font-size: 20px;
  line-height: 24px;
  &:hover {
    color: #333;
  }
}

.top-decoration {
  position: relative;
  height: 140px;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  margin-bottom: 10px;
  background-image: url('@/assets/icons/starsWrapper.svg');
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;

  /* 头像 */
  .avatar-box {
    position: relative;
    z-index: 2;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    border: 4px solid #fff;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    background: #f5f5f5;

    .user-avatar {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

/* 分数区域 */
.score-section {
  margin-bottom: 25px;

  .score-number {
    font-size: 48px;
    font-weight: 600;
    color: #333;
    line-height: 1.2;
    letter-spacing: -1px;
  }

  .score-label {
    font-size: 14px;
    color: #999;
    margin-top: 4px;
  }
}

/* 统计网格 (2x2) */
.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 10px;

  .stat-item {
    height: 70px;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    transition: transform 0.2s;

    .stat-value {
      font-size: 20px;
      font-weight: 700;
      color: #333;
      margin-bottom: 4px;

      span {
        font-size: 16px;
        font-weight: normal;
      }
    }

    .stat-label {
      font-size: 12px;
      color: #666;
    }

    &.clickable {
      // cursor: pointer;
      &:active {
        transform: scale(0.98);
      }
    }
  }

  /* 颜色定义 - 严格对应图片 */
  .time-box {
    background-color: #fff7ea; /* 米黄色 */
    .stat-value {
      color: #d68e00;
    }
  }

  .correct-box {
    background-color: #e3f3ff; /* 浅蓝色 */
    .stat-value {
      color: #1890ff;
    }
  }

  .wrong-box {
    background-color: #ffe9e9; /* 粉红色 */
    .stat-value {
      color: #ff4d4f;
    }
  }

  .reward-box {
    background-color: #fffbe6; /* 淡黄色 (接近图片右下角) */
    .stat-value {
      color: #faad14;
    }

    /* 模拟图片中奖励格子右上角的黄色小标签 "60" */
    .corner-tag {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #ffd700;
      color: #fff;
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 10px;
      font-weight: bold;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
  }
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.5) rotate(0deg);
  }
  100% {
    opacity: 1;
    /* 最终旋转角度在 style 中定义 */
  }
}
</style>
