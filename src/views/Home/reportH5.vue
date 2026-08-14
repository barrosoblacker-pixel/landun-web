<template>
  <div class="w-screen h-screen bg-white flex flex-col relative overflow-hidden">
    <!-- Header -->
    <div class="flex items-center justify-center p-4 relative border-b border-[#f4f6fa] bg-white shrink-0">
      <div class="text-[18px] font-bold text-[#333]">新增问题</div>
      <div class="absolute right-4 text-[#3F97F8] text-[14px] cursor-pointer" @click="goHistory">历史记录</div>
    </div>

    <!-- Form Section -->
    <div class="flex-1 overflow-y-auto px-4 pt-4 bg-white">
      <el-form ref="formRef" :model="formData" :rules="rules" label-position="top">
        <!-- 身份证号码 -->
        <el-form-item prop="idNumber">
          <template #label>
            <div class="flex items-center">
              <span class="text-[#f56c6c] mr-1">*</span>
              <span class="text-[#333] text-[14px] font-medium">身份证号码</span>
            </div>
          </template>
          <el-input v-model="formData.idNumber" placeholder="请输入" clearable />
        </el-form-item>

        <!-- 所在项目 -->
        <el-form-item prop="projectId" :required="true">
          <template #label>
            <div class="flex items-center">
              <span class="text-[#f56c6c] mr-1">*</span>
              <span class="text-[#333] text-[14px] font-medium">所在项目</span>
            </div>
          </template>
          <div class="flex gap-2 w-full">
            <el-input v-model="formData.projectName" placeholder="项目" class="flex-1" disabled />
            <el-input v-model="formData.orgCode" placeholder="标段" class="flex-1" disabled />
          </div>
        </el-form-item>

        <!-- 问题照片 -->
        <el-form-item>
          <template #label>
            <div class="flex items-center">
              <span class="text-[#333] text-[14px] font-medium">问题照片</span>
            </div>
          </template>
          <FileUpload
            class="photo-uploader"
            :upload-type="'picture'"
            v-model="formData.fileId"
            :limit="9999"
            :showTips="false"
            :showDownload="false"
            :showDel="false"
            :showFile="false"
            :file-type="['jpg', 'jpeg', 'png', 'gif']"
            :request="'/file/openUpload'">
            <template #default>
              <div class="flex flex-col items-center justify-center w-[82px] h-[72px] bg-[#f2f3f5] rounded-[8px]">
                <el-icon :size="20" color="#666"><Picture /></el-icon>
                <div class="text-[12px] text-[#999] mt-1 whitespace-nowrap">添加图片</div>
              </div>
            </template>
          </FileUpload>
        </el-form-item>

        <!-- 问题描述 -->
        <el-form-item prop="description">
          <template #label>
            <div class="flex items-center">
              <span class="text-[#f56c6c] mr-1">*</span>
              <span class="text-[#333] text-[14px] font-medium">问题描述</span>
            </div>
          </template>
          <el-autocomplete
            v-model="formData.description"
            :fetch-suggestions="querySearchIssue"
            placeholder="请输入"
            class="w-full custom-textarea-autocomplete"
            type="textarea"
            :rows="4"
            resize="none"
            maxlength="10000"
            @select="handleSelectIssue" />
        </el-form-item>

        <!-- 问题依据 -->
        <el-form-item prop="basis">
          <template #label>
            <div class="flex items-center">
              <span class="text-[#333] text-[14px] font-medium">问题依据</span>
            </div>
          </template>
          <el-input v-model="formData.basis" type="textarea" :rows="4" resize="none" maxlength="10000" show-word-limit placeholder="请输入" />
        </el-form-item>
      </el-form>
    </div>

    <!-- Bottom Button -->
    <div class="w-full p-4 bg-white shrink-0 box-border border-t border-[#f4f6fa] pb-safe">
      <el-button
        :loading="submitting"
        :disabled="submitting"
        type="primary"
        class="w-full !bg-[#4281fb] !border-none !rounded-[24px] !h-[44px] text-[16px]"
        @click="submitForm">
        提交
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Picture } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';

import { commonProblemsSelectOptionsForH5, addReportH5, getDetailByParams } from '@/data/CommonProblems/commonProblems';

const router = useRouter();
const route = useRoute();
const formRef = ref(null);

const submitting = ref(false);

const curHazardInfo = ref({}); // 当前选中的隐患完整信息
const pickerType = ref([{ columns: [] }, { columns: [] }]);

const formData = ref({
  idNumber: '', // 身份证号（后端要求）
  projectId: '', // 项目ID
  orgId: '', // 标段/机构ID
  description: '', // 问题描述
  basis: '', // 问题依据
  fileId: [], // 图片附件ID数组（后端要求）
  pdAuditConfigId: '', // 隐患配置id
});

// 获取隐患配置id
const getOpenDetailByParams = async () => {
  const { data } = await getDetailByParams({
    orgId: formData.value.orgId,
    projectId: formData.value.projectId,
    type: 1,
  });
  if (data && data.data) {
    formData.value.pdAuditConfigId = data.data;
  }
};

