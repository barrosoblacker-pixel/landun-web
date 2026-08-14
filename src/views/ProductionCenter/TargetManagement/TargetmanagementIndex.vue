<template>
  <div class="target-management-page w-full h-full">
    <!-- 只有项目显示 -->
    <!-- <constructionPage class="w-full h-full" v-if="constructionNot" /> -->

    <nonConstructionPage class="w-full h-full" />
  </div>
</template>

<script setup>
import nonConstructionPage from './nonConstructionPage.vue';
// import constructionPage from './constructionPage.vue';
import { ref, onMounted } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { type } = userIdentity.value;

// CONSTRUCTION_COMPANY 施工标段
const constructionNot = ref(false);

onMounted(() => {
  if (type == 'CONSTRUCTION_COMPANY') {
    constructionNot.value = true;
  } else {
    constructionNot.value = false;
  }
});
</script>

<style lang="scss" scoped>
.target-management-page {
  overflow: hidden;
  background: #f3f5fb;
}
</style>
