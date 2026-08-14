<template>
  <DefaultDialog destroy-on-close center v-model="dialogVisible" width="500px" :before-close="cancel">
    <template #header>
      <div style="text-align: left">{{ ANSWER_TYPE[practiceType] }}</div>
    </template>
    <div v-loading="loading">
      <div v-if="practiceType === 'SPECIAL'" style="margin: 0 0 15px">
        <div style="margin-bottom: 6px"><span style="color: red">*</span>{{ '选择题库' }}</div>
        <el-tree-select
          v-model="questionBank"
          node-key="id"
          placeholder="选择题库类型"
          multiple
          show-checkbox
          @check-change="handleChange"
          :data="treeData"
          default-expand-all
          :expand-on-click-node="false"
          :props="{ label: 'fileName', children: 'children' }" />
      </div>
      <!-- <div v-if="(practiceType === 'SPECIAL' && questionBank) || practiceType === 'FREE'" class="config_box">
        <div><span style="color: red">*</span>{{ '设置题数' }}</div>
        <div v-for="(config, index) in questionConfigs" :key="config.id" class="question-row">
          <el-select v-model="config.type" placeholder="选择题目类型" @change="() => (config.count = undefined)">
            <el-option
              v-for="item in objectToEnum(ANSWER_QUESTION_TYPE)"
              :disabled="questionConfigs.some((questionType) => questionType.type === item.value)"
              :label="item.label"
              :value="String(item.value).toLocaleLowerCase()"
              :key="item.value"></el-option>
          </el-select>
          <el-input
            type="number"
            v-model="config.count"
            :min="0"
            :max="config?.type ? questionNum[config?.type] : 0"
            placeholder="题目数量"
            :disabled="!config.type" />
          <el-button class="delButton" :icon="Close" type="danger" circle @click="removeConfig(index)" />
        </div>
        <el-button type="primary" plain style="border: 1px dashed; width: 100%; margin-bottom: 20px" @click="addConfig">{{ '添加' }}</el-button>
      </div> -->
    </div>
    <template #footer v-if="!loading">
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup lang="ts">
// import { madeUUIDidem, objectToEnum } from '@/utils/utils';
import type {
  // questionConfig,
  QuestionNumEnum,
} from '@/data/onlineLearningApi/eventManagementType';
import useOnlineQuizStore from '@/store/onlineQuiz';
import { queryQuestionNum } from '@/data/onlineLearningApi/onlineQuizApi';
import { questionBankQueryActivityList, type QuestionBankVo } from '@/data/onlineLearningApi/eventManagementApi';
import { ANSWER_TYPE } from '../index.config';
// import { ANSWER_QUESTION_OPTION, ANSWER_QUESTION_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { useLoading } from '@/composables/useLoading';
import {
  computed,
  // h,
  ref,
  nextTick,
} from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// import { Close } from '@element-plus/icons-vue';
const OnlineQuizStore = useOnlineQuizStore();
const { loading, wrapLoading } = useLoading();
const { updateDrawerOpen, updateActionType, updateParams, updateTitle } = OnlineQuizStore;
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const { projectId, sectionId } = storeToRefs(useSectionStore());
import { useUserStore } from '@/store/userStore';
const { userAccount, userIdentity } = storeToRefs(useUserStore());
// 控制弹窗显示
const dialogVisible = ref(false);
// 选择题库
const questionBank = ref<Array<string>>();
// 弹窗类型
const practiceType = ref('');
// 题库类型枚举
const directoryEnum = ref<QuestionBankVo[]>([]);
// 题量校验上限
const questionNum = ref<QuestionNumEnum>({});

// 默认一行
// const questionConfigs = ref<Array<questionConfig>>([{ id: madeUUIDidem(), type: undefined, count: undefined }]);
// 添加一行
// const addConfig = () => {
//   questionConfigs.value.push({
//     id: madeUUIDidem(), // 唯一 ID
//     type: undefined,
//     count: undefined,
//   });
// };

// 移除一行
// const removeConfig = (index: number) => {
//   questionConfigs.value.splice(index, 1);
// };

const treeData = computed(() => {
  function disableThirdLevel(node: QuestionBankVo, level = 1) {
    if (level == 1 || node.remarkFlag) {
      // 第一级菜单禁用
      node.disabled = true;
    }
    if (node.children && node.children.length) {
      node.children.forEach((child: QuestionBankVo) => disableThirdLevel(child, level + 1));
    } else {
      node.children = [];
    }
    return node;
  }
  const data = JSON.parse(JSON.stringify(directoryEnum.value));
  return data.map((item: QuestionBankVo) => disableThirdLevel(item));
});

