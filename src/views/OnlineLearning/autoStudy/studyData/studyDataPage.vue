<template>
  <div class="study-data-page w-full h-full flex flex-col">
    <SearchForm title="学习资料" use-latest-style :formConfig="[]" :custom-key="'keyWord'" placeholder="请输入关键字" @search="handleSearch">
      <template #titleContent>
        <el-checkbox v-model="type" label="待本人学习" @change="getDataList" />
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
  </div>
</template>

<script setup>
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
const total = ref(0);
const paginationParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const keyWord = ref('');
const type = ref(false);

const goCardDetail = (item) => {
  const path = '/autonomyStudy';
  const url = new URL(path, window.location.origin);
  url.searchParams.append('learningCourseId', item?.id || null);
  url.searchParams.append('recordHours', item?.recordHours);
  window.open(url.href, 'AUTO_STUDY');
};

const handleSearch = (params = {}) => {
  paginationParams.value.pageNumber = 1;
  keyWord.value = params.keyWord || '';
  getDataList();
};

const getDataList = () => {
  loading.value = true;
  getStudyDataListApi({
    orgIds: orgList.value?.map((item) => item.id),
    type: type.value,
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
.study-data-page {
  min-height: 0;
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
}
</style>
