<template>
  <div class="w-full h-full">
    <!-- 检验报告文件上传  -->
    <DefaultDialog :show-close="true" :title="'文件上传'" v-model="visible" width="40%" destroy-on-close class="min-h-100" @close="handleClose">
      <el-form ref="reportFormRef" :model="reportForm" label-position="top" class="font-sans text-base" :rules="reportRules" v-loading="loading">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item prop="effectiveDate" label="有效日期">
              <el-date-picker
                style="width: 100%"
                type="date"
                format="YYYY-MM-DD"
                value-format="x"
                v-model="reportForm.effectiveDate"
                placeholder="请选择" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="invalidDate" label="失效日期">
              <el-date-picker
                style="width: 100%"
                v-model="reportForm.invalidDate"
                placeholder="请选择"
                type="date"
                format="YYYY-MM-DD"
                value-format="x" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item prop="fileIds" label="检验报告">
              <FileUpload
                :customModule="'DEVICE_FILE'"
                class="w-full"
                :limit="1"
                :file-type="['pdf']"
                v-model="reportForm.fileIds"
                :show-download="false">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon :size="35" color="#dce3ec" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="visible = false">取 消</el-button>
          <el-button type="primary" @click="saveReport">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import dayjs from 'dayjs'; // 引入dayjs处理日期格式
import { ref, reactive } from 'vue';

import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';

const emit = defineEmits(['saveReport']);

// 体检报告文件上传字段
const visible = ref(false);
const reportForm = ref({
  effectiveDate: '',
  invalidDate: '',
  fileIds: [],
});
const reportFormRef = ref();

// 验证失效日期不能早于有效日期
const validateInvalidDate = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请选择失效日期'));
  } else if (reportForm.value.effectiveDate && value < reportForm.value.effectiveDate) {
    callback(new Error('失效日期不能早于有效日期'));
  } else {
    callback();
  }
};

const reportRules = reactive({
  effectiveDate: [{ required: true, message: '请选择有效日期', trigger: 'change' }],
  invalidDate: [
    { required: true, message: '请选择失效日期', trigger: 'change' },
    { validator: validateInvalidDate, trigger: 'change' },
  ],
  fileIds: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (!reportForm.value?.fileIds || reportForm.value.fileIds.length === 0) {
          callback(new Error('请上传附件'));
        } else {
          callback();
        }
      },
    },
  ],
});

const handleClose = () => {
  if (!reportFormRef.value) return;
  reportFormRef.value.resetFields();
};

// 保存体检报告
const saveReport = () => {
  reportFormRef.value?.validate((valid) => {
    wrapLoading(async () => {
      if (valid) {
        const submitData = {
          ...reportForm.value,
          effectiveDate: reportForm.value.effectiveDate ? dayjs(Number(reportForm.value.effectiveDate)).format('YYYY-MM-DD') : '',
          invalidDate: reportForm.value.invalidDate ? dayjs(Number(reportForm.value.invalidDate)).format('YYYY-MM-DD') : '',
        };
        emit('saveReport', submitData);
        visible.value = false;
      }
    });
  });
};

const showDialog = () => {
  visible.value = true;
};
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped></style>
