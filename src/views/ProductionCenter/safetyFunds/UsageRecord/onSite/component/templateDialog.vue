<template>
  <div>
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="dialogRef"
      title="请选择"
      v-model="dialogVisible"
      width="800px"
      @close="dialogClose"
      class="dialogClass">
      <div class="w-full h-400px">内容</div>
      <template #footer>
        <div class="flex justify-between items-center" v-if="dialogType != 'details'">
          <el-button @click="dialogClose">取 消</el-button>
          <el-button type="primary" @click="dialogConfirm" :loading="loading">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, defineEmits } from 'vue';
const emit = defineEmits(['parentCallBackFun']);
const loading = ref(false);
// 打开弹窗
const dialogVisible = ref(false);
const dialogType = ref('');
const dialogOpen = async (val, type) => {
  dialogType.value = type;
  if (type === 'details' && val.length != 0) {
    // TODO
  } else {
    // TODO
  }
  dialogVisible.value = true;
};
// 关闭弹款
const dialogClose = () => {
  dialogVisible.value = false;
  // TODO
};
// 确定  抛出选择的签认记录
const dialogConfirm = () => {
  emit('parentCallBackFun', selectedSignUsers.value);
  dialogClose();
};
defineExpose({
  dialogOpen,
});
</script>

<style lang="scss" scoped></style>
