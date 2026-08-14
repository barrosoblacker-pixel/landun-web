<template>
  <DefaultDialog :lock-scroll="false" :title="titleText" v-model="dialogVisible" destroy-on-close append-to-body width="400px" @close="dialogClosed">
    <div v-loading="loading">
      <div v-if="titleText == '详情'">
        <!-- <el-row :gutter="20">
          <el-col :span="24" class="mb-2">
            <div>菜单名称: {{ detaInfo.name }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>filePath路径:</div>
            <div>{{ defile(detaInfo.appFiles?.[0]?.filePath) }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>app应用路径:</div>
            <div>{{ extractPath(defile(detaInfo.appFiles?.[0]?.filePath)) }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>说明: {{ detaInfo.remark }}</div>
          </el-col>
          <el-col :span="24" class="mb-2">
            <div>图片:</div>
            <el-image
              @click="handlePreview(detaInfo.appFiles?.[0]?.filePath)"
              :src="defile(detaInfo.appFiles?.[0]?.filePath) + '?' + new Date().getTime()"
              alt="----"
              class="cursor-pointer w-100 h-100" />
          </el-col>
        </el-row> -->
      </div>
      <el-form v-else ref="dangersFormRef" :model="formInfo" :rules="rules" label-position="top" class="content-box">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="名称" prop="name">
              <el-select v-model="formInfo.name" placeholder="请选择">
                <el-option label="bluefield-app-ios" value="bluefield-app-ios" />
                <el-option label="bluefield-app-andorid" value="bluefield-app-andorid" />
                <el-option label="bluefield-app-harmony" value="bluefield-app-harmony" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="版本号" prop="versionNum">
              <el-input type="text" maxlength="50" v-model="formInfo.versionNum" placeholder="请输入版本号" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="说明" prop="remark">
              <el-input :rows="2" type="textarea" maxlength="800" show-word-limit v-model="formInfo.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="强制下载" prop="compulsoryDownload" label-position="left">
              <el-radio-group v-model="formInfo.compulsoryDownload">
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="已停用" prop="stopped" label-position="left">
              <el-radio-group v-model="formInfo.stopped">
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <div>
              <span class="text-[red]">app新版本上传，暂时只支持android版本，ios、harmony开发中</span>
            </div>
            <el-form-item tip="支持上传apk、wgt文件格式" prop="appFiles">
              <FileUpload
                :showTips="true"
                :show-label="true"
                :form-label="'App安装包/资源包'"
                :labelRequired="true"
                :customModule="'static/appPackage'"
                :storageType="'1'"
                v-model="formInfo.appFiles"
                :limit="1"
                @change="handleAppFileChange"
                class="w-full"
                :fileType="['apk', 'wgt', 'app']">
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
// import { handlePreview } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';
import {
  editFile,
  // getFileDetail,
  appVersionAdd,
} from '@/data/appServeice/appServeice';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const emit = defineEmits(['update']);
// function extractPath(url) {
//   try {
//     const urlObj = new URL(url);
//     return urlObj.pathname;
//   } catch (error) {
//     console.warn('Invalid URL:', url, error);
//     return url; // 或返回空字符串、抛出错误等，根据需求调整
//   }
// }
const loading = ref(false);
const dangersFormRef = ref(null);
const dialogVisible = ref(false);
const titleText = ref('');
const formInfo = ref({
  name: '', //app名称 bluefield-app-andorid
  versionNum: '', //版本号
  remark: '', //更新提示内容
  compulsoryDownload: 0, //强制下载 0否 1是
  stopped: 0, //已停用 0否 1是
  appFiles: [], //上传的资源包/安装包
});
// const detaInfo = ref({});
const rules = {
  name: [{ required: true, message: '请选择', trigger: 'blur' }],
  versionNum: [{ required: true, message: '请输入', trigger: 'blur' }],
  remark: [{ required: true, message: '请输入', trigger: 'blur' }],
  appFiles: [{ required: true, message: '请上传', trigger: 'blur' }],
};
const handleAppFileChange = (fileList) => {
  formInfo.value.appFiles = fileList.map((item) => ({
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
    console.log('id ===>', id);
    // loading.value = true;
    // // TODO
    // getFileDetail({ id })
    //   .then((res) => {
    //     if (type == 'edit') {
    //       formInfo.value = {
    //         id: id,
    //         name: res.data.name,
    //         remark: res.data.remark,
    //         fileIds: res.data.appFiles ? res.data.appFiles.map((item) => item.id) : [],
    //         appFiles: res.data.appFiles
    //           ? res.data.appFiles.map((item) => ({
    //               ...item,
    //               url: defile(item.filePath) + '?' + new Date().getTime(),
    //             }))
    //           : [],
    //         stopped: res.data.stopped,
    //       };
    //       // debugger;
    //     } else {
    //       detaInfo.value = res.data;
    //     }
    //   })
    //   .finally(() => {
    //     loading.value = false;
    //   });
  }

  dialogVisible.value = true;
};
const dialogClosed = () => {
  dialogVisible.value = false;
};
const resetForm = () => {
  formInfo.value = {
    name: '',
    versionNum: '',
    remark: '',
    compulsoryDownload: 0,
    stopped: 0,
    appFiles: [],
  };
  dangersFormRef.value?.resetFields();
};
const submitForm = async () => {
  dangersFormRef.value?.validate((valid) => {
    if (valid) {
      // TODO
      // const params = {
      //   name: "bluefield-app-andorid", //app名称
      //   versionNum: "1.0.7", //版本号
      //   remark: "热更新测试，20251119，1634，路迎版本", //更新提示内容
      //   compulsoryDownload: 0, //强制下载 0否 1是
      //   stopped: 0, //已停用 0否 1是
      //   fileIds: ['MjA5ZTFhMGVmYjA3NGFhMDkxYTUxNGY0ZDhkMjkwZTfOqV9fVU5JX183MDY5RjY0XzExMTkxNjIxMDcuYXBrzqlzdGF0aWMvYXBwUGFja2FnZQ'] //文件id集合
      // }
      // const res = await appVersionAdd(params);
      // console.log('appVersionAdd res ===>', res);

      const params = {
        ...formInfo.value,
        fileIds: formInfo.value.appFiles.map((item) => item.id),
        // projectId: '000000',
        // orgId: '000000',
      };
      delete params.appFiles;

      console.log('submitForm params ===>', params);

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
        appVersionAdd(params)
          .then((res) => {
            console.log('appVersionAdd res ===>', res);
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
