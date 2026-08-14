<template>
  <div class="study-data-center-page w-full h-full flex flex-col">
    <SearchForm
      title="资料中心"
      use-latest-style
      :formConfig="centerFilterConfig"
      :custom-key="'keyWord'"
      placeholder="请输入关键字"
      @search="handleSearch">
      <template #titleContent>
        <div class="center-inline-filters">
          <span>付费类型:</span>
          <el-select v-model="payType" placeholder="" @change="getDataList">
            <el-option label="全部" value="ALL" />
          </el-select>
          <span>时间范围:</span>
          <el-select v-model="timeRange" placeholder="" @change="getDataList">
            <el-option label="全部" value="ALL" />
            <el-option label="近三年" value="THREE_YEARS" />
            <el-option label="近一年" value="ONE_YEARS" />
            <el-option label="近一月" value="ONE_MONTH" />
          </el-select>
          <span>热度筛选:</span>
          <el-select v-model="hotSort" placeholder="" @change="getDataList">
            <el-option label="资料被引用数" value="QUOTE_COUNT" />
          </el-select>
        </div>
      </template>
    </SearchForm>

    <div class="flex-1 overflow-auto" v-loading="loading">
      <div class="study-card-grid pt-8px">
        <cardContent @click="goCardDetail" :cardList="cardList" />
      </div>
    </div>

    <BasePagination
      @change="() => getDataList()"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total" />
    <CenterConfigDrawer ref="centerConfigDrawerRef" @refreshData="getDataList" />
  </div>
</template>

<script setup>
import CenterConfigDrawer from './components/CenterConfigDrawer.vue';
import { getStudyDataListApi } from '@/data/onlineLearningApi/studyDataApi.js';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, watch, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import cardContent from './components/cardContent.vue';

const loading = ref(false);
const { orgList } = storeToRefs(useSectionStore());
const cardList = ref([]);
const centerConfigDrawerRef = ref(null);
const total = ref(0);
const paginationParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const keyWord = ref('');
const payType = ref('ALL');
const timeRange = ref('ALL');
const hotSort = ref('QUOTE_COUNT');
const centerFilterConfig = [];

const goCardDetail = (item) => {
  centerConfigDrawerRef.value.showDrawer(item);
};

const handleSearch = (params = {}) => {
  paginationParams.value.pageNumber = 1;
  keyWord.value = params.keyWord || '';
  getDataList();
};

const getDataList = () => {
  loading.value = true;
  getStudyDataListApi({
    timeRange: timeRange.value,
    type: false,
    publicFlag: '1',
    pageNumber: paginationParams.value.pageNumber,
    pageSize: paginationParams.value.pageSize,
    keyWord: keyWord.value,
  })
    .then((res) => {
      if (res.data.code === 200) {
        cardList.value = res.data.data.rows || [];
        total.value = res.data.data.total || 0;
      }
    })
    .finally(() => {
      loading.value = false;
    });
};

watch(
  () => orgList.value,
  () => {
    getDataList();
  }
);

onMounted(() => {
  getDataList();
});
</script>

<style scoped lang="scss">
.study-data-center-page {
  min-height: 0;
}

.center-inline-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #303133;
  font-size: 14px;

  :deep(.el-select) {
    width: 100px;
  }
}

.study-card-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 1440px) {
  .study-card-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 1200px) {
  .study-card-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .study-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .center-inline-filters {
    flex-wrap: wrap;
  }
}
</style>
