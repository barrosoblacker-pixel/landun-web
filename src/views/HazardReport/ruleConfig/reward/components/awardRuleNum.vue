<script setup lang="ts">
import { Delete } from '@element-plus/icons-vue';
defineProps<{
  prepend: string;
  append: string;
}>();

const [keyName] = defineModel<number>('keyName', {
  set(v) {
    return v?.toString();
  },
});
const [val] = defineModel<number>('val', {
  set(v) {
    return v?.toString();
  },
});

const emit = defineEmits<{
  save: [];
  delete: [];
}>();

function submit() {
  if (keyName.value && val.value) {
    emit('save');
  }
}
</script>

<template>
  <el-card class="w-full" shadow="never">
    <div class="w-full flex flex-row justify-between items-center">
      <div class="min-w-28">{{ prepend }}</div>
      <div>
        <el-input-number
          :min="1"
          controls-position="right"
          step-strictly
          :step="1"
          v-model="keyName"
          class="max-w-64"
          placeholder="请输入"
          @change="submit" />
      </div>
      <div>{{ append }}</div>
      <div>
        <el-input-number
          :min="1"
          controls-position="right"
          step-strictly
          :step="1"
          v-model="val"
          class="max-w-64"
          placeholder="请输入"
          @change="submit">
        </el-input-number>
      </div>
      <div>蓝盾币</div>
      <div>
        <el-button link plain :icon="Delete" color="red" class="cursor-pointer" @click="$emit('delete')" style="vertical-align: -2px"></el-button>
      </div>
    </div>
  </el-card>
</template>
