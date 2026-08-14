<template>
  <div class="">
    <!-- 资料节点数据 -->
    <DefaultDialog :width="150" :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="名称" prop="title">
                <el-input maxlength="50" show-word-limit v-model="formInfo.title" placeholder="请输入名称" />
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
import { addStudyDataDirectoryApi, editStudyDataDirectoryApi } from '@/data/onlineLearningApi/studyDataConfigApi';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});

const rules = {
  title: [
    {
      required: true,
      message: '名称不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '编辑',
  add: '新增',
};

const dialogType = ref('');
let nodeId = null;
let nodeType = null;
let curCourseId = null; //当前课程id
function showDialog(node, type, courseId) {
  nodeType = node.type;
  nodeId = node.id || null;
  curCourseId = courseId;
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  if (type == 'edit') {
    formInfo.value = { ...node };
  }
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editStudyDataDirectoryApi(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData', false);
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addStudyDataDirectoryApi(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData', false);
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let params = { ...formInfo.value, courseId: curCourseId, type: nodeType };
  if (dialogType.value == 'add') {
    params.parentId = nodeId;
  }
  //当前节点type为0，且为新增时节点类型传1，新增下级节点
  params.type = dialogType.value == 'add' ? (nodeType == 0 ? 1 : 0) : params.type;
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
