<template>
  <div class="departPosition">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <!-- <div class="title">{{ titleMap[drawerType] }}</div> -->
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="formContent" v-loading="loading">
        <el-form ref="lawFormRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="证件照片" style="width: 100%">
                <template #label
                  >证件照片<span style="color: #999999; font-size: 13px; font-weight: 400"> 支持上传.jpg.jpeg.png文件格式</span>
                </template>
                <!-- 证件照正面上传区域 -->
                <div class="flex w-full gap-x-[6px]">
                  <el-form-item prop="frontPhoto" class="mb-4 flex-1">
                    <div class="flex document_upload">
                      <FileUpload
                        :customModule="'CERTIFICATEMANAGE:SHOW'"
                        v-if="!formInfo.frontPhoto"
                        v-model="formInfo.frontPhoto"
                        @on-success="handleFrontUploadSuccess"
                        :nameWidth="430"
                        :limit="1"
                        :file-type="['jpg', 'jpeg', 'png']">
                        <template #default>
                          <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex flex-col justify-center">
                            <div class="flex flex-col items-center">
                              <SvgIcon :icon="'DocumentUpload'" :size="30" />
                              <p class="color-[#027EFA]">证件照片（正本）<span class="text-red-500">*</span></p>
                            </div>
                          </div>
                        </template>
                      </FileUpload>

                      <div
                        v-if="formInfo.frontPhoto"
                        class="frontPictureImg w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden"
                        style="margin-top: 12px">
                        <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(formInfo.frontPhoto.filePath)"></el-image>
                        <div
                          class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                          <span class="text-white font-bold text-lg">
                            <el-icon @click="handlePreview(formInfo.frontPhoto.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                            <el-icon @click="deleteFrontImgFunc" class="cursor-pointer"><Delete /></el-icon>
                          </span>
                        </div>
                      </div>
                    </div>
                  </el-form-item>
                  <!-- 证件照反面上传区域 -->
                  <el-form-item prop=" backPhoto" class="mb-4 flex-1">
                    <div class="flex document_upload">
                      <FileUpload
                        :customModule="'CERTIFICATEMANAGE:SHOW'"
                        v-if="!formInfo.backPhoto"
                        v-model="formInfo.backPhoto"
                        @on-success="handleBackUploadSuccess"
                        :nameWidth="430"
                        :limit="1"
                        :file-type="['jpg', 'jpeg', 'png']">
                        <template #default>
                          <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] flex flex-col justify-center">
                            <div class="flex flex-col items-center">
                              <SvgIcon :icon="'DocumentUpload'" :size="30" />
                              <p class="color-[#027EFA]">证件照片（副本）</p>
                            </div>
                          </div>
                        </template>
                      </FileUpload>

                      <div
                        v-if="formInfo.backPhoto"
                        class="frontPictureImg w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] relative overflow-hidden"
                        style="margin-top: 12px">
                        <el-image fit="scale-down" style="width: 100%; height: 100%" :src="defile(formInfo.backPhoto.filePath)"></el-image>
                        <div
                          class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
                          <span class="text-white font-bold text-lg">
                            <el-icon @click="handlePreview(formInfo.backPhoto.filePath)" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                            <el-icon @click="deleteBackImgFunc" class="cursor-pointer"><Delete /></el-icon>
                          </span>
                        </div>
                      </div>
                    </div>
                  </el-form-item>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="识别结果">
                <div class="w-full bg-[#F4F4F4] h-[200px] p-4 rounded-[10px] mt-3" style="overflow-y: auto">
                  <!-- 正面识别结果 -->
                  <div v-if="formInfo.discernResult.front">
                    <p class="font-medium mb-2">证件正本识别：</p>
                    <p v-for="(item, index) in formInfo.discernResult.front" :key="`front-${index}`">{{ index + 1 }}、{{ item.words }}</p>
                  </div>
                  <!-- 反面识别结果 -->
                  <div v-if="formInfo.discernResult.reverseSide">
                    <p class="font-medium mb-2 mt-3">证件副本识别：</p>
                    <p v-for="(item, index) in formInfo.discernResult.reverseSide" :key="`reverseSide-${index}`">{{ index + 1 }}、{{ item.words }}</p>
                  </div>
                  <!-- 无识别结果时显示 -->
                  <div
                    v-if="!formInfo.discernResult.front && !formInfo.discernResult.reverseSide"
                    class="text-gray-40 h-full w-full flex items-center justify-center">
                    <el-text> 暂无识别结果</el-text>
                  </div>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="姓名" prop="userId">
                <el-select v-model="formInfo.userId" placeholder="请选择" clearable>
                  <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.userName" placeholder="姓名" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="证件名称" prop="name">
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" /> -->
                <el-autocomplete v-model="formInfo.name" :fetch-suggestions="querySearch" clearable placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="证件有效期" prop="validDate">
                <el-date-picker
                  clearable
                  v-model="formInfo.validDate"
                  type="daterange"
                  value-format="YYYY-MM-DD"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  placeholder="请选择"
                  :disabled-date="disabledValidate" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="下次复审日期">
                <el-date-picker
                  clearable
                  v-model="formInfo.recheckDate"
                  type="date"
                  placeholder="年/月/日"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                  :disabled-date="disabledDate" />
                <!-- <el-date-picker
                  v-model="formInfo.recheckDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="选择日期"
                  clearable
                  style="width: 100%"
                  :disabled-date="disabledDate" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="证件号/管理号/执业证号" prop="number">
                <el-input maxlength="50" show-word-limit v-model="formInfo.number" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="发证机关" prop="certificateAuthority">
                <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.certificateAuthority" placeholder="请输入" /> -->
                <el-autocomplete v-model="formInfo.certificateAuthority" :fetch-suggestions="remoteMethodOrg" clearable placeholder="请输入" />
              </el-form-item>
            </el-col>
            <!-- <el-col :span="12">
              <el-form-item label="批准/发证/初领日期">
                <el-date-picker
                  v-model="formInfo.conferDate"
                  value-format="YYYY-MM-DD"
                  type="date"
                  placeholder="选择日期"
                  clearable
                  style="width: 100%"
                  :disabled-date="disabledConferDate" />
              </el-form-item>
            </el-col> -->
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <!-- prop="fileList" -->
              <el-form-item>
                <FileUpload
                  :show-label="true"
                  :labelRequired="false"
                  :multiple="true"
                  :customModule="'CERTIFICATEMANAGE:SHOW'"
                  :form-label="'证件核查截图'"
                  :showUploadBtn="formInfo?.fileList?.length < 999"
                  :limit="999"
                  :show-tips="true"
                  :file-type="['jpg', 'png', 'jpeg']"
                  v-model="formInfo.fileList">
                  <template #default>
                    <div class="w-[77.5vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm">保存</el-button>
          <el-button v-if="drawerType == 'add'" :disabled="submitLoading" type="primary" @click="submitForm(1)">保存并继续</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { queryKeyWordsList } from '@/data/OperationManage/dataManage';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { handlePreview } from '@/utils/file';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Delete, ZoomIn, UploadFilled } from '@element-plus/icons-vue';
