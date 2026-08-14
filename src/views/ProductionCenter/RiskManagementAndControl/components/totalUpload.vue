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
        <el-form-item label="文件名称" prop="name">
          <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
        </el-form-item>
        <!-- 只要是不通过的就显示附件 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item :label="riskType == 'OVERALL' ? '总体风险评估' : riskType == 'SPECIAL' ? '专项风险评估' : ''" prop="fileList">
              <div style="line-height: 1.2">
                <FileUpload
                  :customModule="customModule"
                  :nameWidth="430"
                  :showUploadBtn="formInfo?.fileList?.length < 1"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['pdf']"
                  v-model="formInfo.fileList">
                  <template #default>
                    <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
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
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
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
import { UploadFilled } from '@element-plus/icons-vue';
import { riskAssessAdd, riskAssessUpdate, riskAssessDetail } from '@/data/productionCenter/riskManagementAndControl';

// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const props = defineProps({
  customModule: {
    type: String,
    default: '',
  },
});
const customModule = computed(() => props.customModule);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const deptFormRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// const sectionStore = useSectionStore();
// const { orgId, projectId } = storeToRefs(sectionStore);
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  fileList: [],
  reviewResult: '',
});
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '文件上传',
};
const dialogType = ref('');
const riskType = ref(''); // 风险类型
function showDialog(row, type, valueType) {
  dialogType.value = type;
  riskType.value = valueType;
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  submitLoading.value = true;
  riskAssessDetail(id).then((res) => {
    submitLoading.value = false;
    formInfo.value = res?.data || {};
    formInfo.value.fileList = [formInfo.value.attachment];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { fileList: [] };
}
function submitForm() {
  //提交
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        fileId: formInfo.value.fileList[0].id,
        projectId: projectId,
        orgId: orgId,
        type: riskType.value,
      };
      // params.publishStatus = type == 0 ? 'WAIT_SUBMIT' : 'WAIT_REVIEW';
      if (dialogType.value == 'add') {
        addRiskAssess(params);
      } else if (dialogType.value == 'edit') {
        editRiskAssess(params);
      }
    }
  });
}
// 新增
function addRiskAssess(params) {
  riskAssessAdd(params)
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
function editRiskAssess(params) {
  riskAssessUpdate(params)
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
<style scoped lang="scss"></style>
