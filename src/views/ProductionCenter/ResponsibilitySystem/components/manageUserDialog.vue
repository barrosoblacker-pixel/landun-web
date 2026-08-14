<template>
  <!-- 管理人员花名册 编辑 -->
  <div>
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="'编辑'" v-model="visible" width="50%" class="min-h-2/4" @close="dialogClose">
      <div class="px-4">
        <el-form ref="formRef" :model="form" label-position="top" :rules="rules" v-loading="loading">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="领导小组" prop="leadGroup">
                <el-select clearable v-model="form.leadGroup" placeholder="请选择">
                  <el-option v-for="item in leaderOpts" :key="item.id" :label="item.groupName" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="政治面貌" prop="politicalStatus">
                <el-select clearable v-model="form.politicalStatus" placeholder="请选择">
                  <el-option v-for="item in POLITICAL_STATUS" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="进场日期" prop="entryDate">
                <el-date-picker
                  placeholder="年/月/日"
                  style="width: 100%"
                  :disabled-date="disabledEntryDate"
                  value-format="YYYY-MM-DD"
                  v-model="form.entryDate" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="退场日期" prop="exitDate">
                <el-date-picker
                  placeholder="年/月/日"
                  style="width: 100%"
                  :disabled-date="disabledExitDate"
                  value-format="YYYY-MM-DD"
                  v-model="form.exitDate" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="联系方式" prop="phone">
                <el-input maxlength="50" clearable v-model="form.phone" placeholder="默认当前注册手机号，可修改" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="紧急联系人" prop="emergencyContact">
                <el-input maxlength="50" clearable v-model="form.emergencyContact" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="紧急联系人电话" prop="emergencyContactPhone">
                <el-input maxlength="50" clearable v-model="form.emergencyContactPhone" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="" prop="signResponsibilityFileIdEdit">
                <template #label
                  >岗位安全生产责任书<span style="color: #999999; font-size: 13px; font-weight: 400"> 仅支持上传pdf文件格式</span>
                </template>
                <FileUpload
                  :limit="1"
                  :customModule="'MANAGERUSERTAB:SHOW'"
                  :show-del="true"
                  :file-type="['pdf']"
                  class="w-full"
                  v-model="attachmentFile">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" v-if="!addLoading">
          <el-button class="mr-5 w-20 h-9" @click="dialogClose">取 消</el-button>
          <el-button class="w-20 h-9" type="primary" @click="submitForm" :loading="loading">提 交</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
const {
  loading: addLoading,
  // wrapLoading: updateTrrLoading
} = useLoading();
// import { createExamination } from '@/data/examination/examinationApi';
import { editManageUserService, getLeaderTeamService, detailManageUserService } from '@/data/responsibilitySystem/index';
import { POLITICAL_STATUS } from '../constants';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { verifyPhone } from '@/utils/toolsValidate';
import dayjs from 'dayjs';
import { useLatestRequest } from '@/composables/useLatestRequest';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, createTime } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const visible = ref(false);
const { beginRequest, isLatestRequest, invalidateRequest } = useLatestRequest();
const formRef = ref();
const form = ref({});
const disabledExitDate = (time) => {
  return time.getTime() < new Date(form.value.entryDate ?? '').getTime();
};
const disabledEntryDate = (time) => {
  return new Date(form.value.exitDate ?? '').getTime() < time.getTime();
};

const rules = reactive({
  politicalStatus: [{ required: true, message: '请选择政治面貌', trigger: 'change' }],
  entryDate: [{ required: true, message: '请选择进场日期', trigger: 'blur' }],
  phone: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (verifyPhone(value)) {
          callback(undefined);
        } else {
          callback(new Error('请输入正确的手机号'));
        }
      },
    },
  ],
  emergencyContactPhone: [
    {
      required: false,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (!value || verifyPhone(value)) {
          callback(undefined);
        } else {
          callback(new Error('请输入正确的手机号'));
        }
      },
    },
  ],
});

const emit = defineEmits(['refreshData']);

// 获取领导小组
const leaderOpts = ref([]);
function getLeaderOpts(requestId) {
  return getLeaderTeamService({
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId || '000000',
    projectId: projectId || '000000',
  }).then((res) => {
    if (!isLatestRequest(requestId) || !visible.value) return;
    leaderOpts.value = res.data || [];
    leaderOpts.value = leaderOpts.value.map((item) => {
      return { ...item, label: item.groupName, value: item.id };
    });
  });
}

const dialogClose = () => {
  // 关闭后忽略仍在途中的领导小组和人员详情响应。
  invalidateRequest();
  visible.value = false;
  resetForm();
};
const resetForm = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const loading = ref(false);
const submitForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();
  try {
    loading.value = true;
    form.value.signResponsibilityFileIdEdit = attachmentFile.value?.[0]?.id || '';
    const params = {
      ...form.value,
    };
    const res = await editManageUserService(params);
    if (res.code === 200) {
      ElMessage.success('编辑成功');
      dialogClose();
      emit('refreshData');
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};

const attachmentFile = ref([]);
// const handleUploadSuccess = (files) => {
//   console.log('handleUploadSuccess files ===>', files);
//   console.log('handleUploadSuccess attachmentFile ===>', attachmentFile.value);
// };
// 获取数据详情
function getDataDetail(id, requestId) {
  return detailManageUserService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !visible.value) return;
    form.value = {
      id,
      leadGroup: res.data.leadGroup || null,
      politicalStatus: res.data.politicalStatus || '0', // 无 政治面貌 时默认 党员
      entryDate: res.data.entryDate ? dayjs(res.data.entryDate).format('YYYY-MM-DD') : dayjs(createTime).format('YYYY-MM-DD') || null,
      exitDate: res.data.exitDate ? dayjs(res.data.exitDate).format('YYYY-MM-DD') : null,
      phone: res.data.phone || res.data.phoneNumber,
      emergencyContact: res.data.emergencyContact || null,
      emergencyContactPhone: res.data.emergencyContactPhone || null,
      signResponsibilityFileIdEdit: res.data.signResponsibilityFiles?.id || null,
    };
    attachmentFile.value = res.data.signResponsibilityFiles ? [res.data.signResponsibilityFiles] : [];
  });
}

const openDialog = async (row) => {
  const requestId = beginRequest();
  visible.value = true;
  await Promise.all([getLeaderOpts(requestId), getDataDetail(row?.id, requestId)]);
};
defineExpose({
  openDialog,
});
</script>
