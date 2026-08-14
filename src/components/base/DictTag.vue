<template>
  <div>
    <template v-for="(item, index) in options">
      <template v-if="values.includes(String(item.value))">
        <el-tag v-if="item.elTagType == 'waiting'" v-bind="$attrs" class="light" :key="item.value" :index="index">
          {{ item.label + ' ' }}
        </el-tag>
        <el-tag
          v-else
          :disable-transitions="true"
          :key="item.value + ''"
          :index="index"
          v-bind="$attrs"
          :type="(item.elTagType as ElTagType) ?? 'primary'">
          {{ item.label + ' ' }}
        </el-tag>
      </template>
    </template>
    <template v-if="unlatch && showValue">
      {{ unMatchArray }}
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface PropsVo {
  options: DictDataOption[] | null;
  // 当前的值
  value: number | string | Array<number | string>;
  // 当未找到匹配的数据时，显示value
  showValue?: boolean;
  separator?: string;
}
const props = withDefaults(defineProps<PropsVo>(), {
  options: null,
  value: '',
  showValue: true,
  separator: ',',
});
const values = computed(() => {
  if (props.value == '' || props.value == null || typeof props.value == 'undefined') return [];
  return Array.isArray(props.value) ? props.value.map((item) => '' + item) : String(props.value).split(props.separator);
});

const unlatch = computed(() => {
  if (props.options?.length == 0 || props.value == '' || props.value == null || typeof props.value == 'undefined') return false;
  // 传入值为非数组
  values.value.forEach((item) => {
    if (!props?.options?.some((v) => v.value == item)) {
      return true; // 如果有未匹配项，将标志设置为true
    }
  });
  return false; // 返回标志的值
});

const unMatchArray = computed(() => {
  // 记录未匹配的项
  const itemUnMatchArray: Array<string | number> = [];
  if (props.value !== '' && props.value !== null && typeof props.value !== 'undefined') {
    values.value.forEach((item) => {
      if (!props.options?.some((v) => v.value == item)) {
        itemUnMatchArray.push(item);
      }
    });
  }
  // 没有value不显示
  return handleArray(itemUnMatchArray);
});

const handleArray = (array: Array<string | number>) => {
  if (array.length == 0) return '';
  return array.reduce((pre, cur) => {
    return pre + ' ' + cur;
  });
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}
.light {
  color: var(--el-color-waiting-100);
  background-color: var(--el-color-waiting-light-100);
  border: 1px solid var(--el-color-waiting-border-100);
}
/*
 纯文本的显示样式 在组件上加上类名 text-tag 
 text-tag 放下面 防止被覆盖
*/

.text-tag {
  background-color: transparent;
  border-width: 0;
  /* font-size: 12px; */
}
</style>
