<template>
  <div>
    <VueSignaturePad class="line" ref="signaturePad" :options="signOptions" :width="width" :height="height" />
    <el-space class="mt10" v-if="isShowClearBtn">
      <el-button @click="clearSign">清屏</el-button>
    </el-space>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
defineProps({
  width: {
    type: String,
    default: '400px',
  },
  height: {
    type: String,
    default: '200px',
  },
  isShowClearBtn: {
    type: Boolean,
    default: true,
  },
});
const signaturePad = ref();

const signOptions = ref({
  backgroundColor: '#ffff',
  penColor: '#000000',
  minWidth: 0,
  maxWidth: 2.5,
});

// 撤销电子签名
const unDoSign = () => {
  signaturePad.value.undoSignature();
};

// 清空电子签名
const clearSign = () => {
  signaturePad.value.clearSignature();
};

// 保存并上传电子签名
const saveUploadSign = async () => {
  const { isEmpty, data } = signaturePad.value.saveSignature();
  if (isEmpty) return;

  return data;
};

const resize = () => {
  signaturePad.value.resizeCanvas();
};

defineExpose({ saveUploadSign, resize, clearSign, unDoSign });
</script>

<style lang="scss" scoped></style>
<style scoped>
.box {
  width: 300px;
  height: 150px;
  border: 1px solid #dcdfe6;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.box .vue-esign-container {
  /* 假定这是你的 <vue-esign> 组件的容器类 */
  flex-grow: 1; /* 让画板占据尽可能多的空间 */
}

.box button {
  margin-left: 10px; /* 按钮之间的间距 */
}

.line {
  /* border: 1px solid #333; */
  z-index: 999999;
  background-color: #f9f9f9;
}
</style>
