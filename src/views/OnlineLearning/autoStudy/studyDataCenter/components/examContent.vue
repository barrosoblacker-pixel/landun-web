<template>
  <div class="h-full w-full flex flex-col">
    <!-- 暂无数据 -->
    <el-empty class="flex items-center justify-center" v-if="examList.length === 0" description="暂无数据" />
    <div class="flex-1 overflow-auto" v-loading="loading">
      <div class="bg-[#F8F8F8] rounded-[14px] cursor-pointer mt-10px" v-for="(item, index) in examList" :key="index" @click="handleGetDetail(item)">
        <div class="p-20px">
          <span>【{{ QUESTION_CONFIG_TYPE[item.type] }}】</span><span>({{ item.score }}分)</span> <span>{{ item.title }}</span>
        </div>
      </div>
    </div>

    <DetailQuestion ref="DetailQuestionRef" />
    <BasePagination
      v-show="total > 0"
      @change="() => getDataList()"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
  </div>
</template>

<script setup>
import { QUESTION_CONFIG_TYPE } from '@/views/OnlineLearning/eventManagement/component/QuestionConfigurationList/config';
import { getTestQuestionApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import BasePagination from '@/components/base/BasePagination.vue';
import { ref, onMounted } from 'vue';
import DetailQuestion from './questionDetail.vue';
const loading = ref(false);
const DetailQuestionRef = ref(null);
const props = defineProps({
  dataDetailitem: {
    type: Object,
    default: () => {},
  },
});
const paginationParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const examList = ref([]);
const total = ref(0);
// 请求分页数据
const getDataList = async () => {
  loading.value = true;
  const res = await getTestQuestionApi({ courseId: props.dataDetailitem.id, ...paginationParams.value });
  loading.value = false;
  if (res.code === 200) {
    examList.value = res.data.rows || [];
    total.value = res.data.total;
  }
};
const handleGetDetail = (row) => {
  DetailQuestionRef.value?.open(row);
};
onMounted(() => {
  getDataList();
});
</script>

<style lang="scss" scoped></style>
