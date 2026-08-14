<template>
  <div class="">
    <!-- 无风险上报-dialog -->
    <DefaultDialog :title="titleMap[dialogType]" v-model="dialogVisible" destroy-on-close append-to-body width="500px" @close="dialogClosed">
      <div class="h-230px">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="名称" prop="name">
                <el-input :disabled="dialogType == 'detail'" maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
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
                    :form-label="'无较大以上风险承诺书'"
                    :showUploadBtn="formInfo?.fileList?.length < 1"
                    :limit="1"
                    :showDel="dialogType != 'detail'"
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
        </el-form>
      </div>
      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { updateGreaterRiskService, addGreaterRiskService, infoGreaterRiskService } from '@/data/riskSource/index';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// const sectionStore = useSectionStore();
// const { orgId, projectId } = storeToRefs(sectionStore);
const refreshPageData = inject('refreshPageData');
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
  add: '承诺书上传',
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
  infoGreaterRiskService({ id }).then((res) => {
    formInfo.value = res?.data?.data || {};
    formInfo.value.fileList = formInfo.value?.sysFile ? [formInfo.value?.sysFile] : [];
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
        riskType: 1,
      };
      if (dialogType.value == 'add') {
        addFn(params);
      } else if (dialogType.value == 'edit') {
        editFn(params);
      }
    }
  });
}
// 新增
function addFn(params) {
  addGreaterRiskService(params)
    .then(() => {
      dialogVisible.value = false;
      refreshPageData();
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
// 编辑
function editFn(params) {
  updateGreaterRiskService(params)
    .then(() => {
      dialogVisible.value = false;
      refreshPageData();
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
