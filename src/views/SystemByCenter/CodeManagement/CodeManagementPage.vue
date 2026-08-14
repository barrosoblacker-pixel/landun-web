<template>
  <div class="production-layout-tabs-page w-full h-full flex flex-col">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card" @tab-change="handleClick">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content" v-loading="loading">
      <component ref="componentRef" :is="componentName" :activeName="activeName" :codeData="codeData" @refresh="queryData"></component>
    </div>
  </div>
</template>

<script setup>
import PersonnelCoding from './component/PersonnelCoding.vue';
import EquipmentCoding from './component/EquipmentCoding.vue';
import { markRaw, ref, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { codeManagementPage } from '@/data/codeManagement/codeManagement';
import { useLoading } from '@/composables/useLoading';

const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();

const activeName = ref('personnelCoding');
const tabPanes = [
  { name: 'personnelCoding', label: '人员编码' },
  { name: 'equipmentCoding', label: '设备编码' },
];
const componentName = ref(markRaw(PersonnelCoding));

const handleClick = (name) => {
  activeName.value = name;
  switch (name) {
    case 'personnelCoding':
      componentName.value = markRaw(PersonnelCoding);
      break;
    case 'equipmentCoding':
      componentName.value = markRaw(EquipmentCoding);
      break;
  }
  queryData();
};

const codeData = ref({});

const queryData = async () => {
  wrapLoading(async () => {
    const res = await codeManagementPage({
      orgIds: orgList.value.map((item) => item.id),
      projectId: userIdentity.value.projectId,
      typeDistinction: activeName.value === 'personnelCoding' ? 0 : 1,
    });
    if (res.code === 200 || res.code === 0) {
      codeData.value = res.data || {};
    }
  });
};

onMounted(() => {
  queryData();
});

watch(
  () => orgList.value,
  () => {
    queryData();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;

.production-layout-tabs-page {
  padding-bottom: 16px;
}

.production-layout-tabs-content {
  padding-bottom: 16px;
  border-radius: 12px;
}
</style>
