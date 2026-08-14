<script setup lang="ts">
import { isString } from 'remeda';

import type { NavMenuMenuItem } from './types';

defineProps<{
  item: NavMenuMenuItem;
}>();

defineOptions({
  name: 'NavMenuItem',
});
</script>

<template>
  <template v-if="'children' in item && !item.leaf">
    <el-sub-menu :index="item.path">
      <template #title>
        <el-icon v-if="item.icon">
          <component :is="item.icon" />
        </el-icon>
        <span v-if="isString(item.label)">{{ item.label }}</span>
        <component v-else :is="item.label" />
      </template>

      <template v-if="item.groupLabel">
        <el-menu-item-group>
          <template #title>
            <span v-if="isString(item.groupLabel)">{{ item.groupLabel }}</span>
            <component v-else :is="item.groupLabel" />
          </template>
          <NavMenuItem v-for="child in item.children" :key="child.path" :item="child" />
        </el-menu-item-group>
      </template>

      <template v-else>
        <NavMenuItem v-for="child in item.children" :key="child.path" :item="child" />
      </template>
    </el-sub-menu>
  </template>

  <template v-else-if="!('children' in item) || item.leaf">
    <el-menu-item :index="item.path">
      <el-icon v-if="item.icon && item.icon?.props?.icon !== '#'">
        <component :is="item.icon" />
      </el-icon>
      <span v-if="typeof item.label === 'string'" class="truncate">{{ item.label }}</span>
      <component v-else :is="item.label" />
    </el-menu-item>
  </template>
</template>
