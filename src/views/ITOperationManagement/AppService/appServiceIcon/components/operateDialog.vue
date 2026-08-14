<template>
  <DefaultDialog :lock-scroll="false" :title="titleText" v-model="dialogVisible" destroy-on-close append-to-body width="400px" @close="dialogClosed">
    <div v-loading="loading">
      <div v-if="titleText == '详情'">
        <el-row :gutter="20">
          <el-col :span="24" class="mb-2">
            <div>菜单名称: {{ detaInfo.name }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>filePath路径:</div>
            <div>{{ defile(detaInfo.files?.[0]?.filePath) }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>app应用路径:</div>
            <div>{{ extractPath(defile(detaInfo.files?.[0]?.filePath)) }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>说明: {{ detaInfo.remark }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>图片:</div>
            <el-image
              @click="handlePreview(detaInfo.files?.[0]?.filePath)"
              :src="defile(detaInfo.files?.[0]?.filePath) + '?' + new Date().getTime()"
              alt="----"
              class="cursor-pointer w-100 h-100" />
          </el-col>
        </el-row>
      </div>
      <el-form v-else ref="dangersFormRef" :model="formInfo" :rules="rules" label-position="top" class="content-box">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="菜单名称" prop="name">
              <el-input type="text" maxlength="50" v-model="formInfo.name" placeholder="请输入菜单名和App菜单名对应" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="说明" prop="remark">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <div>
              注意：如果修改图片的话请与图片名字xxx.png或xxx.jpg,
              <span class="text-[red]">不允许使用中文名字命名图片!!</span>
            </div>
            <el-form-item tip="支持上传jpg、jpeg、png、文件格式" prop="files">
              <FileUpload
                :showTips="true"
                :show-label="true"
                :form-label="'图片'"
                :labelRequired="true"
                :uploadType="'picture'"
                :customModule="'static/appImg'"
                :storageType="'1'"
                v-model="formInfo.files"
                :limit="1"
                @change="handleFileChange"
                class="w-full"
                :fileType="['jpg', 'png', 'jpeg', 'svg']">
              </FileUpload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleText != '详情'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm" :disabled="loading">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { handlePreview } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';
import { addFile, editFile, getFileDetail } from '@/data/appServeice/appServeice';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const emit = defineEmits(['update']);
function extractPath(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.pathname;
  } catch (error) {
    console.warn('Invalid URL:', url, error);
    return url; // 或返回空字符串、抛出错误等，根据需求调整
  }
}
const loading = ref(false);
const dangersFormRef = ref(null);
const dialogVisible = ref(false);
const titleText = ref('');
const formInfo = ref({
  files: [], // 上传的照片
  stopped: false, // true是 false否停用 //暂时固定
  id: null,
  name: '', // 菜单名称
  remark: '', // 说明
  fileIds: '', // 附件主键id
});
const detaInfo = ref({});
const rules = {
  name: [{ required: true, message: '请输入', trigger: 'blur' }],
  files: [{ required: true, message: '请上传图片', trigger: 'blur' }],
};
const handleFileChange = (fileList) => {
  formInfo.value.files = fileList.map((item) => ({
    ...item,
    url: defile(item.filePath) + '?' + new Date().getTime(),
  }));
};
const showDialog = async (type, id) => {
  if (type == 'add') {
    titleText.value = '新增';
  } else if (type == 'edit') {
    titleText.value = '编辑';
  } else {
    titleText.value = '详情';
  }

  resetForm();

  if (type == 'edit' || type == 'deta') {
    loading.value = true;
    getFileDetail({ id })
      .then((res) => {
        if (type == 'edit') {
          formInfo.value = {
            id: id,
            name: res.data.name,
            remark: res.data.remark,
            fileIds: res.data.files ? res.data.files.map((item) => item.id) : [],
            files: res.data.files
              ? res.data.files.map((item) => ({
                  ...item,
                  url: defile(item.filePath) + '?' + new Date().getTime(),
                }))
              : [],
            stopped: res.data.stopped,
          };
        } else {
          detaInfo.value = res.data;
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }

  dialogVisible.value = true;
};
const dialogClosed = () => {
  dialogVisible.value = false;
};
const resetForm = () => {
  formInfo.value = {
    files: [],
    name: '',
    remark: '',
    fileIds: '',
  };
  dangersFormRef.value?.resetFields();
};
const submitForm = () => {
  dangersFormRef.value?.validate((valid) => {
    if (valid) {
      const params = {
        ...formInfo.value,
        stopped: false,
        fileIds: formInfo.value.files.map((item) => item.id),
        projectId: '000000',
        orgId: '000000',
      };
      delete params.files;
      console.log(params);
      if (titleText.value == '编辑') {
        editFile(params)
          .then((res) => {
            ElMessage.success(res.msg);
            dialogClosed();
            emit('update');
          })
          .finally(() => {
            loading.value = false;
          });
      } else {
        loading.value = true;
        addFile(params)
          .then((res) => {
            ElMessage.success(res.msg);
            dialogClosed();
            emit('update');
          })
          .finally(() => {
            loading.value = false;
          });
      }
    }
  });
};
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped>
.content-box {
  max-height: 600px;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
