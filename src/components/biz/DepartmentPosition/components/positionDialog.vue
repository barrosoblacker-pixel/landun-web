<template>
  <div class="">
    <!-- 岗位-dialog -->
    <DefaultDialog :title="dialogTitle" v-model="postVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <el-form ref="postFormRef" :model="postForm" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="岗位名称" prop="postName">
              <el-input maxlength="20" show-word-limit v-model="postForm.postName" placeholder="请输入岗位名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编码" prop="codeId">
              <template #label>
                <span>编码 </span>
                <span style="color: #999; font-size: 12px; font-weight: normal">用于人员/设备编码的生成</span>
              </template>
              <el-input v-model="postForm.codeId" placeholder="仅支持输入两位数例：00、01、99" maxlength="2" @blur="formatCode" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="postSort">
              <el-input type="number" min="0" v-model="postForm.postSort" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="postForm.status" placeholder="请选择" :disabled="isDisabled">
                <el-option label="启用" value="0" />
                <el-option label="禁用" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import type { PostType } from '../departPositionTypes';
import { ElMessage } from 'element-plus';
import { addPost, updatePost } from '@/data/departPosition';
import DefaultDialog from '../../DefaultDialog.vue';
const props = defineProps({
  orgId: {
    type: String,
    default: null,
  },
  supervisionId: {
    type: String,
    default: null,
  },
  departInfo: {
    type: Object,
    default: () => {},
  },
});
const dialogTitle = ref('');
const postVisible = ref(false);
const submitLoading = ref(false);
const isDisabled = ref(false);
const postFormRef = ref();
const emit = defineEmits(['refreshData']);
let postForm = ref<PostType>({
  postSort: 0,
  status: '0',
});
const rules = {
  postName: [{ required: true, message: '请输入岗位名称', trigger: 'blur' }],
  postSort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
};
function formatCode() {
  if (postForm.value.codeId && postForm.value.codeId.length === 1 && !isNaN(Number(postForm.value.codeId))) {
    postForm.value.codeId = '0' + postForm.value.codeId;
  }
}
let dialogType: string = 'add';
function showDialog(type: string, row?: PostType) {
  dialogType = type;
  if (type == 'edit') {
    dialogTitle.value = '编辑岗位';
    postForm.value = { ...row, postName: row?.name, postSort: row?.sort, departmentId: row?.id };
  } else {
    postForm.value.departmentId = row?.id;
    dialogTitle.value = '新增岗位';
  }
  postVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  postVisible.value = false;
  postForm.value = { postSort: 0, status: '0' };
}
// 提交
function submitForm() {
  postFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true;
      if (dialogType == 'edit') {
        updatePost({ ...postForm.value, orgId: props.orgId || props.supervisionId || props?.departInfo?.orgId || props?.departInfo?.supervisionId })
          .then(() => {
            ElMessage.success('操作成功！');
            postVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addPost({ ...postForm.value, orgId: props.orgId || props.supervisionId || props?.departInfo?.orgId || props?.departInfo?.supervisionId })
          .then(() => {
            ElMessage.success('操作成功！');
            postVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped></style>
