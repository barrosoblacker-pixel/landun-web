<script setup lang="ts">
import addFeedbackForm from './addFeedbackForm.vue';
import { delFeedback, getFeedbackList, type FeedbackVo } from '@/data/account';
import type { ComponentExposed } from 'vue-component-type-helpers';
import feedbackDetail from './feedbackDetail.vue';
import { onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ProblemTypeOptions } from '@/enums/global';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { loading, wrapLoading } = useLoading();
const { userAccount } = storeToRefs(useUserStore());
const feedbackData = ref<FeedbackVo[]>([]);

const addFeedbackFormRef = ref<ComponentExposed<typeof addFeedbackForm> | null>(null);
const feedbackDetailRef = ref<ComponentExposed<typeof feedbackDetail> | null>(null);
// 获取意见反馈列表
const getFeedbackPageList = () => {
  wrapLoading(async () => {
    await getFeedbackList({ accountId: userAccount.value?.id ?? '' }).then((res) => {
      feedbackData.value = res.rows ?? [];
    });
  });
};

const { mapper } = ProblemTypeOptions;

// 新增反馈表单
const openAddFeedback = () => {
  addFeedbackFormRef.value?.open();
};

async function deleteFeedback(id: string) {
  await ElMessageBox.confirm('是否确定删除？', '提示', { type: 'warning' }).then(async () => {
    await delFeedback([id]).then(() => {
      ElMessage.success('删除成功');
      getFeedbackPageList();
    });
  });
}

function openDetail(id: string) {
  feedbackDetailRef.value?.open(id);
}

onMounted(() => {
  getFeedbackPageList();
});
</script>

<template>
  <div style="height: calc(100vh - 84px)">
    <el-scrollbar>
      <div class="p-4 flex flex-col gap-3">
        <div class="font-bold text-15px">意见反馈</div>
        <el-button type="primary" class="w-20" @click="openAddFeedback">新增</el-button>
        <div v-loading="loading" class="flex flex-col gap-2">
          <template v-if="feedbackData?.length">
            <div
              class="flex flex-row justify-between items-center bg-#FFF px-20px py-15px rounded-10px"
              v-for="item in feedbackData"
              :key="item.issueDesc">
              <div class="flex-1 grid grid-cols-2 gap-4">
                <el-text class="!text-#000 col-span-1">问题类型：{{ item.questionType ? mapper[item.questionType] : '-' }}</el-text>
                <el-text class="!text-#000 col-span-1">反馈时间：{{ item.createTime }}</el-text>
                <el-text class="!text-#000 col-span-1 truncate">问题描述：{{ item.issueDesc }}</el-text>
              </div>
              <div class="w-24 flex flex-row justify-between">
                <el-button type="danger" link @click="deleteFeedback(item.id ?? '')">删除</el-button>
                <el-divider direction="vertical"></el-divider>
                <el-button type="primary" link @click="openDetail(item.id ?? '')">详情</el-button>
              </div>
            </div>
          </template>
          <el-empty description="暂无数据" v-else />
        </div>
      </div>
      <addFeedbackForm ref="addFeedbackFormRef" @init-list="getFeedbackPageList" />
      <feedbackDetail ref="feedbackDetailRef" />
    </el-scrollbar>
  </div>
</template>
