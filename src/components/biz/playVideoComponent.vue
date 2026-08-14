src/components/biz/SectionSelectGroup/composable.ts src/components/biz/SectionSelectGroup/PlayVideoComponent.vue
src/components/biz/SectionSelectGroup/SectionSelectGroup.vue
<template>
  <div>
    <!-- 视频播放 -->
    <DefaultDialog title="视频" v-model="videoDialogVisible" width="50%" destroy-on-close>
      <video style="height: 500px; width: 100%" controls autoplay :src="videoUrl"></video>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { defile } from '@/utils/jsencrypt';
import DefaultDialog from './DefaultDialog.vue';
import { ref } from 'vue';
const videoUrl = ref('');
const videoDialogVisible = ref(false);
function showDialog(url) {
  videoUrl.value = url ? defile(url) : '';
  videoDialogVisible.value = true;
}
defineExpose({
  showDialog,
});
</script>
