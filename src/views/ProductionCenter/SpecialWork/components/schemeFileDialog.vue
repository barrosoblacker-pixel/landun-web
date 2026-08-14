<template>
  <div class="">
    <!-- 文件上传-dialog -->
    <DefaultDialog title="文件上传" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="文件名称" prop="planName">
              <el-input maxlength="50" show-word-limit v-model="formInfo.planName" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="attachmentFile">
              <div style="line-height: 1.2; width: 100%" class="w-full">
                <FileUpload
                  class="w-full"
                  :show-label="true"
                  :labelRequired="true"
                  :form-label="'附件'"
                  :showUploadBtn="formInfo?.attachmentFile?.length < 1"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['pdf']"
                  v-model="formInfo.attachmentFile">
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
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm(1)">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ActivityTypeEnum } from '@/data/productionCenter/specialWork/specialWorkType';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { addPlan, updatePlan, addActivityContent, updateActivityContent } from '@/data/productionCenter/specialWork/specialWorkApi';
// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const props = defineProps({
  activeId: {
    type: String,
    default: null,
  },
  planId: {
    type: String,
    default: null,
  },
  stageParentId: {
    type: String,
    default: null,
  },
});
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  attachmentFile: [],
});
const rules = {
  planName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  attachmentFile: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
// const titleMap = {
//   edit: '编辑',
//   detail: '详情',
//   add: '文件上传',
// };
let dialogType = ref('');
let curModuleType = null;
function showDialog(row, type, moduleType) {
  dialogType.value = type;
  curModuleType = moduleType;
  if (type == 'edit') {
    formInfo.value = { ...row };
    if (moduleType == 2 || moduleType == 3) {
      formInfo.value.planName = row.contentName;
    }
  }
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { attachmentFile: [] };
}
let submitMap = {
  // 方案列表
  1: () => {
    submitPlanList();
  },
  // 活动总结
  2: () => {
    submitActivity();
  },
  3: () => {
    submitStage();
  },
};
// 方案列表
function submitPlanList() {
  let ids = formInfo.value.attachmentFile.map((item) => item.id);
  let params = {
    ...formInfo.value,
    activityId: props.activeId,
    attachmentFileIds: ids,
    projectId: projectId,
    orgId: orgId,
    approvalStatus: 'TO_BE_SUBMITTED',
  };
  delete params.attachmentFile;
  if (dialogType.value == 'add') {
    addPlan(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 1);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    delete params.approvalStatus;
    updatePlan(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 1);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  }
}
// 活动总结
function submitActivity() {
  let ids = formInfo.value.attachmentFile.map((item) => item.id);
  let { planName } = formInfo.value;
  let params = {
    ...formInfo.value,
    planId: props.planId,
    attachmentFileIds: ids,
    contentName: planName,
    projectId: projectId,
    orgId: orgId,
    activityCode: ActivityTypeEnum.ACTIVITY_SUMMARY,
  };
  delete params.planName;
  if (dialogType.value == 'add') {
    addActivityContent(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 2);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    updateActivityContent(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 2);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  }
}
// 阶段小结
function submitStage() {
  let ids = formInfo.value.attachmentFile.map((item) => item.id);
  let { planName } = formInfo.value;
  let params = {
    ...formInfo.value,
    planId: props.planId,
    attachmentFileIds: ids,
    parentId: props.stageParentId,
    contentName: planName,
    projectId: projectId,
    orgId: orgId,
    activityCode: ActivityTypeEnum.STAGE_SUMMARY,
  };
  delete params.planName;
  if (dialogType.value == 'add') {
    addActivityContent(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 2);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  } else {
    updateActivityContent(params)
      .then(() => {
        dialogVisible.value = false;
        emit('refreshData', 2);
        ElMessage.success('提交成功!');
      })
      .finally(() => {
        submitLoading.value = false;
      });
  }
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      // 各模块对应提交函数
      submitMap[curModuleType]();
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.el-upload) {
  width: 100%;
}
</style>
