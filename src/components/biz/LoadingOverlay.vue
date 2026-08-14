<script setup lang="ts">
import loadingImageUrl from '@/assets/images/loading-page.png?url';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const shouldShowLoadingPage = ref(true);
const router = useRouter();

router.isReady().then(() => {
  shouldShowLoadingPage.value = false;
});
</script>

<template>
  <el-image v-if="shouldShowLoadingPage" fit="cover" class="w-full h-full" :src="loadingImageUrl" />
</template>
