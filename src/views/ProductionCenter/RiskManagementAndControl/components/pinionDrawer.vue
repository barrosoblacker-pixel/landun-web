<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="boxType == 'detail' ? '评审意见详情' : '评审意见上传'"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-form-item label="论证结论" prop="reviewResult">
          <el-select v-model="formInfo.reviewResult" placeholder="请选择" :disabled="boxType == 'detail'">
            <el-option label="修改后通过" value="MODIFY_PASS" />
            <el-option label="通过" value="PASS" />
            <el-option label="不通过" value="NO_PASS" />
          </el-select>
        </el-form-item>
        <!-- 只要是不通过的就显示附件 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="评审相关资料 " prop="fileList">
              <div style="line-height: 1.2">
                <FileUpload
                  :customModule="customModule"
                  :nameWidth="430"
                  :showUploadBtn="boxType == 'detail' ? false : true"
                  :org-id="orgId"
                  :project-id="projectId || ''"
                  :limit="9"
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
import { opinionFileUpload } from '@/data/productionCenter/riskManagementAndControl';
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
  id: '',
  fileList: [],
  reviewResult: '',
});
const rules = {
  reviewResult: [{ required: true, message: '请选择论证结论', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};

const boxType = ref(''); // 风险类型
function showDialog(row, boxTypeGinseng) {
  boxType.value = boxTypeGinseng;
  // 判断是否赋值
  if (row.opinionFileId) {
    formInfo.value.id = row.id;
    formInfo.value.reviewResult = row.reviewResult;
    formInfo.value.fileList = row.opinionFiles;
  } else {
    formInfo.value.id = row.id;
    formInfo.value.reviewResult = row.reviewResult;
  }

  dialogVisible.value = true;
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
        opinionFileIds: formInfo.value.fileList.map((item) => item.id),
      };
      delete params.fileList;

      opinionFileUpload(params)
        .then(() => {
          dialogVisible.value = false;
          emit('refreshData');
          ElMessage.success('提交成功!');
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