// 题库选择操作
const handleChange = async () => {
  nextTick(() => {
    wrapLoading(async () => {
      // const data = JSON.parse(JSON.stringify(questionConfigs.value));
      // questionConfigs.value = data.map((item: questionConfig) => ({ id: item?.id, type: item.type, count: undefined }));
      await queryQuestionNum({
        storeId: questionBank.value?.length ? questionBank.value.join(',') : '',
        practiceType: 'SPECIAL',
      }).then((res) => {
        questionNum.value = res?.data || {};
      });
    });
  });
};

// 确认操作
const confirm = () => {
  if (!Object.keys(questionNum.value).length) {
    return ElMessage.error('当前题库没有题目');
  } else {
    if (practiceType.value === 'SPECIAL' && !questionBank.value) return ElMessage.warning('请选择题库');
    // if (!questionConfigs.value.length) return ElMessage.warning('请添加练习题目');
    // if (!questionConfigs.value?.every((item) => item?.count && String(item?.count) !== '0' && item?.type))
    //   return ElMessage.warning('请完善选择练习题目类型');
    // const errorList = questionConfigs.value.reduce((acc: Array<{ type: keyof typeof ANSWER_QUESTION_OPTION; maxNum: number }>, prev) => {
    //   if (prev.type && !Number.isNaN(questionNum.value?.[prev.type])) {
    //     if (!Number.isNaN(prev.count) && Number(prev.count ?? 0) > (questionNum.value?.[prev.type] ?? 0))
    //       acc.push({ type: prev.type, maxNum: questionNum.value[prev.type] ?? 0 });
    //   }
    //   return acc;
    // }, []);
    // if (errorList.length)
    //   return ElMessage.warning(
    //     h(
    //       'div',
    //       errorList.map((item) => h('p', { style: { color: '#FF8F3E' } }, `${ANSWER_QUESTION_OPTION[item.type]}超出最大题量${item.maxNum}题`))
    //     )
    //   );
    dialogVisible.value = false;
    const obj: Record<string, string | number> = {
      practiceType: practiceType.value,
      accountId: userAccount.value?.id || '',
    };
    // questionConfigs.value.forEach((item) => {
    //   if (item?.type && item?.count) {
    //     obj[item.type] = item?.count;
    //   }
    // });
    if (practiceType.value === 'SPECIAL') {
      obj['storeId'] = questionBank.value?.length ? questionBank.value.join(',') : '';
    }
    updateDrawerOpen(true);
    updateActionType('add');
    updateParams({ ...obj });
    updateTitle(ANSWER_TYPE[practiceType.value]);
    cancel();
  }
};

// 关闭事件
const cancel = () => {
  dialogVisible.value = false;
  practiceType.value = '';
  questionBank.value = [];
  questionNum.value = {};
  // questionConfigs.value = [{ id: madeUUIDidem(), type: undefined, count: undefined }];
};

// 初始化页面
const handleInit = (type: string) => {
  practiceType.value = type;

  wrapLoading(async () => {
    if (practiceType.value === 'SPECIAL') {
      // 专项考试 弹框选择题库
      // 查询题库数据
      await questionBankQueryActivityList({
        fileName: null,
        projectId: userIdentity.value?.projectId ?? projectId.value,
        orgId: userIdentity.value?.orgId ?? sectionId.value,
        accountId: userAccount.value?.id || '',
        supervisionId: ['INDUSTRY_SUPERVISION'].includes(userIdentity.value?.type || '') ? userIdentity.value?.supervisionId : null, // 注意当登录人为行业监管的时传 其他身份为null
      }).then((res) => {
        if (res.code == 200) {
          directoryEnum.value = res.data;
        }
      });
      dialogVisible.value = true;
    } else {
      // 模拟考试 直接打开 开始答题
      // 默认系统从当前题库内自动生成 100 分试卷
      // 单选题 30（一题 1分）、判断题：30（一题 1分）、多选题：20（一题 2 分）
      questionNum.value = {
        single: 30, // 单选题 SINGLE
        judge: 30, // 判断题 JUDGE
        multiple: 20, // 多选题 MULTIPLE
        // resource: 20, // 看图/视频答题 RESOURCE
        // subjective: 20, // 主观题 SUBJECTIVE_QUESTIONS
      };
      confirm();
    }
  });
};

defineExpose({
  init: (type: string) => handleInit(type),
});
</script>
<style scoped lang="scss">
.config_box {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .question-row {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 10px;
  }

  .delButton {
    // font-size: 10px;
    width: 10px;
    height: 10px;
  }

  .dialog-footer {
    width: 100%;
    display: flex;
    justify-content: center;
  }
}
</style>
