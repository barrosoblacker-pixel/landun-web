<script setup>
import { onUnmounted, ref, onMounted, reactive } from 'vue';
import SectionSelectGroup from './SectionSelectGroup/SectionSelectGroup.vue';
import LogoSvg from '@/assets/svg/blueshield.svg?component';
import { useSectionStore } from '@/store/sectionStore';
import dayjs from 'dayjs';
import fullScreen from '@/assets/icons/screenIcons/fullScreen.svg?component';
import fullScreenActive from '@/assets/icons/screenIcons/fullScreen_active.svg?component';
import { searchWeatherService } from '@/data/OperationManage/dataManage';
const emit = defineEmits(['ready']);
const sectionStore = useSectionStore();

const isFullscreen = ref(false);

const toggleFullscreen = () => {
  if (!isFullscreen.value) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
  isFullscreen.value = !isFullscreen.value;
};

// 判断全屏状态
function isFullScreen() {
  const currentIsFullscreen = !!document.fullscreenElement;
  if (currentIsFullscreen) {
    isFullscreen.value = true;
  } else {
    isFullscreen.value = false;
  }
}

const dayData = reactive({
  timeId: null,
  weeks: ['日', '一', '二', '三', '四', '五', '六'],
  day: dayjs().format('YYYY-MM-DD'),
  time: dayjs().add(1, 'second').format('HH:mm:ss'),
  week: dayjs().day(),
});

const weatherInfo = ref({});
onMounted(() => {
  searchWeatherService().then((res) => {
    weatherInfo.value = res.data || {};
  });
  dayData.timeId = setInterval(() => {
    dayData.time = dayjs().add(1, 'second').format('HH:mm:ss');
  }, 1000);
  document.addEventListener('fullscreenchange', isFullScreen);
});
onUnmounted(() => {
  sectionStore.resetSection();
  document.removeEventListener('fullscreenchange', isFullScreen);
  clearInterval(dayData.timeId);
});
</script>
<template>
  <div class="screenHeader" id="fullscreen-div">
    <div class="searchBox">
      <SectionSelectGroup :source="'screen'" @ready="emit('ready')" />
    </div>

    <div class="flex gap-1 items-center">
      <LogoSvg style="width: 3rem; height: 3rem" />
      <img src="../../assets/icons/screenIcons/landun.svg?url" alt="" />
    </div>

    <div class="flex flex-row gap-1.5rem items-center color-[#ffffff] rightBtn">
      <div v-if="weatherInfo?.weather">{{ weatherInfo.weather }}</div>
      {{ `${dayData.day} ${dayData.time}` }}
      <div @click="toggleFullscreen" ref="fullScreenRef" class="cursor-pointer">
        <fullScreenActive v-if="!isFullscreen" style="width: 1.1rem; height: 1.1rem" />
        <fullScreen v-else style="width: 1.1rem; height: 1.1rem" />
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.screenHeader {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 3rem;
  .searchBox {
    position: absolute;
    top: 2.87rem;
    left: 0.4rem;
    :deep(.el-select__wrapper) {
      background-color: #073f6f !important;
    }
    :deep(.el-select__selected-item) {
      color: #6d8eb5 !important;
    }
  }
  .rightBtn {
    position: absolute;
    font-size: 0.9rem;
    top: 3.4rem;
    right: 2rem;
  }
}
</style>
