<script setup>
import { ref, reactive } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const loading = ref(false);
const emit = defineEmits(['save']);
// 对话框显示状态
const levelDialogVisible = ref(false);
const isEditMode = ref(false); // 新增：编辑模式标志
const currentLevelId = ref(''); // 新增：当前编辑的级别ID
// 表单数据
const level = reactive({
  levelName: '',
});

// 取消按钮事件
const handleCancel = () => {
  levelDialogVisible.value = false;
  resetForm();
};

const handleClose = (done) => {
  resetForm();
  done();
};

const handleSave = async () => {
  loading.value = true;
  try {
    const dataToSave = { ...level };
    if (isEditMode.value && currentLevelId.value) {
      dataToSave.id = currentLevelId.value; // 添加ID用于编辑
    }
    await emit('save', dataToSave, isEditMode.value);
    levelDialogVisible.value = false;
    resetForm();
  } finally {
    loading.value = false;
  }
};

/**
 * 将一个源对象（source）的属性值，逐一复制到响应式目标对象（target）上。
 * 注意：不会添加新的属性，只会更新 target 中已有的属性。
 *
 * @param target - 目标对象（通常是 reactive 创建的响应式对象）
 * @param source - 源对象（包含要重置的字段和值）
 */
const resetReactive = (target, source) => {
  // 遍历 source 对象中的每个键
  for (const key in source) {
    // 确保这个 key 是 source 对象自身的属性，而不是原型链上的
    if (Object.prototype.hasOwnProperty.call(target, key)) {
      // 将 source 中的属性值赋值到 target 中对应的字段上
      target[key] = source[key];
    }
  }
};
const resetForm = () => {
  resetReactive(level, {
    levelName: '',
  });
};

const open = (levelData = null, edit = false) => {
  isEditMode.value = edit;
  if (levelData) {
    level.levelName = levelData.levelName || levelData.name || '';
    currentLevelId.value = levelData.id || '';
  } else {
    resetForm();
  }
  levelDialogVisible.value = true;
};

// 暴露方法给父组件
defineExpose({
  open,
});
</script>

<template>
  <DefaultDialog destroy-on-close v-model="levelDialogVisible" :title="isEditMode ? '重命名' : '新增级别'" width="600px" :before-close="handleClose">
    <el-form :model="level" label-position="top" v-loading="loading">
      <el-form-item>
        <el-input v-model="level.levelName" placeholder="请输入级别名称"></el-input>
      </el-form-item>
    </el-form>
    <!-- 底部按钮 -->
    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSave" v-loading="loading">保存</el-button>
    </template>
  </DefaultDialog>
</template>
<style scoped lang="scss"></style>
