<template>
  <div class="w-full h-26 flex items-center gap-x-6">
    <div
      v-for="(item, index) in ApplicationList"
      :key="index"
      class="flex flex-col items-center justify-center h-full cursor-pointer"
      @click="item.href ? $router.push(item.href) : () => {}">
      <img :src="item.imgUrl" alt="" />
      <p class="pt-2">{{ item.name }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import HiddenDangerSvg from '@/assets/icons/ProductionCenter/Home/HiddenDangerSvg.svg?url';
import OnlineEarning from '@/assets/icons/ProductionCenter/Home/OnlineEarning.svg?url';
import Production from '@/assets/icons/ProductionCenter/Home/Production.svg?url';
import Workbench from '@/assets/icons/ProductionCenter/Home/Workbench.svg?url';
import { default as productionRouteMap } from '@/router/modules/production';

const ApplicationList = ref([
  {
    name: '工作台',
    imgUrl: Workbench,
    href: '/workbench',
  },
  {
    name: '生产中心',
    imgUrl: Production,
    href: productionRouteMap.PRODUCTION.path,
  },
  {
    name: '在线学习',
    imgUrl: OnlineEarning,
  },
  {
    name: '隐患内部举报',
    imgUrl: HiddenDangerSvg,
  },
]);
</script>

<style scoped></style>
