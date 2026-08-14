<template>
  <div class="">
    <!-- 账号-dialog -->
    <DefaultDialog title="账号冻结" v-model="dialogVisible" destroy-on-close append-to-body width="550px" @close="dialogClosed">
      <el-form ref="formRef" :model="formObj" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="账号" prop="accountStr">
              <el-input disabled maxlength="20" v-model="formObj.accountStr" placeholder="请输入账号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="冻结类型" prop="freezeType">
              <el-select v-model="formObj.freezeType" placeholder="请选择冻结类型" style="width: 240px">
                <el-option v-for="item in FREEZE_TYPE_OPTS" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="formObj.freezeType == 'DEADLINE'">
          <el-col :span="24">
            <el-form-item label="冻结日期" prop="freezeTime">
              <el-date-picker
                value-format="YYYY-MM-DD"
                date-format="YYYY/MM/DD"
                :disabled-date="disabledDate"
                v-model="formObj.freezeTime"
                type="date"
                placeholder="请选择日期" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="冻结原因" prop="freezeReason">
              <el-input maxlength="200" type="textarea" v-model="formObj.freezeReason" placeholder="请输入冻结原因" />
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
import { ElMessage, ElMessageBox } from 'element-plus';
import { FREEZE_TYPE_OPTS } from '../accountManageEmus';
import type { AccountType, FreezeType } from '../accountManageTypes';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { updateAccountService } from '@/data/accountManage/accountManage';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formObj = ref<FreezeType>({});
const rules = {
  accountStr: [{ required: true, message: '账号不能为空', trigger: 'blur' }],
  freezeReason: [{ required: true, message: '请输入冻结原因', trigger: 'blur' }],
  freezeType: [{ required: true, message: '请选择冻结类型', trigger: 'blur' }],
  freezeTime: [{ required: true, message: '请选择冻结时间', trigger: 'blur' }],
};
const disabledDate = (time: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 将今天的小时、分钟、秒和毫秒归零
  return time < today; // 返回 true 的日期将被禁用
};
let selectedRow = ref<AccountType[]>([]);
function showDialog(rows?: AccountType[]) {
  selectedRow.value = rows ? [...rows] : [];
  formObj.value.accountStr = selectedRow.value.map((item) => item.loginAccount).toString();
  formObj.value.accountIds = selectedRow.value.map((item) => item.id);
  formObj.value.operateFlag = 'freeze';
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  selectedRow.value = [];
  formObj.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true;
      // formObj.value.freezeTime = formObj.value.freezeTime+ ' ' + '23:59:59'
      ElMessageBox.confirm(`是否确认冻结账号${formObj.value.accountStr}！`, '系统提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        updateAccountService(formObj.value)
          .then(() => {
            ElMessage.success('操作成功!');
            emit('refreshData');
            dialogVisible.value = false;
          })
          .finally(() => {
            submitLoading.value = false;
          });
      });
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped></style>
