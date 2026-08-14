<template>
  <div class="">
    <!-- 账号-dialog -->
    <DefaultDialog title="新增账号" v-model="dialogVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <el-form ref="formRef" :model="formObj" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="userName">
              <el-input maxlength="20" v-model="formObj.userName" placeholder="请输入真实姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号码" prop="phoneNumber">
              <el-input maxlength="11" v-model="formObj.phoneNumber" placeholder="请输入手机号码" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证号码" prop="idNumber">
              <el-input maxlength="18" v-model="formObj.idNumber" placeholder="请输入身份证号码" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import type { AccountType } from '../accountManageTypes';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { addAccountService } from '@/data/accountManage/accountManage';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formObj = ref<AccountType>({});
const rules = {
  userName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  phoneNumber: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/,
      message: '请输入正确的手机号',
      trigger: 'blur',
    },
  ],
  idNumber: [
    { required: true, message: '请输入身份证号', trigger: 'change' },
    {
      required: true,
      pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[Xx0-9]?$/,
      message: '请输入正确的身份证号',
      trigger: 'blur',
    },
  ],
};
function showDialog() {
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formObj.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true;
      addAccountService(formObj.value)
        .then(() => {
          dialogVisible.value = false;
          ElMessage.success('操作成功!');
          emit('refreshData');
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped></style>
