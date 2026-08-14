<template>
  <div class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card" @tab-change="handleClick">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <component ref="componentRef" :is="componentName" :activeName="activeName"></component>
    </div>
  </div>
</template>

<script setup>
import homeworkType from './component/HomeworkType.vue'; // 作业工种
import equipmentType from './component/EquipmentType.vue'; // 设备类型
import { markRaw, ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
const activeName = ref('homeworkType');
const tabPanes = [
  { name: 'homeworkType', label: '作业工种' },
  { name: 'equipmentType', label: '设备类型' },
];
const componentName = ref(markRaw(homeworkType));
const handleClick = (name) => {
  activeName.value = name;
};

watch(
  activeName,
  (val) => {
    switch (val) {
      case 'homeworkType':
        componentName.value = markRaw(homeworkType);
        break;
      case 'equipmentType':
        componentName.value = markRaw(equipmentType);
        break;
    }
  },
  { immediate: true }
);

onMounted(() => {
  const route = useRoute();
  if (route.query.active) {
    activeName.value = route.query.active;
  }
});
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;
</style>
