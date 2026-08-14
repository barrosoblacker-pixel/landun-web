<template>
  <div class="">
    <!-- 部门-dialog -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <el-form ref="deptFormRef" :model="departForm" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门名称" prop="departmentName">
              <el-input maxlength="20" show-word-limit v-model="departForm.departmentName" placeholder="请输入部门名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="编码" prop="codeId">
              <template #label>
                <span>编码 </span>
                <span style="color: #999; font-size: 12px; font-weight: normal">用于人员/设备编码的生成</span>
              </template>
              <el-input v-model="departForm.codeId" placeholder="仅支持输入两位数例：00、01、99" maxlength="2" @blur="formatCode" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="sort">
              <el-input type="number" min="0" v-model="departForm.sort" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="departForm.status" placeholder="请选择" :disabled="isDisabled">
                <el-option label="启用" value="0" />
                <el-option label="禁用" value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import type { DepartPositionType } from '../departPositionTypes';
import { ElMessage } from 'element-plus';
import { addDepartment, updateDepartment } from '@/data/departPosition';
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
const dialogVisible = ref(false);
const submitLoading = ref(false);
const isDisabled = ref(false);
const deptFormRef = ref();
const emit = defineEmits(['refreshData']);
let departForm = ref<DepartPositionType>({
  sort: 0,
  status: '0',
});
const rules = {
  departmentName: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
  sort: [{ required: true, message: '请输入排序', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
};
function formatCode() {
  if (departForm.value.codeId && departForm.value.codeId.length === 1 && !isNaN(Number(departForm.value.codeId))) {
    departForm.value.codeId = '0' + departForm.value.codeId;
  }
}
let dialogType: string = 'add';
function showDialog(type: string, row?: DepartPositionType) {
  dialogType = type;
  if (type == 'edit') {
    dialogTitle.value = '编辑部门';
    departForm.value = { ...row, departmentName: row?.name };
  } else {
    dialogTitle.value = '新增部门';
  }
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  departForm.value = { id: '', sort: 0, status: '0' };
}
function submitForm() {
  //提交
  deptFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      submitLoading.value = true;
      if (dialogType == 'edit') {
        updateDepartment({
          ...departForm.value,
          orgId: props.orgId || props.supervisionId || props?.departInfo?.orgId || props?.departInfo?.supervisionId,
        })
          .then(() => {
            ElMessage.success('操作成功！');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addDepartment({
          ...departForm.value,
          orgId: props.orgId || props.supervisionId || props?.departInfo?.orgId || props?.departInfo?.supervisionId,
        })
          .then(() => {
            ElMessage.success('操作成功！');
            dialogVisible.value = false;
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
<style scoped lang="scss"></style>