import { detailCertificateService, editCertificateService, addCertificateService } from '@/data/responsibilitySystem/index';
import { defile } from '@/utils/jsencrypt';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { getOCRrRecognition } from '@/data/ManMachineManage/PersonnelManagementPage';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLatestRequest } from '@/composables/useLatestRequest';
const submitLoading = ref(false);
const loading = ref(false);
const formInfo = ref({
  // photos: [],
  fileList: [],
  frontPhoto: null,
  backPhoto: null,
  certificateAuthority: '',
  discernResult: {
    front: null,
    reverseSide: null,
  },
});
const lawFormRef = ref(null);
const validateUserId = () => {
  if (!sectionUserOpts.value.length) {
    formInfo.value.userId = '';
    return;
  }
  const isExist = sectionUserOpts.value.some((item) => item.id === formInfo.value.userId);
  if (!isExist) {
    formInfo.value.userId = '';
  }
};
const rules = {
  // photos: [{ required: true, message: '请上传证件照片', trigger: 'blur' }],
  userId: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  fileList: [{ required: true, message: '附件不能为空', trigger: 'change' }],
  name: [{ required: true, message: '请输入证件名称', trigger: 'blur' }],
  number: [{ required: true, message: '请输入编号/管理号/执业证号', trigger: 'blur' }],
  validDate: [{ required: true, message: '请输入证件有效期', trigger: 'blur' }],
  frontPhoto: [
    {
      required: true,
      trigger: ['change', 'blur'],
      validator(rule, value, callback) {
        if (value) {
          callback(undefined);
        } else {
          callback(new Error('请上传证件照片（正本）'));
        }
      },
    },
  ],
  certificateAuthority: [{ required: true, message: '请输入', trigger: 'blur' }],
};
const drawerType = ref('');
// let titleMap = ref({
//   add: '证件登记',
//   edit: '证件登记',
// });
//drawer-开关
const drawerVisible = ref(false);
const { beginRequest, getCurrentRequestId, isLatestRequest, invalidateRequest } = useLatestRequest();
function showDrawer(id, type) {
  const requestId = beginRequest();
  drawerType.value = type;
  drawerVisible.value = true;
  if (id) {
    getDataDetail(id, requestId);
  } else {
    querySearchAsyncFunc(requestId);
  }
}
// 获取数据详情
async function getDataDetail(id, requestId) {
  loading.value = true;
  try {
    const res = await detailCertificateService({ id });
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;

    formInfo.value.discernResult = res.data.discernResult || { front: null, reverseSide: null };
    formInfo.value = { ...res.data, discernResult: formInfo.value.discernResult };
    let { validDateStart, validDateEnd } = formInfo.value;
    formInfo.value.validDate = [validDateStart, validDateEnd];

    await querySearchAsyncFunc(requestId);
    if (!isLatestRequest(requestId) || !drawerVisible.value) return;

    // 正面照片识别结果
    if (res.data.file) {
      formInfo.value.frontPhoto = res.data.file;
      getOCRrRecognitionFun(res.data.file?.id, 'front', requestId);
    }
    // 反面照片识别结果
    if (res.data.copyFile) {
      formInfo.value.backPhoto = res.data.copyFile;
      getOCRrRecognitionFun(res.data.copyFile?.id, 'reverseSide', requestId);
    }

    validateUserId();
  } finally {
    // 旧请求不能关闭新记录正在显示的 loading。
    if (isLatestRequest(requestId)) loading.value = false;
  }
}
let sectionUserOpts = ref([]);
// 获取当前标段下的人员
function querySearchAsyncFunc(requestId) {
  let { orgId } = getCurOrgAndProjectId(2);
  return getIdentityList({
    orgId: formInfo.value?.orgId || orgId,
    approveStatus: 'APPROVAL',
    status: 'ACTIVE',
    excludeIdentityTypes: ['WORKER'],
  }).then((res) => {
    if (!isLatestRequest(requestId) || !drawerVisible.value) return [];
    sectionUserOpts.value = res.rows || [];
    return sectionUserOpts.value;
  });
}
const emit = defineEmits(['refreshData']);
// 时间选择校验
function disabledValidate(time) {
  if (formInfo.value.conferDate) {
    return time < new Date(formInfo.value.conferDate).setHours(0, 0, 0, 0);
  }
}
// function disabledConferDate(time) {
//   //初领日期
//   if (formInfo.value.validDate && formInfo.value.validDate[0]) {
//     return time > new Date(formInfo.value.validDate[0]).setHours(0, 0, 0, 0);
//   }
// }
const disabledDate = (time) => {
  let curTime = formInfo.value.conferDate ? formInfo.value.conferDate + ' ' + '23:59:59' : null;
  if (curTime) {
    return time.getTime() < new Date(curTime).getTime();
  }
};
// const handleUploadSuccess = (res) => {
//   getOCRrRecognitionFun(res.id);
// };

