<script setup>
import { Delete } from '@element-plus/icons-vue';
import { useDebounceFn } from '@vueuse/core';

const props = defineProps({
  prepend: {
    type: String,
    required: true,
  },
  append: {
    type: String,
    required: true,
  },
  options: {
    type: Array,
    default: () => [],
  },
});

// 使用字符串类型匹配 el-tree-select
// 回显时 仅获取最后一个即可
const [keyName] = defineModel('keyName', {
  get(v) {
    let key = '';
    if (v) {
      let vArr = v.split(',');
      key = vArr[vArr.length - 1];
    }
    return key;
  },
  set(v) {
    return v;
  },
});

const [val] = defineModel('val');

const emit = defineEmits(['save', 'delete']);

const submit = useDebounceFn((inputValue) => {
  if (keyName.value && inputValue) {
    emit('save');
  }
}, 750);

// 与 1.0 同步，keyName 实际是 key 字段传参时，若选中的为2级及以上，则将每级的 key 用逗号拼成字符串提交
function handleChange(opt) {
  let keyArr = [];

  // 查找一级节点
  const parentItem = props.options.find((item) => item.value === opt);
  if (parentItem) {
    keyArr = [parentItem.value];
  } else {
    // 查找二级节点
    for (const item of props.options) {
      // 同样需要判断 children 存在
      if (item.children && Array.isArray(item.children)) {
        const childItem = item.children.find((secItem) => secItem.value === opt);
        if (childItem) {
          keyArr = [item.value, childItem.value];
          break;
        }
      }
    }
  }

  keyName.value = keyArr.join();

  if (val.value) {
    emit('save');
  }
}

const treeSelectProps = {
  checkStrictly: true,
  valueFormat: 'string', // 确保值格式为字符串
};
</script>

<template>
  <el-card class="w-full" shadow="never">
    <div class="w-full flex flex-row justify-between items-center">
      <div>{{ prepend }}</div>
      <div class="w-200px">
        <!-- 应用 props 配置 -->
        <el-tree-select v-model="keyName" :data="options" check-strictly :props="treeSelectProps" @change="handleChange" style="width: 100%" />
      </div>
      <div>{{ append }}</div>
      <div>
        <el-input-number
          :min="1"
          step-strictly
          controls-position="right"
          :step="1"
          v-model="val"
          class="max-w-64"
          placeholder="请输入"
          @input="submit" />
      </div>
      <div>蓝盾币</div>
      <div>
        <el-button link plain :icon="Delete" color="red" class="cursor-pointer" @click="emit('delete')" style="vertical-align: -2px"></el-button>
      </div>
    </div>
  </el-card>
</template>
