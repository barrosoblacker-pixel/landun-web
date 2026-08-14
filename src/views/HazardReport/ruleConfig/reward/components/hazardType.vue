<script setup lang="ts">
import { queryCategoryContainType } from '@/data/hazardReport/hazard_reportApi';
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import HazardTypeTab from './hazardTypeTab.vue';
import { TabPaneName } from 'element-plus';
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';

const props = defineProps<{
  type: string;
}>();

defineEmits<{
  refresh: [];
}>();

const activeTabPaneName = ref<TabPaneName>('');

// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value || {};
const { projectId, sectionId } = storeToRefs(useSectionStore());

const { data, runAsync, loading } = useRequest(queryCategoryContainType, {
  manual: true,
});

const originData = computed(() => data?.value?.data);

// whenBidLoaded(() => {
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  type: props.type,
}).then(() => {
  activeTabPaneName.value = originData.value?.[0]?.name ?? '';
});
// });
</script>

<template>
  <div class="min-h-48" v-loading="loading">
    <el-tabs v-model="activeTabPaneName" tab-position="left">
      <template v-for="item in originData" :key="item.id">
        <el-tab-pane :name="item.name" :label="item.name">
          <HazardTypeTab v-if="item.name === activeTabPaneName" :category-id="item.id" @refresh="$emit('refresh')" />
        </el-tab-pane>
      </template>
    </el-tabs>
  </div>
</template>
