<template>
  <div class="">
    <!-- 文字替换 -->
    <DefaultDialog title="文字替换" width="500px" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="查找文字" prop="oldText">
                <el-input maxlength="50" show-word-limit v-model="formInfo.oldText" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="替换为" prop="newText">
                <el-input maxlength="50" show-word-limit v-model="formInfo.newText" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">开始替换</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { updateTextDepartmentResService, updateTextPostResService, updateTextWorkResService } from '@/data/responsibilitySystem';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formInfo = ref({});
const rules = {
  oldText: [
    {
      required: true,
      message: '请输入查找文字',
      trigger: 'change',
    },
  ],
  newText: [
    {
      required: true,
      message: '请输入替换文字',
      trigger: 'change',
    },
  ],
};

// 当前标段信息
const dialogType = ref('');
let selectRows = [];
function showDialog(rows, type) {
  dialogType.value = type;
  selectRows = rows;
  dialogVisible.value = true;
}
const moduleMap = {
  depart: {
    // 部门职责
    submit: () => {
      updateDepartText();
    },
  },
  post: {
    // 岗位职责
    submit: () => {
      updatePostText();
    },
  },
  work: {
    // 部门职责
    submit: () => {
      updateWorkText();
    },
  },
};
// 部门文字替换
function updateDepartText() {
  let params = createParams();
  updateTextDepartmentResService(params)
    .then(() => {
      ElMessage.success('操作成功!');
      dialogVisible.value = false;
      emit('refreshData');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 岗位职责文字替换
function updatePostText() {
  let params = createParams();
  updateTextPostResService(params)
    .then(() => {
      ElMessage.success('操作成功!');
      dialogVisible.value = false;
      emit('refreshData');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 工种职责文字替换
function updateWorkText() {
  let params = createParams();
  updateTextWorkResService(params)
    .then(() => {
      ElMessage.success('操作成功!');
      dialogVisible.value = false;
      emit('refreshData');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      moduleMap[dialogType.value].submit();
    }
  });
}
function createParams() {
  let ids = selectRows.map((item) => item.id);
  let params = { ...formInfo.value, ids };
  return params;
}

// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
