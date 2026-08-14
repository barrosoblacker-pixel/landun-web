<template>
  <div class="">
    <!-- 标准规范文件上传-dialog -->
    <DefaultDialog :title="titleMap[dialogType]" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称" prop="name">
              <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="声明">
              <el-input maxlength="50" show-word-limit placeholder="请输入" v-model="formInfo.sort" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="fileList">
              <div style="line-height: 1.2; width: 100%" class="w-full">
                <FileUpload
                  class="w-full"
                  :show-label="true"
                  :labelRequired="true"
                  :form-label="'附件'"
                  :showUploadBtn="formInfo?.fileList?.length < 1"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['pdf']"
                  v-model="formInfo.fileList">
                  <template #default>
                    <!-- ;font-size: 13px; -->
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
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input maxlength="800" show-word-limit type="textarea" v-model="formInfo.remark" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm(1)">保存并审核</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';

import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { addStandardService, detailStandardService, editStandardService } from '@/data/OperationManage/dataManage';
// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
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
function showDialog(row, type) {
  dialogType.value = type;
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  detailStandardService(id).then((res) => {
    formInfo.value = res?.data || {};
    formInfo.value.fileList = formInfo.value.file || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { fileList: [] };
}
function submitForm(type) {
  //提交
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        fileId: formInfo.value.fileList[0].id,
        projectId: projectId,
        orgId: orgId,
      };
      params.publishStatus = type == 0 ? 'WAIT_SUBMIT' : 'WAIT_REVIEW';
      if (dialogType.value == 'add') {
        addStandard(params);
      } else if (dialogType.value == 'edit') {
        editStandard(params);
      }
    }
  });
}
// 新增
function addStandard(params) {
  addStandardService(params)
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
function editStandard(params) {
  editStandardService(params)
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
:deep(.el-upload) {
  width: 100%;
}
</style>