// 正面照片上传成功处理
const handleFrontUploadSuccess = (res) => {
  formInfo.value.frontPhoto = res;
  getOCRrRecognitionFun(res.id, 'front', getCurrentRequestId());
  lawFormRef.value.validateField('frontPhoto');
};

// 反面照片上传成功处理
const handleBackUploadSuccess = (res) => {
  formInfo.value.backPhoto = res;
  getOCRrRecognitionFun(res.id, 'reverseSide', getCurrentRequestId());
};

// 删除正面照片
const deleteFrontImgFunc = () => {
  formInfo.value.frontPhoto = null;
  formInfo.value.discernResult.front = null;
};

// 删除反面照片
const deleteBackImgFunc = () => {
  formInfo.value.backPhoto = null;
  formInfo.value.discernResult.reverseSide = null;
};

// 图文识别
const getOCRrRecognitionFun = (id, type, requestId) => {
  getOCRrRecognition(id).then((res) => {
    const currentPhoto = type === 'front' ? formInfo.value.frontPhoto : formInfo.value.backPhoto;
    if (!drawerVisible.value || currentPhoto?.id !== id || (requestId && !isLatestRequest(requestId))) return;
    // 确保 discernResult 存在
    if (!formInfo.value.discernResult) {
      formInfo.value.discernResult = { front: null, reverseSide: null };
    }
    if (type === 'front') {
      formInfo.value.discernResult.front = res.data?.words_result || null;
    } else if (type === 'reverseSide') {
      formInfo.value.discernResult.reverseSide = res.data?.words_result || null;
    }
  });
};

