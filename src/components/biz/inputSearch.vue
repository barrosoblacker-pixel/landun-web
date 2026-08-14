<template>
  <!-- 搜索输入框 -->
  <el-input
    @change="handleInputChange"
    class="!rounded-10 search-input"
    v-model="searchName"
    clearable
    maxlength="50"
    :style="{ width: inputWidth }"
    :placeholder="hintText">
    <template #prefix>
      <el-icon class="cursor-pointer el-input__icon" @click="handleSearchClick"><search /></el-icon>
    </template>
  </el-input>
</template>

<script setup>
import { Search } from '@element-plus/icons-vue';
import { ref } from 'vue';
const emit = defineEmits(['search-change', 'search-click']);
const searchName = ref('');
const props = defineProps({
  hintText: {
    type: String,
    default: '请输入关键字',
  },
  inputWidth: {
    type: String,
    default: '100px',
  },
});
const hintText = props.hintText;
const inputWidth = props.inputWidth;
// 处理输入变化
const handleInputChange = () => {
  emit('search-change', searchName.value);
};
// 处理搜索图标点击
const handleSearchClick = () => {
  emit('search-click', searchName.value);
};
const clearFun = () => {
  searchName.value = '';
};
// const inputFn = debounceFn(getInputFn, 800);
// 输入框内容变化时触发
// function getInputFn(val) {
//   emit('search-input', val);
// }
defineExpose({
  clearFun,
});
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
