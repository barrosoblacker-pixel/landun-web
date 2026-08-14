<template>
  <div class="">
    <!-- 专业修改 -->
    <DefaultDialog :title="'专业'" width="500px" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <div>
        <el-form ref="formRef">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item>
                <el-input maxlength="50" show-word-limit v-model="major" placeholder="请输入专业" />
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
import { editUserInfer } from '@/data/userManage/UserManagementInterface';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const { userIdentity } = storeToRefs(useUserStore());
const major = ref(null);
function showDialog(data) {
  major.value = data || null;
  dialogVisible.value = true;
}

// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
}
function submitForm() {
  if (!major.value) {
    ElMessage.error('请输入专业!');
    return;
  }
  submitLoading.value = false;
  editUserInfer({
    id: userIdentity.value.id,
    orgId: userIdentity.value?.orgId,
    major: major.value,
  })
    .then(() => {
      userIdentity.value.major = major.value;
      dialogVisible.value = false;
      ElMessage.success('操作成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
