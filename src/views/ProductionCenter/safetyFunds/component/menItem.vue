<template>
  <div class="flex h-full">
    <div class="w-full h-full pr-[16px] rounded-[8px] bg-[#F0F0F0]">
      <div class="flex justify-center items-center py-4 text-4">
        <!-- <el-icon size="17" color="#9d9d9d">
          <QuestionFilled />
        </el-icon> -->
        <p class="ml-1">子目分类</p>
      </div>
      <div class="h-[calc(100%-80px)] overflow-auto">
        <el-menu :default-active="selectValue" class="bg-[#F0F0F0]">
          <el-menu-item :index="item.id" v-for="item in menuitemList" :key="item.id" @click="handleSelect(item)">
            <template #title>
              <!-- negativeList 显示负面清单 -->
              <el-tooltip style="width: 100px !important" effect="dark" :content="item.negativeList" placement="top-start" popper-class="menuTooltip">
                <el-icon class="menu-icon" size="17" color="#9d9d9d">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>

              <div class="menu-label">
                <el-tooltip effect="dark" :content="item.label" placement="top-start">
                  {{ item.label }}
                </el-tooltip>
              </div>
            </template>
          </el-menu-item>
        </el-menu>
      </div>
    </div>
  </div>
</template>

<script setup>
import { QuestionFilled } from '@element-plus/icons-vue';
import { ref, onMounted, computed } from 'vue';
/**
 * menuitemList 的数据接渲染的字段是 label 和id
 */
const props = defineProps({
  menuitemList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['handleSelect']);

const selectValue = ref();
const menuitemList = computed(() => {
  return props.menuitemList;
});

selectValue.value = props.menuitemList[0].id;
// 点击事件
const handleSelect = (item) => {
  selectValue.value = item.id;
  emit('handleSelect', item);
};
onMounted(() => {});
</script>

<style lang="scss" scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}
.el-menu {
  border-right: 0px;
}
.menu-icon {
  color: #9d9d9d !important; /* 强制指定颜色 */
}

.menu-label {
  /* 关键属性组合 */
  white-space: nowrap; /* 禁止文本换行 */
  overflow: hidden; /* 隐藏超出部分 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */

  /* 确保有足够的宽度来显示文本 */
  flex: 1;
  min-width: 0; /* 解决flex容器下文本不截断的问题 */
}
:global(.menuTooltip) {
  max-width: 300px !important;
}
</style>
