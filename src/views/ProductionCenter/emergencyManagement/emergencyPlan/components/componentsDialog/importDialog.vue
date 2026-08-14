<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-form-item :label="nameLabel" prop="name">
          <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" :disabled="!editable" />
        </el-form-item>
        <!-- 只要是不通过的就显示附件 -->
        <!-- v-show="formInfo.reviewResult != 'PASS'" -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="files">
              <div style="line-height: 1.2; width: 100%">
                <FileUpload
                  :showLabel="true"
                  :labelRequired="true"
                  :formLabel="'附件'"
                  :customModule="customModuleStr"
                  :nameWidth="430"
                  :disabled="!editable"
                  :showUpload="editable"
                  :showUploadBtn="editable && formInfo?.files?.length < 1"
                  :showDel="editable"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['pdf']"
                  v-model="formInfo.files">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button v-if="editable" :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import { ref, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { addEmergencylist, editEmergencylist } from '@/data/emergencyPlan/emergencyPlan';
import { UploadFilled } from '@element-plus/icons-vue';
import { storeToRefs } from 'pinia';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const editable = ref(true);
const deptFormRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  files: [],
  // reviewResult: '',
});
const props = defineProps({
  customModule: {
    type: String,
    default: '',
  },
  nameLabel: {
    type: String,
    default: '预案名称',
  },
});
const customModuleStr = computed(() => props.customModule);
const nameLabel = computed(() => props.nameLabel);
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  files: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const titleMap = {
  edit: '编辑',
  add: '文件上传',
};
const dialogType = ref('');
const emergencyPlanType = ref(''); // 风险类型
function showDialog(type, valueType, row, canEdit = true) {
  // 回显row
  if (type == 'edit') {
    formInfo.value = { ...row };
  } else {
    formInfo.value = { files: [] };
  }
  dialogType.value = type;
  emergencyPlanType.value = valueType;
  editable.value = canEdit;
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { files: [] };
  editable.value = true;
}
function submitForm() {
  if (!editable.value) return;

  //提交
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        name: formInfo.value.name,
        fileIds: [formInfo.value.files[0]?.id],
        projectId: projectId,
        orgId: orgId,
        emergencyPlanType: emergencyPlanType.value,
      };
      if (dialogType.value == 'add') {
        addPlanFile(params);
      } else if (dialogType.value == 'edit') {
        params.id = formInfo.value.id;
        params.fileRecordNo = formInfo.value.fileRecordNo;
        editPlanFile(params);
      }
    }
  });
}
// 新增
function addPlanFile(params) {
  addEmergencylist(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 编辑
function editPlanFile(params) {
  editEmergencylist(params)
    .then(() => {
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.uploadFileUploader) {
  .el-upload {
    width: 100% !important;
  }
}
</style>
