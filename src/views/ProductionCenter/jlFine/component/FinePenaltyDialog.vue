<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="792px"
    @close="dialogClosed">
    <el-form
      v-if="dialogType !== 'detail'"
      ref="formRef"
      v-loading="submitLoading"
      :model="formInfo"
      :rules="rules"
      label-position="top"
      class="fine-penalty-form">
      <el-row :gutter="28">
        <el-col :span="12">
          <el-form-item label="被处罚单位" prop="orgId">
            <el-select v-model="formInfo.orgId" placeholder="请选择" filterable clearable class="w-full">
              <el-option v-for="item in orgOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="罚款金额（元）" prop="penaltyAmount">
            <el-input v-model="formInfo.penaltyAmount" placeholder="请输入" class="w-full" @blur="formatPenaltyAmount" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="处罚日期" prop="penaltyDate" class="w-full">
        <el-date-picker
          v-model="formInfo.penaltyDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择"
          style="width: 100%"
          :disabled-date="disabledPenaltyDate" />
      </el-form-item>

      <el-form-item label="处罚原因" prop="penaltyReason">
        <el-input v-model="formInfo.penaltyReason" type="textarea" :rows="4" maxlength="500" placeholder="请输入" />
      </el-form-item>

      <el-form-item label="处罚依据" prop="penaltyBasis">
        <el-input v-model="formInfo.penaltyBasis" type="textarea" :rows="4" maxlength="500" placeholder="请输入" />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item prop="fileList">
            <template #label>
              附件
              <span class="color-[#999999] text-[13px]">支持上传pdf/png/jpeg/jpg格式</span>
            </template>
            <div style="line-height: 1.2; width: 100%">
              <FileUpload
                :nameWidth="430"
                v-model="formInfo.fileList"
                :customModule="'JL_FINE'"
                :org-id="formInfo.orgId || userOrgId || ''"
                :project-id="formInfo.projectId || userProjectId || ''"
                :showUploadBtn="formInfo.fileList.length < 6"
                :show-tips="false"
                :file-type="['pdf', 'png', 'jpeg', 'jpg']"
                :limit="6"
                class="w-full"
                @change="handleFileChange"
                @on-delete="handleFileChange">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="40" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div v-else v-loading="submitLoading">
      <el-row :gutter="20">
        <el-col :span="12" class="detail-item">
          <span>被处罚单位：</span>
          <span>{{ punishedOrgText }}</span>
        </el-col>
        <el-col :span="12" class="detail-item">
          <span>罚款金额（元）：</span>
          <span>{{ formInfo.penaltyAmount || '-' }}</span>
        </el-col>
        <el-col :span="24" class="detail-item">
          <span>处罚日期：</span>
          <span>{{ formInfo.penaltyDate || '-' }}</span>
        </el-col>
        <el-col :span="24" class="detail-block">
          <div>处罚原因：</div>
          <div>{{ formInfo.penaltyReason || '-' }}</div>
        </el-col>
        <el-col :span="24" class="detail-block">
          <div>处罚依据：</div>
          <div>{{ formInfo.penaltyBasis || '-' }}</div>
        </el-col>
        <el-col :span="24" class="detail-block">
          <div>合同</div>
          <FileUpload
            :nameWidth="430"
            v-model="formInfo.fileList"
            :customModule="'JL_FINE'"
            :org-id="formInfo.orgId || userOrgId || ''"
            :project-id="formInfo.projectId || userProjectId || ''"
            :show-upload="false"
            :show-del="false"
            :show-download="true"
            :show-tips="false"
            :file-type="['pdf', 'png', 'jpeg', 'jpg']"
            :limit="6"
            class="w-full" />
        </el-col>
      </el-row>
    </div>

    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading && dialogType !== 'detail'">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { addJlFine, editJlFine, getJlFineDetail, getJlOrgSectionList } from '@/data/productionCenter/jlFine';
const emit = defineEmits(['refreshData']);
const { userIdentity } = storeToRefs(useUserStore());
const { sectionId } = storeToRefs(useSectionStore());

const userOrgId = computed(() => userIdentity.value?.orgId || '');
const userProjectId = computed(() => userIdentity.value?.projectId || '');
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const dialogType = ref('add');

const titleMap = {
  add: '新增',
  edit: '编辑',
  detail: '详情',
};

const createDefaultForm = () => ({
  id: '',
  projectId: userProjectId.value,
  orgId: '',
  penaltyAmount: undefined,
  penaltyDate: dayjs().format('YYYY-MM-DD'),
  penaltyReason: '',
  penaltyBasis: '',
  fileIds: [],
  fileList: [],
});

const formInfo = ref(createDefaultForm());
const orgOptions = ref([]);
const punishedOrgText = computed(() => {
  const currentOrg = orgOptions.value.find((item) => item.value === formInfo.value.orgId);
  return currentOrg?.label || [formInfo.value.orgCode, formInfo.value.orgName].filter(Boolean).join('-') || '-';
});

