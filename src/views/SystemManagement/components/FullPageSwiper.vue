<template>
  <div class="flex items-center w-full overflow-hidden rounded-10px bg-[#fff]">
    <Swiper
      :modules="modules"
      :slides-per-view="5"
      :space-between="0"
      :slides-per-group="5"
      :autoplay="autoplayOptions"
      @swiper="onSwiper"
      class="w-full h-full">
      >
      <!-- 幻灯片 -->
      <SwiperSlide
        style="background-color: #fff; text-align: center"
        v-for="(item, index) in ApplicationList"
        :key="index"
        @click="item.path ? $router.push(item.path) : () => {}"
        class="flex justify-center items-center py-[10px] bg-[#fff]">
        <div class="flex flex-col text-center items-center">
          <SvgIcon :icon="item?.meta?.icon" :size="45" />
          <p class="text-[12px] truncate pt-1">{{ item?.meta?.title }}</p>
        </div>
      </SwiperSlide>
    </Swiper>
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
const { routesRegistry } = storeToRefs(usePermissionStore());
import SvgIcon from '@/components/base/SvgIcon.vue';
import { ref, onMounted } from 'vue';

// 导入 Swiper 所需模块
import { Navigation, Pagination, Scrollbar, A11y, Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/vue';
// 导入 Swiper 样式
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/scrollbar';
import 'swiper/css/autoplay'; // 自动播放样式

// 注册模块
const modules = [Navigation, Pagination, Scrollbar, A11y, Autoplay];

// 自动翻页配置
const autoplayOptions = ref({
  delay: 3000, // 3秒自动翻页
  disableOnInteraction: false, // 手动操作后不停止自动翻页
  pauseOnMouseEnter: true, // 鼠标移入幻灯片暂停自动翻页
  loop: true, // 循环翻页
});

// 幻灯片数据
const ApplicationList = ref([]);

// 获取数据
function getSystemModule() {
  const allModule = routesRegistry.value ? routesRegistry.value.filter((item) => item?.meta?.visible) : [];
  ApplicationList.value = allModule;
}

// Swiper 回调
const onSwiper = (swiper) => {
  console.log('Swiper 实例：', swiper);
};

// 挂载后获取数据
onMounted(() => {
  getSystemModule();
});
</script>

<style scoped>
:deep(.swiper) {
  width: 100%;
  height: 100%;
}

:deep(.swiper-slide) {
  background-color: #f8f9fa;
}

:deep(.swiper-pagination-bullet) {
  width: 12px;
  height: 12px;
  background: #4158d0;
  opacity: 0.6;
}
:deep(.swiper-pagination-bullet-active) {
  opacity: 1;
  transform: scale(1.2);
}

:deep(.swiper-button-prev),
:deep(.swiper-button-next) {
  color: #4158d0;
}
</style>
