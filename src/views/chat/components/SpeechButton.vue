<script setup lang="ts">
import { Headset, VideoPause } from '@element-plus/icons-vue';
import { useSpeech } from '@/hooks/chat/useSpeech';

const props = defineProps<{
  content: string;
}>();

const { audioRef, handleRead, isPlaying } = useSpeech(props.content);
</script>

<template>
  <div class="speech-button-container">
    <el-tooltip :content="isPlaying ? '暂停' : '朗读'" placement="top">
      <el-button :icon="isPlaying ? VideoPause : Headset" size="small" circle @click="handleRead" />
    </el-tooltip>
    <audio ref="audioRef" style="display: none"></audio>
  </div>
</template>

<style scoped>
.speech-button-container {
  display: inline-block;
  margin-left: 8px;
}
</style>
