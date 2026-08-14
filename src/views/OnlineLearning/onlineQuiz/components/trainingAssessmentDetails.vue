<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getQuestionCardCollection } from '@/data/onlineLearningApi/trainingAssessment.js';
import { computed, ref } from 'vue';

import QuestionContainer from '@/views/OnlineLearning/trainingAssessment/component/questionContainer.vue';

const { loading, wrapLoading } = useLoading();

const questionContainerRef = ref();
const activityVisitable = ref(false);

const form = ref(null);

const titleContent = computed(() => '考核详情');

// 取消按钮（关闭弹窗）
const handleCancel = () => {
  form.value = null;
  activityVisitable.value = false;
};

// 打开错题本
const openBook = (row, type) => {
  console.log('row: ', row);
  // return
  if (!row) return;
  questionContainerRef.value?.init({
    trainingId: row.trainingId,
    errorFlag: type,
  });
};

// 获取详情数据
const getFormData = (data) => {
  form.value = null;
  if (data?.id) {
    wrapLoading(async () => {
      try {
        const res = await getQuestionCardCollection({
          trainingId: data.id,
        });
        if (res && res.data) {
          form.value = { ...res.data };
        } else {
          form.value = null;
        }
      } catch (error) {
        console.error('获取考核详情失败:', error);
        form.value = null;
      }
    });
  }
};

// 暴露给父组件的打开方法
defineExpose({
  showWindow: (data) => {
    activityVisitable.value = true;
    getFormData(data);
  },
});
</script>

<template>
  <DefaultDialog
    style="min-height: 50vh"
    :title="titleContent"
    width="45vw"
    v-model="activityVisitable"
    destroy-on-close
    :before-close="handleCancel">
    <div class="detail-box" v-loading="loading" v-if="form">
      <el-row class="detail-item">
        <el-col :span="8">姓名：{{ form.name || '-' }}</el-col>
        <el-col :span="8" class="text-center">答题：{{ form.solve || '0' }} 题</el-col>
        <el-col :span="8" class="text-right"
          >答对： <span @click="openBook(form, 1)" class="text-blue cursor-pointer">{{ form.correctNum || '0' }}</span> 题</el-col
        >
      </el-row>
      <el-row class="detail-item">
        <el-col :span="8"
          >答错：<span @click="openBook(form, 0)" class="text-blue cursor-pointer">{{ form.errorNum || '0' }}</span> 题</el-col
        >
        <el-col :span="8" class="text-center">奖励蓝盾币：{{ form.blueCoinNum || '0' }}</el-col>
        <el-col :span="8"></el-col>
      </el-row>
    </div>

    <div v-else>
      <el-empty description="暂无数据" :image-size="130" />
    </div>

    <QuestionContainer ref="questionContainerRef" />
  </DefaultDialog>
</template>

<style lang="scss" scoped>
.detail-box {
  width: 100%;
  padding: 20px;
  background-color: #fafafb;
  border-radius: 8px;
}
.detail-item {
  padding: 12px 0;
  font-size: 16px;
  color: #333;
}
.text-center {
  text-align: center;
}
.text-right {
  text-align: right;
}
.text-blue {
  color: #027efa;
}
</style>
