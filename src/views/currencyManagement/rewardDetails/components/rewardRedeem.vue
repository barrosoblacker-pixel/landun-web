<template>
  <DefaultDialog :title="'奖励兑现'" v-model="visible" width="600px" @close="handleClose">
    <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item prop="deductionAmount" label="兑现蓝盾币">
            <el-input-number
              v-model="formData.deductionAmount"
              :precision="2"
              :step="1"
              :min="0"
              align="left"
              :placeholder="'请输入'"
              class="!w-full"
              controls-position="right" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="兑现人">
            <el-input v-model="formData.redeemerNames" disabled placeholder="自动带入" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item prop="issuerName" label="奖励发放人">
            <el-input v-model="formData.issuerName" disabled placeholder="自动带入" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="settlementDate" label="兑现日期">
            <el-date-picker
              :disabled-date="registrationDataDis"
              v-model="formData.settlementDate"
              type="date"
              placeholder="请选择"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              class="!w-full" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item prop="url">
        <template #label>
          <span>兑现证明</span>
          <span class="text-#999 text-12px mb-10px pl-2">仅支持上传 jpeg/jpg/png 格式文件</span>
        </template>
        <div class="w-full">
          <FileUpload upload-type="picture" v-model="formData.url" :file-type="['jpeg', 'jpg', 'png']" @change="handleFileChange">
            <template #default>
              <el-icon size="24" class="text-#999"><Plus /></el-icon>
            </template>
          </FileUpload>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="flex justify-center gap-15px">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确认</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import dayjs from 'dayjs';

import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);

import { deductionAmount } from '@/data/hazardReport/rewardDetailsApi';

const visible = ref(false);
const submitting = ref(false);
const formRef = ref(null);
const maxAmount = ref(999999);

const formData = reactive({
  deductionAmount: undefined,
  identityIds: [],
  redeemerNames: '',
  issuerName: '',
  settlementDate: dayjs().format('YYYY-MM-DD'),
  url: [],
  projectId: '',
  orgId: '',
});

const registrationDataDis = (time) => {
  return time.getTime() > new Date().getTime();
};

const validateAmount = (rule, value, callback) => {
  if (value > maxAmount.value) {
    callback(new Error('兑现金额不可大于剩余奖励'));
  } else {
    callback();
  }
};

const rules = {
  deductionAmount: [
    { required: true, message: '请输入兑现金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' },
    { validator: validateAmount, trigger: 'blur' },
  ],
  settlementDate: [{ required: true, message: '请选择兑现日期', trigger: 'change' }],
  // url: [{ required: true, message: '请上传兑现证明', trigger: 'change' }],
  issuerName: [{ required: true, message: '请选择奖励发放人', trigger: 'blur' }],
};

// 打开弹窗
const open = (rows) => {
  const selectedRows = Array.isArray(rows) ? rows : [rows];
  console.log('selectedRows: ', selectedRows);
  visible.value = true;

  // 计算总剩余奖励 (在线学习 + 奖励隐患 - 已兑现)
  maxAmount.value = selectedRows.reduce((acc, row) => {
    const remaining = Number(row.onlineStudy || 0) + Number(row.rewardHiddenDanger || 0) - Number(row.deductionAmount || 0);
    return acc + Math.max(0, remaining);
  }, 0);

  // 拼接姓名和ID
  formData.redeemerNames = selectedRows.map((row) => row.name).join(', ');
  formData.identityIds = selectedRows.map((row) => row.identityId);

  formData.issuerName = userIdentity.value?.name ?? '-';
  formData.deductionAmount = undefined;
  formData.settlementDate = dayjs().format('YYYY-MM-DD');
  formData.url = [];
  formData.projectId = selectedRows[0]?.projectId || '';
  formData.orgId = selectedRows[0]?.orgId || '';

  if (formRef.value) {
    formRef.value.clearValidate();
  }
};

const handleClose = () => {
  formRef.value?.resetFields();
};

const handleFileChange = (files) => {
  formData.url = files;
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const submitData = {
          ...formData,
          url: (formData.url || []).map((item) => item.id).filter(Boolean),
        };
        await deductionAmount(submitData);
        ElMessage.success('奖励兑现成功');
        visible.value = false;
        emit('success');
      } catch (error) {
        console.error('兑现失败:', error);
        ElMessage.error('兑现失败，请重试');
      } finally {
        submitting.value = false;
      }
    }
  });
};

const emit = defineEmits(['success']);

defineExpose({
  open,
});
</script>

<style scoped lang="scss">
:deep(.el-form-item__label) {
  padding-bottom: 8px !important;
  font-weight: 500;
}

.cursor-help {
  cursor: help;
}
</style>
