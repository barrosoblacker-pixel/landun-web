<template>
  <div class="eduVideos">
    <!-- 教育视频文件上传-dialog -->
    <DefaultDialog :title="titleMap[dialogType]" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="视频名称" prop="name">
              <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="声明">
              <el-input maxlength="50" show-word-limit placeholder="请输入" v-model="formInfo.reproductionStatement" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="fileList" style="line-height: none">
              <div style="line-height: 1.2; width: 100%">
                <FileUpload
                  :show-label="true"
                  :labelRequired="true"
                  :form-label="'视频'"
                  :nameWidth="400"
                  :showUploadBtn="formInfo?.fileList?.length < 1"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['mp4']"
                  v-model="formInfo.fileList">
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
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存并审核</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { addEduVideoService, eduVideoDetailService, editEduVideoService } from '@/data/OperationManage/dataManage';
// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
// const sectionStore = useSectionStore();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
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
  add: '新增',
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
  eduVideoDetailService(id).then((res) => {
    formInfo.value = res?.data || {};
    formInfo.value.fileList = formInfo.value.file || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { fileList: [] };
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        fileId: formInfo.value.fileList[0].id,
        projectId: projectId,
        orgId: orgId,
      };
      params.publishStatus = 'REVIEWING';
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
  addEduVideoService(params)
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
  editEduVideoService(params)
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
<style lang="scss" scoped>
:deep(.el-upload) {
  width: 100%;
}
</style>
