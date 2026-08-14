<script setup lang="ts">
import { provide, ref } from 'vue';
import { ProjectManagementInjectKey } from './composable';
import SupervisionProject from './SupervisionProject.vue';
import SupervisionList from './SupervisionList.vue';
import ProjectSection from './ProjectSection.vue';

const editingSupervisionId = ref<string>();
const editingProjectId = ref<string>();
const editingSectionId = ref<string>();

const navIndex = ref(0);
provide(ProjectManagementInjectKey, {
  navIndex,
  editingSupervisionId,
  editingProjectId,
  editingSectionId,
});
</script>

<template>
  <div class="flex flex-row w-full h-full">
    <SupervisionList v-show="navIndex === 0" />
    <SupervisionProject v-if="navIndex === 1" />
    <ProjectSection v-if="navIndex === 2" />
  </div>
</template>
