<template>
  <div class="flex gap-2">
    <div class="flex-1">
      <div v-for="item in workerList" :key="item.key" class="flex justify-between" style="">
        <div>{{ item.label }}</div>
        <div>{{ item.num }}</div>
      </div>
    </div>
    <div class="w-1/3 special-equipment">100</div>
  </div>
</template>
<script setup>
// import SvgIcon from '@/components/base/SvgIcon.vue';
import { ref } from 'vue';
const workerList = ref([
  {
    label: '电工作业（高压电工作业）',
    key: 'keyEquipment',
    num: '10',
    url: '@/assets/icons/screenIcons/green.png',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '高处作业（登高架设作业）',
    key: 'mainEquipment',
    num: '10',
    color: 'rgb(12, 126, 230)',
  },
  {
    label: '焊接与热切割作业',
    key: 'equipmentAwaitingAcceptance',
    num: '10',
    color: 'rgb(12, 126, 230)',
  },
]);
</script>
<style lang="scss" scoped>
.workerModule {
  display: flex;
  gap: 1rem;
  // padding: 1rem;
  height: 15rem;
  &_left {
    width: 10rem;
    display: flex;
    align-items: center;
    background-color: #ff7a7a;
    height: 100%;
  }
  &_right {
    flex: 1;
  }
}
</style>
