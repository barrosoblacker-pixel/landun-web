<template>
  <div class="scroll-container" ref="containerRef" v-if="dataList?.length > 0">
    <div class="scroll-wrapper" :class="{ 'animate-scroll': shouldScroll }" :style="scrollStyle">
      <!-- 第一组数据 -->
      <div class="scroll-list" ref="contentRef">
        <div v-for="(data, index) in dataList" :key="`first-${data.num || index}-${index}`" class="p-20px rounded-10px bg-[#F3F5FA] mt-10px">
          <div v-html="data.name"></div>
        </div>
      </div>

      <!-- 第二组数据（仅在需要无缝滚动时渲染，用于循环衔接） -->
      <div class="scroll-list" aria-hidden="true" v-if="shouldScroll">
        <div v-for="(data, index) in dataList" :key="`second-${data.num || index}-${index}`" class="p-20px rounded-10px bg-[#F3F5FA] mt-10px">
          <div v-html="data.name"></div>
        </div>
      </div>
    </div>
  </div>
  <div class="h-full flex justify-center items-center" v-else>
    <el-empty description="暂无数据" />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick, watch } from 'vue';

const props = defineProps({
  dataList: {
    type: Array,
    default: () => [],
  },
});
const dataList = computed(() => props.dataList || []);

const containerRef = ref(null);
const contentRef = ref(null);
const shouldScroll = ref(false);
const scrollDuration = ref(15); // 默认 15 秒

const scrollStyle = computed(() => {
  if (!shouldScroll.value) return {};
  return {
    animationDuration: `${scrollDuration.value}s`,
  };
});

const checkScroll = () => {
  shouldScroll.value = false;
  nextTick(() => {
    // 延时等待浏览器重绘完成，获取最准确的 offsetHeight
    setTimeout(() => {
      if (containerRef.value && contentRef.value) {
        const containerHeight = containerRef.value.offsetHeight;
        const contentHeight = contentRef.value.offsetHeight;

        // 如果内容实际高度大于容器显示高度，则开启滚动
        if (contentHeight > containerHeight) {
          shouldScroll.value = true;
          // 根据内容高度动态计算滚动时间，使滚动速度保持均匀
          scrollDuration.value = Math.max(10, Math.round(contentHeight / 30));
        }
      }
    }, 200);
  });
};

onMounted(() => {
  checkScroll();
});

// 当列表数据改变时重新计算高度
watch(
  () => props.dataList,
  () => {
    checkScroll();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.scroll-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.scroll-wrapper {
  display: flex;
  flex-direction: column;
}

.animate-scroll {
  animation: scroll-up-anim linear infinite;
}

/* 鼠标悬停时暂停滚动 */
.scroll-wrapper:hover {
  animation-play-state: paused;
}

@keyframes scroll-up-anim {
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-50%); /* 刚好滚动完第一组，无缝切入第二组 */
  }
}
</style>
