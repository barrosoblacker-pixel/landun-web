<script setup lang="ts">
import EpFold from '~icons/ep/fold';
import Fa6SolidGear from '~icons/fa6-solid/gear';

defineProps<{
  menuCollapse: boolean;
}>();

const emit = defineEmits<{
  toggleMenu: [];
}>();
</script>

<template>
  <div class="app-top-bar">
    <el-card body-class="p-0 h-full" class="h-12 border-l-none border-r-none border-t-none rounded-none" shadow="never">
      <div class="flex flex-row h-full px-4 justify-between gap-4">
        <div class="flex flex-row items-center h-full">
          <el-icon @click="emit('toggleMenu')" class="cursor-pointer transition" :class="{ 'scale-[-1]': menuCollapse }" :size="22">
            <EpFold />
          </el-icon>
        </div>
        <div class="flex flex-row gap-4">
          <el-button link>
            <el-icon>
              <Fa6SolidGear />
            </el-icon>
            <span>系统管理</span>
          </el-button>
          <el-popover>
            <template #reference>
              <div class="h-full flex flex-row items-center">
                <el-avatar :size="36" />
              </div>
            </template>
          </el-popover>
        </div>
      </div>
    </el-card>
  </div>
</template>
