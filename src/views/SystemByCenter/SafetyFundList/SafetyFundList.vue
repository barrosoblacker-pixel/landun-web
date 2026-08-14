<template>
  <div class="flex flex-col h-full w-full new-settings">
    <ParentList @change="changeList" v-if="!isShow" :currentNode="props.currentNode" />
    <ChildList v-if="isShow" @go-back="isShow = false" :parentValue="parentValue" :currentNode="props.currentNode" />
  </div>
</template>

<script setup>
import ParentList from './component/ParentList.vue';
import ChildList from './component/ChildList.vue';
import { ref, onMounted } from 'vue';
// import { useLoading } from '@/composables/useLoading';

const parentValue = ref();
const props = defineProps({
  currentNode: {
    type: Object,
    default: () => ({}),
  },
});

const isShow = ref(false);

const changeList = (data) => {
  isShow.value = true;
  parentValue.value = data;
};

onMounted(() => {});
</script>
<style scoped lang="scss">
.search-input {
  :deep(.el-input__wrapper) {
    border-radius: 20px;
  }
}
</style>
