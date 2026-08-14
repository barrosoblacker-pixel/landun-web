<template>
  <div class="flex items-center gap-2">
    <span class="font-600">{{ title }}</span>
    <div v-for="(item, index) in menuList" :key="item.name" @click="menuClick(index)">
      <el-button :size="'small'" type="primary" plain>{{ item.name }}</el-button>
    </div>
    <!-- <el-dropdown v-if="showDropdown">
      <el-icon size="18" color="#377cf2">
        <CirclePlusFilled />
      </el-icon>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click="menuClick(index)" v-for="(item, index) in menuList" :key="item.name">
            {{ item.name }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown> -->
  </div>
</template>
<script setup lang="ts">
// import { CirclePlusFilled } from '@element-plus/icons-vue';
import { PropType } from 'vue';

type MenuItem = {
  name: string;
  fn: () => void;
};

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  menuList: {
    type: Array as PropType<MenuItem[]>,
    default: () => [],
  },
  showDropdown: {
    type: Boolean,
    default: true,
  },
});

const menuClick = (index: number) => {
  const fn = props.menuList[index].fn;
  if (typeof fn === 'function') {
    fn(); // ✅ 直接执行父组件传来的函数
  } else {
    console.warn(`未定义 action: ${props.menuList[index].name}`);
  }
};
</script>
<style lang="scss" scoped></style>
