<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue';
import { reactive } from 'vue';
const defaultSize = reactive(['default', 'small', 'large']);

withDefaults(
  defineProps<{
    uploadType?: UpLoadButtonType;
    // 是否禁用
    disabled?: boolean;
    fileType: Array<string>;
    // 是否显示提示
    isShowTip?: boolean;
    showTips?: boolean;
    // 按钮尺寸
    size?: string;
    btnText?: string;
    plain?: boolean;
    link?: boolean;
  }>(),
  {
    uploadType: 'button',
    disabled: false,
    isShowTip: true,
    size: 'default',
    btnText: '上传',
    plain: false,
    link: false,
    showTips: true,
  }
);
</script>
<template>
  <div>
    <div class="button" v-if="uploadType === 'button' || uploadType === 'link'">
      <el-button
        :link="uploadType === 'link'"
        :disabled="disabled"
        type="primary"
        :plain="plain"
        :size="defaultSize.includes(size) ? (size as 'default' | 'small' | 'large') : 'default'"
        >{{ btnText }}</el-button
      >
    </div>
    <div v-if="uploadType === 'picture'">
      <!-- class="avatar-uploader-icon" -->
      <el-icon><Plus /></el-icon>
    </div>
    <slot name="custom"></slot>
  </div>
</template>
<style scoped lang="scss">
.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
