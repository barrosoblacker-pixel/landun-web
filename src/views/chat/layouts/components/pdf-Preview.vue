<template>
  <div class="preview-dialog">
    <el-dialog :append-to-body="false" :show-close="false" id="preview_dialog" :model-value="props.open" @close="handleClose">
      <AiPdfPreview v-if="props.open" :positionsLocation="props.positionsLocation" :url="props.url || ''" :open="props.open" />
    </el-dialog>
  </div>
</template>

<script setup>
import AiPdfPreview from '@/components/biz/AiPdfPreview.vue';
const props = defineProps({
  url: {
    type: String,
    default: '',
  }, // pdf文件地址
  open: {
    type: Boolean,
    default: false,
  }, // 是否打开预览弹窗
  positionsLocation: {
    type: Array,
    default: () => [],
  }, //图片的位置信息
});
const emit = defineEmits(['update:open']);

// 处理弹窗关闭事件
const handleClose = () => {
  emit('update:open', false);
};
</script>

<style lang="scss" scoped></style>
