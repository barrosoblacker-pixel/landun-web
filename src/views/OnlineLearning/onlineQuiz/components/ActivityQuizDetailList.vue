<script setup lang="ts">
import { questionTopDetailList, type QuestionTopDetailVo } from '@/data/onlineLearningApi/eventManagementApi.ts';
import ActivityQuiz from './ActivityQuiz.vue';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { toChineseNumber } from '@/utils/utils';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const { loading, wrapLoading } = useLoading();

// 开关弹窗状态
const modelOpen = ref(false);
const listByIdentity = ref<{ id: string; identityId: string }>({ id: '', identityId: '' });
const queryParams = { pageNumber: 1, pageSize: 10 };
const ActivityQuizRef = ref<InstanceType<typeof ActivityQuiz> | null>(null);
// 答题详情列表
const activitiesList = ref<QuestionTopDetailVo[]>([]);
// 无限滚动是否查询开关
const scrollFlag = ref(false);
// 无限滚动是否查询开关
const scrollCount = ref(1);
// 无限滚动是否继续请求开关
const noMore = ref(false);
// 获取答题详情列表
const getActivityList = (id: string, identityId: string) => {
  wrapLoading(async () => {
    await questionTopDetailList({ activityManagementId: id, identityId: identityId, ...queryParams }).then((res) => {
      activitiesList.value = res?.rows ?? [];
      if (res?.rows?.length >= res?.total) noMore.value = true;
    });
  });
};

const load = async () => {
  scrollFlag.value = true;
  await questionTopDetailList({
    activityManagementId: listByIdentity.value?.id,
    identityId: listByIdentity.value?.identityId,
    ...queryParams,
    pageNumber: ++scrollCount.value,
  })
    .then((res) => {
      activitiesList.value = [...activitiesList.value, ...(res?.rows || [])];
      if (!res?.rows?.length || res?.rows?.length < queryParams.pageSize || activitiesList.value?.length >= res?.total) {
        noMore.value = true;
      }
    })
    .finally(() => {
      loading.value = false;
      scrollFlag.value = false;
    });
};

// 获取答题详情
const handleDetail = (item: QuestionTopDetailVo) => {
  ActivityQuizRef.value?.actionAnswer(item.id, 'detail', tabQueryType.value);
};

// 关闭弹窗
const cancelDialog = () => {
  modelOpen.value = false;
  noMore.value = false;
  scrollFlag.value = false;
  scrollCount.value = 1;
};

// 定期考核 即 在线练习 - 活动列表tab类型
const tabQueryType = ref('');
defineExpose({
  getDetail: (id: string, identityId: string, type: string | undefined) => {
    modelOpen.value = true;
    tabQueryType.value = type || ''; // 定期考核 需要传 特殊type
    listByIdentity.value = { id: id, identityId: identityId };
    getActivityList(id, identityId);
  },
});
</script>
<template>
  <DefaultDialog
    title="答题详情"
    :model-value="modelOpen"
    class="h-60vh overflow-hidden flex flex-col"
    custom-class="custom-dialog"
    body-class="custom-dialog-body"
    :width="950"
    destroy-on-close
    :before-close="cancelDialog">
    <div class="w-full h-full overflow-x-hidden" v-loading="loading">
      <template v-if="activitiesList.length">
        <ul v-infinite-scroll="load" :infinite-scroll-disabled="scrollFlag || noMore" class="w-full h-full px-10px">
          <li v-for="(item, index) in activitiesList" class="mb-20px" :key="item.id">
            <div class="w-full flex justify-between mb-10px">
              <div class="flex gap-x-10px">
                <span>{{ `第${toChineseNumber(index + 1)}次答题` }}</span>
                <span>{{ item?.startTime ?? '' }} 至 {{ item?.endTime ?? '' }}</span>
              </div>
              <el-button type="primary" link @click="() => handleDetail(item)">详情</el-button>
            </div>
            <el-row class="py-20px px-15px bg-[#F9FAFB] rounded-10px flex gap-y-10px">
              <!-- <el-col :span="8">
                <span>答题数量：</span>
                <span>{{ item.solve ?? 0 }}题</span>
              </el-col> -->
              <el-col :span="8">
                <span>总分值：</span>
                <span>{{ item?.totalScore ?? 0 }}分</span>
              </el-col>
              <el-col :span="8">
                <span>答题耗时：</span>
                <span> {{ Math.floor(item.duration / 60) }}:{{ Math.floor(item.duration % 60) }}</span>
              </el-col>
              <el-col :span="8">
                <span>答对：</span>
                <span>{{ item?.correctNum ?? 0 }}题</span>
              </el-col>
              <el-col :span="8">
                <span>答错：</span>
                <span>{{ item?.answerIncorrectly ?? 0 }}题</span>
              </el-col>
              <el-col :span="8">
                <span>本次得分：</span>
                <span>{{ Number(item?.result ?? 0).toFixed(1) ?? 0 }}分</span>
              </el-col>
              <el-col :span="8" v-if="item.configuration">
                <span>奖励蓝盾币：</span>
                <span>{{ item?.money ?? 0 }}</span>
              </el-col>
            </el-row>
          </li>
        </ul>
        <p v-if="scrollFlag" class="lazyListLoading">Loading...</p>
      </template>
      <el-empty v-else description="暂无答题数据" />
    </div>
  </DefaultDialog>
  <ActivityQuiz ref="ActivityQuizRef" @init="cancelDialog" />
</template>
<style scoped>
:global(.custom-dialog-body) {
  flex: 1;
}
.lazyListLoading {
  text-align: center;
  font-size: 16px;
  font-weight: 400;
  color: #979494d9;
}
</style>
