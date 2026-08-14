<script setup lang="ts">
import { useGetUserAnnouncementList, FileItem } from '@/data/system/announcement';
import { defile } from '@/utils/jsencrypt';
import { onMounted, onUnmounted, provide, ref, watch, computed } from 'vue';
import AnnouncementDetail from '@/views/OperationManagement/SystemAnnouncement/AnnouncementDetail.vue';
import { AnnouncementListInjectKey } from '@/views/OperationManagement/SystemAnnouncement/composable';
import { storeToRefs } from 'pinia';

import { useUserStore } from '@/store/userStore';
import EpCircleClose from '~icons/ep/circle-close';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const shouldShowDetail = ref(false);
const isComponentUnmounted = ref(false); // 新增卸载标记
const titleAutoPlayInterval = ref<ReturnType<typeof setInterval> | null>(null);

const { shouldShowBannerTitle, shouldShowBannerImage } = storeToRefs(useUserStore());

const editingId = ref<string | undefined>();

provide(AnnouncementListInjectKey, {
  editingId,
});

const { getUserAnnouncementListResult, getUserAnnouncementList } = useGetUserAnnouncementList();

onMounted(async () => {
  await getUserAnnouncementList({});
});

function openDetail(id: string) {
  editingId.value = id;
  shouldShowDetail.value = true;
}

const currentAnnouncementIndex = ref(0);

const currentAnnouncement = computed(() => {
  const list = getUserAnnouncementListResult?.value?.data;
  if (Array.isArray(list) && list.length > 0 && currentAnnouncementIndex.value >= 0 && currentAnnouncementIndex.value < list.length) {
    return list[currentAnnouncementIndex.value];
  }
  handleCloseAlert(); // 关闭公告banner 因为没有公告
  return null; // 返回 null 表示无有效公告
});

function setTitleAutoPlay() {
  if (isComponentUnmounted.value) return;
  if (getUserAnnouncementListResult?.value?.data?.length && shouldShowBannerTitle.value) {
    clearTitleAutoPlay();
    titleAutoPlayInterval.value = setInterval(() => {
      currentAnnouncementIndex.value = (currentAnnouncementIndex.value + 1) % getUserAnnouncementListResult?.value?.data.length!;
    }, 3000);
  }
}

function clearTitleAutoPlay() {
  if (titleAutoPlayInterval.value) {
    clearInterval(titleAutoPlayInterval.value);
    titleAutoPlayInterval.value = null;
  }
}

watch(shouldShowBannerImage, () => {
  if (shouldShowBannerTitle.value && !shouldShowBannerImage.value) {
    setTitleAutoPlay();
  }
});

watch(shouldShowBannerTitle, () => {
  if (!shouldShowBannerTitle.value) {
    clearTitleAutoPlay();
  }
});

// 显示所有公告
const allAnnouncementImages = computed(() => {
  if (!getUserAnnouncementListResult.value?.data?.length) return [];
  return getUserAnnouncementListResult.value.data.reduce((totalImg, item) => {
    const singleAnnounceImgs = item.file ?? [];
    totalImg.push(...singleAnnounceImgs);
    return totalImg;
  }, [] as FileItem[]);
});

onUnmounted(() => {
  isComponentUnmounted.value = true;
  clearTitleAutoPlay();
});

function handleCloseAlert() {
  shouldShowBannerTitle.value = false;
}

function handleCloseImage() {
  shouldShowBannerImage.value = false;
}
</script>

<template>
  <div class="flex flex-col gap-2 px-[20px]">
    <div v-if="getUserAnnouncementListResult?.data?.length" class="relative overflow-hidden rounded-xl" style="height: 86px">
      <el-carousel
        v-if="allAnnouncementImages.length"
        height="86px"
        autoplay
        arrow="never"
        indicator-position="none"
        @change="currentAnnouncementIndex = $event">
        <!-- 直接遍历合并后的图片数组，生成轮播项 -->
        <el-carousel-item v-for="fileItem of allAnnouncementImages" :key="fileItem.id">
          <!-- 图片样式保留+补全w-full，确保撑满轮播容器 -->
          <el-image fit="cover" class="h-full w-full" :src="defile(fileItem.filePath)" lazy />
        </el-carousel-item>
      </el-carousel>
      <div class="absolute top-0 right-0 z-10 flex flex-row justify-end bg-white/10">
        <el-button type="info" size="large" link @click="handleCloseImage">
          <el-icon color="white">
            <EpCircleClose />
          </el-icon>
        </el-button>
      </div>
    </div>
    <el-alert v-if="shouldShowBannerTitle" title="公告" show-icon type="info" @close="handleCloseAlert">
      <template #title>
        <el-text size="small" type="primary">公告：</el-text>
        <el-text size="small" class="text-gray-800">
          {{ currentAnnouncement?.title }}
        </el-text>
        <el-button size="small" type="primary" link @click="openDetail(currentAnnouncement?.id as string)">查看详情</el-button>
      </template>
    </el-alert>
    <DefaultDialog title="详情" v-model="shouldShowDetail" destroy-on-close>
      <AnnouncementDetail />
    </DefaultDialog>
  </div>
</template>

<style scoped>
.el-alert--info {
  color: var(--el-color-primary);
  --el-alert-bg-color: var(--el-color-primary-light-9);
}
</style>
