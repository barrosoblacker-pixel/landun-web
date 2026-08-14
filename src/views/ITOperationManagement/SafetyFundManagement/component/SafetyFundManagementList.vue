<template>
  <div class="flex flex-col h-full p-4 w-full">
    <ParentComponent @change="changeList" v-if="!isShow" :currentNode="props.currentNode" />
    <ChildComponent v-if="isShow" @go-back="isShow = false" :parentValue="parentValue" :currentNode="props.currentNode" />
  </div>
</template>

<script setup>
import ParentComponent from './ParentComponent.vue';
import ChildComponent from './ChildComponent.vue';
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