// const getOCRrRecognitionFun = (id) => {
//   getOCRrRecognition(id).then((res) => {
//     formInfo.value.discernResult = res.data?.words_result;
//   });
// };

// const deleteImgFunc = () => {
//   formInfo.value.photos = [];
//   formInfo.value.discernResult = '';
// };
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// 提交
function submitForm(type) {
  lawFormRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      // 构建参数

      if (drawerType.value == 'add') {
        addCertificateService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            if (type != 1) {
              drawerVisible.value = false;
            } else {
              // 保存并继续
              let { userId } = formInfo.value;
              formInfo.value = {
                fileList: [],
                userId: userId,
                frontPhoto: null,
                backPhoto: null,
                discernResult: {
                  front: null,
                  reverseSide: null,
                },
              };
            }
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editCertificateService(params)
          .then(() => {
            ElMessage.success('提交成功!');
            drawerVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  let params = { ...formInfo.value, orgId: formInfo.value?.orgId || orgId, projectId: formInfo.value.projectId || projectId };
  // let files = [...formInfo.value.fileList,...formInfo.value.photos]
  params.fileIdList = formInfo.value.fileList.map((item) => item.id);
  params.fileId = formInfo.value.frontPhoto.id;
  if (formInfo.value.backPhoto) {
    params.copyFileId = formInfo.value.backPhoto.id;
  } else {
    params.copyFileId = null;
    delete params.copyFile;
  }
  // params.fileId = params.photos[0]?.id;
  params.validDateStart = params.validDate[0];
  params.validDateEnd = params.validDate[1];
  delete params.frontPhoto;
  delete params.backPhoto;
  // delete params.photos;
  delete params.fileList;
  delete params.validDate;
  delete params.discernResult;
  return params;
}
// drawer-关闭
function dialogClosed() {
  // 关闭后不允许旧详情、人员列表或 OCR 结果回填表单。
  invalidateRequest();
  submitLoading.value = false;
  loading.value = false;
  formInfo.value = {
    // photos: [],
    fileList: [],
    frontPhoto: null,
    backPhoto: null,
    discernResult: {
      front: null,
      reverseSide: null,
    },
  };
  drawerVisible.value = false;
}
// 证件类型
const cardOpts = ref([]);
// 证件类型-远程方法
const querySearch = (queryString, cb) => {
  // cardloading.value = true;
  // 必加：空关键词直接返回空列表
  if (!queryString) {
    cb([]);
    return;
  }
  queryKeyWordsList({ type: 'CERTIFICATE', keyWords: queryString })
    .then((res) => {
      cardOpts.value = res.data || [];
      cb(cardOpts.value);
      // cardloading.value = false;
    })
    .catch((err) => {
      // 接口失败必须清空并回调！！！
      console.error('获取关键词失败:', err);
      cardOpts.value = [];
      cb([]);
    });
};
//发证机关
const orgOpts = ref([]);
// 发证机关-远程方法
const remoteMethodOrg = (queryString, cb) => {
  // 必加：空关键词直接返回空列表
  if (!queryString) {
    cb([]);
    return;
  }
  queryKeyWordsList({ keyWords: queryString, type: 'CERTIFICATE_AUTHORITY' })
    .then((res) => {
      orgOpts.value = res.data || [];
      cb(orgOpts.value);
    })
    .catch((err) => {
      // 接口失败必须清空并回调！！！
      console.error('获取关键词失败:', err);
      orgOpts.value = [];
      cb([]);
    });
};
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.identificationResults {
  width: 100%;
  height: 150px;
  background: #fafafa;
  border-radius: 3%;
  border: 1px dashed #cdd0d6;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: auto;
}
.frontPictureImg :hover {
  background-color: #000000;
}

:deep(.document_upload) {
  width: 100%;
  .upload-file {
    flex: 1;
  }
  .el-upload {
    width: 100% !important;
  }
}
</style>
