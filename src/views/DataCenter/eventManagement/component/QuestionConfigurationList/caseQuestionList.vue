<script setup lang="ts">
import { delQuestionCaseDetailApi, type QuestionListVo } from '@/data/onlineLearningApi/eventManagementApi';
import ChangeQuestion from './changeQuestion.vue';
import DetailQuestion from './detailQuestion.vue';
import { QUESTION_ITEM_TYPE } from './config';
import { madeUUIDidem } from '@/utils/utils';
import type { answerQuestionListItem } from '@/data/onlineLearningApi/eventManagementType';
import { ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
const emits = defineEmits(['update:modelValue', 'init']);
const ChangeCaseQuestionRef = ref<InstanceType<typeof ChangeQuestion> | null>(null);
const DetailQuestionRef = ref<InstanceType<typeof DetailQuestion> | null>(null);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const updateList = (listItem: any) => {
  const include = questionList.value?.findIndex((item) => {
    if (item?.id) {
      return item.id === listItem?.id;
    } else if (item?.key) {
      return item.key === listItem?.key;
    } else return -1;
  });

  if (include !== -1) {
    const list = JSON.parse(JSON.stringify(questionList.value));
    list[include] = listItem;
    emits('update:modelValue', list);
  } else {
    const newList = [...(questionList.value ?? []), { ...listItem, key: madeUUIDidem() }];
    emits('update:modelValue', newList);
  }
};
const questionList = ref<answerQuestionListItem[]>([]);
// 题库管理复用该组件时，子题型需要排除主观题。
const props = defineProps<{ modelValue: answerQuestionListItem[]; id?: string; readOnly?: boolean; isQuestionBank?: boolean }>();
const handleChangeQuestion = (type: 'add' | 'edit', row?: answerQuestionListItem) => {
  ChangeCaseQuestionRef.value?.open(type, true, row);
};

const handleGetDetail = (row: answerQuestionListItem) => {
  DetailQuestionRef.value?.open(row, true);
};

const handleDelete = (row?: QuestionListVo) => {
  ElMessageBox.confirm('是否确认删除该题目?', '提示', { type: 'warning' }).then(async () => {
    if (row?.id) {
      await delQuestionCaseDetailApi([row?.id ?? '']).then(() => {
        ElMessage.success('删除成功');
        questionList.value = questionList.value.filter((item) => item.key || (item.id && item.id !== row?.id));
        emits('update:modelValue', questionList.value);
      });
    } else {
      questionList.value = questionList.value.filter((item) => item?.key !== row?.key);
      emits('update:modelValue', questionList.value);
    }
  });
};

watch(
  () => props.modelValue,
  async (val) => {
    if (val?.length) {
      questionList.value = val ?? [];
    }
  },
  { deep: true, immediate: true }
);
</script>
<template>
  <div class="w-full h-full flex-1 flex flex-col overflow-hidden pb-12px">
    <div class="mb-10px" v-if="!readOnly">
      <el-button type="primary" @click="() => handleChangeQuestion('add')">新增题干</el-button>
    </div>
    <el-table :data="questionList" :max-height="300">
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
          {{ QUESTION_ITEM_TYPE[row.questionType] ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button v-if="!readOnly" type="primary" link @click="() => handleChangeQuestion('edit', row)">编辑</el-button>
          <el-button type="primary" link @click="() => handleGetDetail(row)">详情</el-button>
          <el-button v-if="!readOnly" type="danger" link @click="() => handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- is-case 表示当前弹窗按案例题子试题处理，子题型不包含案例题本身。 -->
    <ChangeQuestion
      ref="ChangeCaseQuestionRef"
      @update-case="updateList"
      :id="props.id ?? ''"
      :is-case="true"
      :is-question-bank="props.isQuestionBank" />
    <DetailQuestion ref="DetailQuestionRef" :is-question-bank="props.isQuestionBank" />
  </div>
</template>