onMounted(() => {
  if (route.query) {
    formData.value.projectName = route.query.projectName || route.query.project || '';
    formData.value.projectId = route.query.projectId || '';
    formData.value.orgCode = route.query.orgCode || route.query.section || route.query.orgName || '';
    formData.value.orgId = route.query.orgId || '';

    getOpenDetailByParams();
  }

  const metaViewport = document.querySelector('meta[name="viewport"]');
  if (metaViewport) {
    metaViewport.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no');
  }
});

// Validation Rules
const checkIdNumber = (rule, value, callback) => {
  if (!value) {
    return callback(new Error('请输入身份证号码'));
  }
  // 18位或15位身份证正则
  const reg18 = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/;
  const reg15 = /^[1-9]\d{5}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}$/;
  if (!reg18.test(value) && !reg15.test(value)) {
    callback(new Error('请输入正确的身份证号码'));
  } else {
    callback();
  }
};

const checkDescription = (rule, value, callback) => {
  if (!value) {
    return callback(new Error('请输入问题描述'));
  }
  if (value.length > 10000) {
    return callback(new Error('长度不能超过10000个字符'));
  }
  callback();
};

const checkLocation = (rule, value, callback) => {
  if (!formData.value.projectId || !formData.value.orgId) {
    return callback(new Error('缺失项目或标段信息'));
  }
  callback();
};

const rules = reactive({
  idNumber: [{ required: true, validator: checkIdNumber, trigger: ['blur'] }],
  projectId: [{ required: true, validator: checkLocation, trigger: 'change' }],
  description: [{ required: true, validator: checkDescription, trigger: ['blur'] }],
});

const timer = ref(null);

const querySearchIssue = (queryString, cb) => {
  if (!queryString?.trim()) {
    cb([]);
    return;
  }
  // 防抖
  if (timer.value) clearTimeout(timer.value);
  timer.value = setTimeout(async () => {
    try {
      const initParams = {
        orgId: route.query.orgId,
        projectId: route.query.projectId,
      };

      const res = await commonProblemsSelectOptionsForH5({
        ...initParams,
        keyWords: queryString,
      });

      const list = res?.data || [];
      const sugList = list.map((item) => ({
        value: item.dangerDescription || '',
        ...item,
      }));

      cb(sugList);
    } catch (e) {
      console.error('模糊查询失败:', e);
      cb([]);
    }
  }, 500);
};

// 隐患描述回带
function finishInputDesc() {
  if (!curHazardInfo.value) return;

  formData.value.description = curHazardInfo.value.dangerDescription || '';

  if (!curHazardInfo.value.id) {
    formData.value.basis = '';
  } else {
    const { regulatoryBasis, accordingTo, basisMajorAccidentHazards } = curHazardInfo.value;
    formData.value.basis = `${accordingTo || ''}${
      !regulatoryBasis ? '' : `\n${regulatoryBasis}`
    }${!basisMajorAccidentHazards ? '' : `\n${basisMajorAccidentHazards}`}`;
  }

  const categoryObj = pickerType.value[0].columns.find((item) => item.id === formData.value.pdCategoryId);
  pickerType.value[1].columns = categoryObj?.pdTypeList || [];
}

const handleSelectIssue = (item) => {
  formData.value.description = item.value;
  curHazardInfo.value = item || {};
  finishInputDesc();
};

const goHistory = () => {
  router.push('/landunApp');
};

const submitForm = () => {
  if (!formRef.value) return;

  formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true;
      try {
        const res = await addReportH5({
          ...formData.value,
          fileId: (formData.value.fileId || []).map((item) => item.id),
        });

        if (res && res.code === 200) {
          ElMessage.success('提交成功');
          formData.value.fileId = []; // 照片
          formData.value.description = ''; // 问题描述
          formData.value.basis = ''; // 问题依据
        } else {
          ElMessage.error('提交失败：' + (res?.msg || '未知错误'));
        }
      } catch (err) {
        ElMessage.error(err);
      } finally {
        submitting.value = false;
      }
    } else {
      ElMessage.error('请检查表单填写项');
      return false;
    }
  });
};
</script>

<style scoped>
/* Disable default red asterisk since we added it in template */
:deep(.el-form-item__label::before) {
  content: '' !important;
  display: none !important;
}

:deep(.el-form-item__label) {
  padding-bottom: 8px !important;
  line-height: 1 !important;
}

:deep(.el-input__wrapper),
:deep(.el-textarea__inner) {
  border-radius: 8px;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-textarea__inner:focus) {
  box-shadow: 0 0 0 1px var(--el-color-primary) inset;
}

/* Autocomplete textarea styles */
:deep(.custom-textarea-autocomplete .el-input) {
  height: auto;
}
:deep(.custom-textarea-autocomplete .el-textarea__inner) {
  width: 100%;
}

/* Upload photo component override */
:deep(.photo-uploader .el-upload--picture-card) {
  width: 72px;
  height: 72px;
  border-radius: 8px;
  background-color: #f2f3f5;
  border: none;
  display: flex !important;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  line-height: normal;
}
:deep(.photo-uploader .el-upload--picture-card .el-icon) {
  font-size: 20px;
  color: #666;
  margin-bottom: 2px;
}
:deep(.photo-uploader .el-upload-list__item) {
  width: 72px;
  height: 72px;
  border-radius: 8px;
}

/* Bottom spacing for labels */
:deep(.el-form-item) {
  margin-bottom: 20px;
}

/* Avoid content falling behind fixed button on some phones */
.pb-safe {
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
}
</style>