const validateFileList = (_rule, _value, callback) => {
  if (formInfo.value.fileList?.length) {
    callback();
    return;
  }
  callback(new Error('请上传附件'));
};

const validatePenaltyAmount = (_rule, value, callback) => {
  if (value === undefined || value === null || value === '') {
    callback(new Error('请输入罚款金额'));
    return;
  }
  if (!/^\d+(\.\d{1,2})?$/.test(String(value))) {
    callback(new Error('罚款金额需保留两位小数'));
    return;
  }
  callback();
};

const validatePenaltyDate = (_rule, value, callback) => {
  if (!value) {
    callback(new Error('请选择处罚日期'));
    return;
  }
  if (dayjs(value).isAfter(dayjs(), 'day')) {
    callback(new Error('处罚日期不能晚于当日'));
    return;
  }
  callback();
};

const rules = ref({
  orgId: [{ required: true, message: '请选择被处罚单位', trigger: 'change' }],
  penaltyAmount: [{ required: true, validator: validatePenaltyAmount, trigger: 'blur' }],
  penaltyDate: [{ required: true, validator: validatePenaltyDate, trigger: 'change' }],
  penaltyReason: [{ required: true, message: '请输入处罚原因', trigger: 'blur' }],
  fileList: [{ required: true, validator: validateFileList, trigger: 'change' }],
});

function disabledPenaltyDate(date) {
  return dayjs(date).isAfter(dayjs(), 'day');
}

function formatPenaltyAmount() {
  if (formInfo.value.penaltyAmount === undefined || formInfo.value.penaltyAmount === null || formInfo.value.penaltyAmount === '') {
    return;
  }
  const amount = Number(formInfo.value.penaltyAmount);
  if (!Number.isNaN(amount)) {
    formInfo.value.penaltyAmount = amount.toFixed(2);
  }
}

// 获取施工标段列表，作为被处罚单位的选项
const getBuildOrgList = async () => {
  const res = await getJlOrgSectionList({ jlOrgId: sectionId.value });
  if (res?.data) {
    orgOptions.value = res?.data?.map((item) => ({ value: item.orgId, label: `${item?.orgCode ?? ''}-${item.orgName}` })) ?? [];
  }
};
const fillForm = (data = {}) => {
  const files = data.fileList || data.files || [];
  formInfo.value = {
    ...createDefaultForm(),
    ...data,
    id: data.id || '',
    projectId: data.projectId || userProjectId.value,
    orgId: data.orgId || '',
    penaltyAmount: data.penaltyAmount ?? undefined,
    penaltyDate: data.penaltyDate || dayjs().format('YYYY-MM-DD'),
    penaltyReason: data.penaltyReason || '',
    penaltyBasis: data.penaltyBasis || '',
    fileIds: data.fileIds || files.map((item) => item.id).filter(Boolean),
    fileList: files,
  };
};

function handleFileChange() {
  nextTick(() => {
    formRef.value?.validateField('fileList');
  });
}

async function getDataDetail(id, row) {
  submitLoading.value = true;
  try {
    const res = await getJlFineDetail(id);
    fillForm(res?.data || row || {});
  } finally {
    submitLoading.value = false;
  }
}
// 打开弹框
function showDialog(type = 'add', row = {}) {
  getBuildOrgList();
  dialogType.value = type;
  dialogVisible.value = true;
  fillForm(['edit', 'detail'].includes(type) ? row : {});
  if (['edit', 'detail'].includes(type) && row?.id) {
    getDataDetail(row.id);
  }
}

function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = createDefaultForm();
  formRef.value?.clearValidate();
}

function submitForm() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;
    submitLoading.value = true;
    const params = {
      id: dialogType.value === 'edit' ? formInfo.value.id : '',
      projectId: formInfo.value.projectId || userProjectId.value,
      orgId: formInfo.value.orgId,
      penaltyAmount: formInfo.value.penaltyAmount,
      penaltyDate: formInfo.value.penaltyDate,
      penaltyReason: formInfo.value.penaltyReason,
      penaltyBasis: formInfo.value.penaltyBasis,
      fileIds: formInfo.value.fileList.map((item) => item.id).filter(Boolean),
    };

    try {
      if (dialogType.value === 'edit') {
        await editJlFine(params);
      } else {
        await addJlFine(params);
      }
      ElMessage.success('保存成功');
      dialogVisible.value = false;
      emit('refreshData');
    } finally {
      submitLoading.value = false;
    }
  });
}

defineExpose({
  showDialog,
});
</script>

<style scoped lang="scss">
.fine-penalty-form {
  height: 600px;
  overflow-x: hidden;
  overflow-y: auto;
  padding-right: 4px;

  :deep(.upload-file),
  :deep(.el-upload) {
    width: 100%;
  }
}

.detail-item {
  margin-bottom: 18px;
}

.detail-block {
  margin-bottom: 18px;
}
</style>
