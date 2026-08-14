<template>
  <div class="">
    <!-- 内容/标准输入 -->
    <DefaultDialog
      :close-on-click-modal="false"
      :title="dialogTitle"
      width="600px"
      v-model="dialogVisible"
      destroy-on-close
      append-to-body
      @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item prop="name">
                <el-input
                  ref="inputRef"
                  :autosize="{ minRows: 18, maxRows: 20 }"
                  type="textarea"
                  maxlength="800"
                  show-word-limit
                  v-model="formInfo.name"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['updateText']);
const dialogTitle = ref('');
const inputRef = ref(null);
let formInfo = ref({});

const rules = {
  name: [
    {
      required: true,
      message: '请输入',
      trigger: 'blur',
    },
  ],
};
const titleMap = {
  content: '请输入检测内容',
  standard: '请输入标准',
};
let curIndex = 0;
const dialogType = ref('');
function showDialog(type, text, index) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  curIndex = index;
  formInfo.value.name = text || '';
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}

function submitForm() {
  if (!formInfo.value.name) {
    ElMessage.error(dialogTitle.value);
    return;
  }
  emit('updateText', dialogType.value, formInfo.value.name, curIndex);
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
