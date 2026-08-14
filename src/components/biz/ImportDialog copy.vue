<template>
  <DefaultDialog :lock-scroll="false" :title="title" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-row :gutter="20">
        <el-col :span="24" class="mb-4">
          <div class="flex justify-between bg-[#ECF5FE] p-[10px] rounded-md">
            <p>{{ templateObj.title }}</p>
            <p class="text-[#3F97F8] cursor-pointer" @click="handleDownLoad">点击下载</p>
          </div>
        </el-col>
        <slot name="tips"></slot>
        <el-col :span="24">
          <div style="line-height: 1.2">
            <FileUpload
              @handleFileChange="handleFileChangeFunc"
              :autoUpload="false"
              :nameWidth="430"
              :showUploadBtn="formInfo?.fileList?.length < 1"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="1"
              :show-tips="true"
              :file-type="fileType">
              <template #default>
                <div class="w-[570px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
            <div v-if="formInfo.fileList.length == 1" class="pl-2 pr-2 bg-[#F9FAFA]">
              <div class="flex justify-between items-center mt-2 h-[40px]">
                <p class="text-[#606266] flex items-center"><xlsx class="w-8 h-8 mr-2" />{{ formInfo.fileList[0].name }}</p>
                <p class="text-[#f56c6c] cursor-pointer" @click="formInfo.fileList = []">删除</p>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <template #footer>
      <div style="text-align: center" v-if="!submitLoading">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
<script setup>
import { ref, computed } from 'vue';
import { download, downloadFileByName } from '@/utils/utils';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
// import { dangerListImportData } from '@/data/ITOperationManagement/ListOfHiddenDangers';
import xlsx from '@/assets/svg/xls.svg?component';
// import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const props = defineProps({
  title: {
    type: String,
    default: '-',
  },
  // templateObj.title 模板名称
  // templateObj.url 模板下载地址
  templateObj: {
    type: Object,
    default: () => {
      return {};
    },
  },
  downLoadByPath: {
    type: Boolean,
    default: () => false,
  },
  fileType: {
    type: Array,
    default: () => {
      return ['xls', 'xlsx'];
    },
  },
});
const title = computed(() => {
  return props.title;
});
const templateObj = computed(() => {
  return props.templateObj;
});
const formInfo = ref({
  fileList: [],
});
const dialogVisible = ref(false);
const submitLoading = ref(false);
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// const sectionStore = useSectionStore();
// const { orgId, projectId } = storeToRefs(sectionStore);
const emit = defineEmits(['refreshData', 'submit']);

function showDialog() {
  dialogVisible.value = true;
}

function handleFileChangeFunc(fileList) {
  console.log('fileList', fileList);
  formInfo.value.fileList.push(fileList);
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { fileList: [] };
}
function submitForm() {
  if (formInfo.value.fileList.length == 0) {
    ElMessage.error('请上传文件');
    return;
  }
  const formData = new FormData();
  formData.append('file', formInfo.value.fileList[0]);

  emit('submit', formData);
  dialogVisible.value = false;
  // dangerListImportData(formData).then(() => {
  //   ElMessage.success('导入成功');
  //   dialogVisible.value = false;
  //   emit('refreshData');
  // });
}

// 下载模板
const handleDownLoad = async () => {
  if (props.downLoadByPath) {
    await download(templateObj.value.url, templateObj.value?.params ?? {}, templateObj.value.title);
  } else {
    downloadFileByName(templateObj.value.url, templateObj.value.title);
  }
};
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
