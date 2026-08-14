<template>
  <div class="w-full h-full relative" @mouseenter="showControls = true" @mouseleave="showControls = false">
    <!-- volume设置声音最大是1静音是0 -->
    <video volume="1" ref="videoRef" class="!h-full !w-full" :src="defile(url)" @timeupdate="updateTime" @loadedmetadata="updateDuration" />

    <!-- 时间显示 -->
    <div v-if="showControls" class="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded text-sm">
      {{ formatTime(currentTimeProgress) }} / {{ formatTime(duration) }}
    </div>

    <!-- 播放按钮 -->
    <div v-if="showControls" class="absolute inset-0 flex items-center justify-center">
      <button
        @click="togglePlay"
        class="w-16 h-16 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all duration-200">
        <svg v-if="!isPlaying" xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { defile } from '@/utils/jsencrypt';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
const props = defineProps({
  url: {
    type: String,
    default: '',
  },
  // 视频当前时间，单位秒定位时间
  currentTime: {
    type: Number,
    default: 0,
  },
});
// 定义暂停事件的emit，向外抛出暂停事件
const emit = defineEmits(['pause', 'play', 'ended']);
const url = computed(() => props.url);
const videoRef = ref(null);
const isPlaying = ref(false);
const showControls = ref(false);
const currentTimeProgress = ref(0);
const duration = ref(0);
// 新增：手动标记视频是否播放结束（解决ended属性判定不准问题）
const videoEndedFlag = ref(false);

// 新增：自定义判定视频是否播放完成（兼容浮点数精度）
const isVideoReallyEnded = () => {
  if (!videoRef.value) return false;
  const { currentTime, duration } = videoRef.value;
  // 阈值0.1秒，兼容不同浏览器的浮点数精度差异
  const tolerance = 0.1;
  // 判定条件：当前时间接近总时长（差值<0.1）
  return duration - currentTime < tolerance;
};

// 播放/暂停切换
const togglePlay = () => {
  if (!videoRef.value) return;
  if (isPlaying.value) {
    videoRef.value.pause();
  } else {
    // 替换原有的 videoRef.value.ended 判断，使用自定义判定逻辑
    if (isVideoReallyEnded() || videoEndedFlag.value) {
      videoRef.value.currentTime = 0; // 重置到开始位置
      videoEndedFlag.value = false; // 重置手动结束标记
    }
    videoRef.value.play();
  }
  isPlaying.value = !isPlaying.value;
};

// 监听视频播放状态
const handlePlay = () => {
  // isPlaying.value = true;
  isPlaying.value = true;
  emit('play', {
    currentTime: videoRef.value?.currentTime || 0,
    duration: videoRef.value?.duration || 0,
  });
};

// 监听视频暂停状态
const handlePause = () => {
  isPlaying.value = false;
  // 抛出暂停事件，携带暂停时的时间信息
  emit('pause', {
    currentTime: videoRef.value?.currentTime || 0,
    duration: videoRef.value?.duration || 0,
  });
};

// 处理视频播放结束
const handleEnded = () => {
  isPlaying.value = false;
  videoEndedFlag.value = true; // 标记视频已播放结束
  // 抛出播放结束事件
  emit('ended', {
    currentTime: videoRef.value?.duration || 0,
    duration: videoRef.value?.duration || 0,
  });
};

// 更新时间
const updateTime = () => {
  if (videoRef.value) {
    currentTimeProgress.value = videoRef.value.currentTime;
  }
};

// 更新总时长
const updateDuration = () => {
  if (videoRef.value) {
    duration.value = videoRef.value.duration;
  }
};

// 格式化时间显示
const formatTime = (time) => {
  if (isNaN(time)) return '00:00';
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
//获取当前播放的时长
const getCurrentTime = () => {
  if (videoRef.value) {
    return videoRef.value.currentTime;
  }
  return 0;
};
// 获取视频当前播放状态
const getPlayInfo = () => {
  if (videoRef.value) {
    return {
      currentTime: videoRef.value.currentTime,
      duration: videoRef.value.duration,
    };
  }
  return {
    currentTime: 0,
    duration: 0,
  };
};

// 监听 currentTime 变化，更新视频播放位置
watch(
  () => props.currentTime,
  (newTime) => {
    if (videoRef.value) {
      videoRef.value.currentTime = newTime;
    }
  }
);

// 组件挂载后，设置初始播放位置
onMounted(() => {
  if (videoRef.value && props.currentTime > 0) {
    videoRef.value.currentTime = props.currentTime;
  }

  // 绑定播放状态事件
  if (videoRef.value) {
    videoRef.value.addEventListener('play', handlePlay);
    videoRef.value.addEventListener('pause', handlePause);
    videoRef.value.addEventListener('ended', handleEnded);
  }
});
// 检查视频播放状态 是暂停还是播放结束 还是播放中
const checkVideoPlayState = () => {
  if (videoRef.value) {
    if (videoRef.value.paused) {
      return 'paused'; // 暂停
    } else if (videoRef.value.ended) {
      return 'ended'; // 播放结束
    } else {
      return 'playing'; // 播放中
    }
  }
};
// 新增：监听timeupdate事件，实时检测视频是否播放到末尾
// const handleTimeUpdate = () => {
//   if (videoRef.value) {
//     currentTimeProgress.value = videoRef.value.currentTime;
//     // 实时检测：如果播放到末尾且还在播放状态，强制暂停并标记结束
//     if (isVideoReallyEnded() && isPlaying.value) {
//       videoRef.value.pause();
//       handleEnded(); // 触发结束逻辑
//     }
//   }
// };
// 新增：组件卸载时移除所有事件监听，避免内存泄漏
onUnmounted(() => {
  if (videoRef.value) {
    videoRef.value.removeEventListener('play', handlePlay);
    videoRef.value.removeEventListener('pause', handlePause);
    videoRef.value.removeEventListener('ended', handleEnded);
    // videoRef.value.removeEventListener('timeupdate', handleTimeUpdate);
  }
});
//抛出事件
defineExpose({
  getCurrentTime,
  getPlayInfo,
  checkVideoPlayState,
  togglePlay,
  handlePause,
});
</script>

<style lang="scss" scoped></style>
