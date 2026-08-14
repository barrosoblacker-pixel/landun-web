<template>
  <div class="w-full h-full" v-loading="loading">
    <!-- 设备信息 -->
    <div class="h-[260px] bg-[#1874D5] pt-[20px] peopleInfo_box">
      <el-row>
        <!-- 基本信息 -->
        <el-col :span="6" class="flex items-center justify-center flex-col h-[260px]">
          <FileUpload
            v-if="fileList?.length == 0"
            upload-type="picture"
            :disabled="editorDisable"
            v-model="fileList"
            custom-module="DEVICE_FILE"
            :nameWidth="430"
            :limit="1"
            :file-type="['jpg', 'jpeg', 'png']">
          </FileUpload>
          <div v-if="fileList?.length > 0" class="uploadFileUploaderList frontPictureImg relative overflow-hidden w-[110px] h-[146px]">
            <el-image style="width: 100%; height: 100%" :src="defile(fileList[0]?.filePath)"></el-image>
            <div
              class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50">
              <span class="text-white font-bold text-lg">
                <el-icon @click="previewFunc('certificate')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                <el-icon v-if="!editorDisable" @click="deleteImgFunc('certificate')" class="cursor-pointer"><Delete /></el-icon>
              </span>
            </div>
          </div>
          <div class="pt-2 text-[#ffffff] flex items-center justify-center flex-col text-[14px]">
            <p>设备照片</p>
            <p>上传</p>
          </div>
        </el-col>
        <el-col :span="16" class="w-full">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top" class="w-full">
            <el-row :gutter="30" class="h-[240px]">
              <el-col :span="10">
                <el-form-item label="设备类型" prop="nameId" class="party-member-item">
                  <el-cascader
                    :disabled="editorDisable"
                    @change="updateDeviceType"
                    v-model="formInfo.nameId"
                    :options="deviceTypeOpts"
                    :props="{ label: 'managementTypeName', value: 'id', children: 'children', multiple: false, emitPath: false }"
                    filterable
                    clearable
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="设备名称" prop="name" class="party-member-item">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="formInfo?.typeCode != 'SYYQ'">
                <el-form-item label="是否租赁设备" prop="lease" class="party-member-item">
                  <el-select v-model="formInfo.lease" placeholder="请选择" clearable :disabled="editorDisable" @change="updateLease">
                    <el-option label="否" :value="false" />
                    <el-option label="是" :value="true" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="formInfo.lease">
                <el-form-item label="租赁企业名称" class="party-member-item">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.leaseCompany" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="生产厂家" class="party-member-item">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.manufacturer" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="出厂日期" prop="manufacturingDate" class="party-member-item">
                  <el-date-picker
                    clearable
                    v-model="formInfo.manufacturingDate"
                    :disabled-date="disabledFutureDates"
                    type="date"
                    placeholder="请选择"
                    format="YYYY/MM/DD"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                    :disabled="editorDisable" />
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 设备独有信息 -->
            <el-row :gutter="30">
              <el-col :span="10" class="mt-4">
                <el-form-item label="规格型号" prop="model">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.model" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10" class="mt-4">
                <el-form-item label="设备代码">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.code" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10" class="mt-4">
                <el-form-item label="车牌号">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.license" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10" class="mt-4">
                <el-form-item label="使用年限" prop="serviceLife">
                  <el-input v-model="formInfo.serviceLife" placeholder="根据出厂日期自动计算" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="20" v-for="(item, i) in deviceFiles" :key="i" class="">
                <FileUpload
                  :show-label="true"
                  :form-label="item.fileName"
                  custom-module="DEVICE_FILE"
                  :label-required="item?.labelRequired"
                  :show-del="!editorDisable"
                  :nameWidth="800"
                  :showUploadBtn="item?.fileList?.length < 1"
                  :limit="1"
                  :show-tips="true"
                  :file-type="item?.fileType ? item.fileType : ['pdf', 'jpeg', 'jpg', 'png', 'gif']"
                  v-model="item.fileList">
                  <template #default>
                    <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                  </template>
                </FileUpload>
              </el-col>
            </el-row>
          </el-form>
        </el-col>
        <el-col :span="2" v-if="dialogType != 'detail'">
          <el-button v-if="editorDisable == false" type="primary" @click="submitForm">保存</el-button>
          <el-button v-else type="primary" @click="editorDisable = false">编辑</el-button>
        </el-col>
      </el-row>
      <!-- 预览 -->
      <el-image-viewer v-if="showPreview" :url-list="srcList" @close="showPreview = false" />
    </div>
  </div>
</template>

<script setup>
import { Delete, ZoomIn, UploadFilled } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import dayjs from 'dayjs';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { ref, onMounted } from 'vue';
import { arrayToTree } from '@/utils/utils';
// import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { getDeviceFiles } from '@/views/SystemByCenter/ManMachineManage/ShipMachineryEquipment/constants.js';
import { addDeviceLibraryService, editDeviceLibraryService, detailDeviceLibraryService } from '@/data/Archives/deviceLibrary';
// const { sectionId, projectId } = useSectionStore();
const props = defineProps({
  curDeviceId: {
    type: String,
    default: '',
  },
  dialogType: {
    type: String,
    default: '',
  },
});
const emit = defineEmits(['updateDeviceId']);
const loading = ref(false);
// 获取设备类型
const deviceTypeOpts = ref([]);
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
    status: true,
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data || []);
    deviceTypeOpts.value = deviceTypeOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};

// const deviceId = computed(() => props.fatherPersonnelId);
const deviceId = ref('');
const editorDisable = ref(false);
const formInfo = ref({});
const fileList = ref([]);
const formRef = ref(null);
const rules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  nameId: [{ required: true, message: '请选择设备类型', trigger: 'blur' }],
  lease: [{ required: true, message: '请选择是否租赁设备', trigger: 'blur' }],
  code: [{ required: true, message: '请输入设备代码', trigger: 'blur' }],
  inTime: [{ required: true, message: '请选择进场日期', trigger: 'blur' }],
  manufacturingDate: [{ required: true, message: '请选择出厂日期', trigger: 'blur' }],
};
// 禁用今天之后的日期
const disabledFutureDates = (date) => {
  return date > new Date();
};
// 是否租赁设备更新
function updateLease(val) {
  if (val) {
    deviceFiles.value.push({
      fileName: '租赁协议',
      type: 'LEASE_AGREEMENT',
      fileList: [],
    });
  } else {
    deviceFiles.value = deviceFiles.value.filter((item) => item.type != 'LEASE_AGREEMENT');
  }
}
let deviceFiles = ref([]);
// 设备类型更新
function updateDeviceType(val) {
  if (val) {
    let { parentNode, childNode } = findChildAndParent(val) || {};
    let { id, managementTypeName } = childNode || {};
    let { abbreviation, id: fId } = parentNode || {};
    let { inTime, orgId, projectId, id: dataId } = formInfo.value;
    formInfo.value = { name: managementTypeName, typeId: fId, nameId: id, typeCode: abbreviation, inTime, orgId, projectId, id: dataId };
    deviceFiles.value = getDeviceFiles(abbreviation, formInfo.value.lease).map((item) => {
      return { ...item, fileList: [] };
    });
  } else {
    formInfo.value = {};
    deviceFiles.value = [];
    resetInfo();
  }
}
// 查找设备类型节点
function findChildAndParent(targetId) {
  for (const parent of deviceTypeOpts.value) {
    if (parent.children && Array.isArray(parent.children)) {
      for (const child of parent.children) {
        if (child.id === targetId) {
          return {
            parentNode: parent,
            childNode: child,
          };
        }
      }
    }
  }
  return null; // 没找到
}
// 重置数据
function resetInfo() {
  formInfo.value = {};
}
const showPreview = ref(false);
const srcList = ref([]);
const previewFunc = (type) => {
  if (type == 'certificate') {
    showPreview.value = true;
    srcList.value = fileList.value.map((item) => {
      return defile(item.filePath);
    });
  }
};
const deleteImgFunc = (type) => {
  if (type == 'certificate') {
    fileList.value = [];
  }
};
// 设备文件校验
function validateFile() {
  if (!fileList.value.length) {
    ElMessage.error('设备照片不能为空！');
    return false;
  }
  let nameArr = deviceFiles.value
    .filter((item) => item && item.labelRequired && Array.isArray(item.fileList) && item.fileList.length === 0)
    .map((item) => item.fileName);
  if (nameArr.length) {
    let nameStr = nameArr.toString();
    ElMessage.error(`${nameStr}不能为空!`);
    return false;
  }
  return true;
}
// 保存
const submitForm = () => {
  if (!formRef.value) return;
  formRef.value.validate(async (valid) => {
    if (valid) {
      if (validateFile()) {
        // 构建提交参数
        let params = createSubmitParams();
        params.photoFileId = fileList.value.length > 0 ? fileList.value[0].id : '';
        params.inTime = dayjs(formInfo.value.inTime).valueOf();
        params.manufacturingDate = dayjs(formInfo.value.manufacturingDate).valueOf();
        loading.value = true;
        if (!deviceId.value) {
          addDeviceLibraryService(params)
            .then((res) => {
              ElMessage.success(res.msg);
              deviceId.value = res.data;
              emit('updateDeviceId', deviceId.value);
              orgDeviceDetailFunc();
            })
            .finally(() => {
              loading.value = false;
            });
        } else {
          // 编辑
          params.id = deviceId.value;
          editDeviceLibraryService(params).then((res) => {
            ElMessage.success(res.msg);
            loading.value = false;
            editorDisable.value = true;
            // emit('updateDeviceId', res.data);
          });
        }
      }
    }
  });
};
function createSubmitParams() {
  // 设备附件
  let files = deviceFiles.value.map((item) => {
    let fileIds = item.fileList.map((file) => file.id);
    return { type: item.type, fileIds };
  });
  return { ...formInfo.value, files };
}
//详情接口
const orgDeviceDetailFunc = () => {
  detailDeviceLibraryService({ id: deviceId.value }).then((res) => {
    editorDisable.value = true;
    formInfo.value = res?.data || {};
    fileList.value = res?.data?.photos || [];
    if (res?.data?.deviceFiles) {
      deviceFiles.value = getDeviceFiles(formInfo.value.typeCode, formInfo.value.lease).map((item) => {
        let fileList = formInfo.value.deviceFiles[item.type] || [];
        return { ...item, fileList };
      });
      let obj = formInfo.value?.deviceFiles ? formInfo.value?.deviceFiles['LEASE_AGREEMENT'] || [] : [];
      if (formInfo.value.lease) {
        deviceFiles.value.push({
          fileName: '租赁协议',
          type: 'LEASE_AGREEMENT',
          fileList: obj,
        });
      }
    }

    getDeviceTypeList();

    loading.value = false;
  });
};
// 初始化组件数据
function initComponentData() {
  deviceId.value = props.curDeviceId; //编辑传过来的人员id
  // 有id就是走编辑
  if (deviceId.value) {
    loading.value = true;
    orgDeviceDetailFunc();
  } else {
    getDeviceTypeList();
  }
}
onMounted(() => {
  initComponentData();
});
</script>

<style lang="scss" scoped>
.party-member-item:deep(.el-form-item__label) {
  color: #ffffff;
}
.peopleInfo_box {
  background-image: url('@/assets/images/peopleBackground.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #0d7de3;
  // padding: 20px;
  // color: #fff
}
.idCardBox {
  // display: flex;
  // flex-direction: column;
  // gap: 10px;
  margin-bottom: 10px;
  .idCard {
    height: 200px;
    padding: 30px 16px;
    border-radius: 17px;
    background-image: linear-gradient(90deg, #f2f9ff 0%, #faf8ff 52.858172087278696%, #f2f9ff 99.73240016467679%);
    // background-image: url(../../static/images/peopleManage/card_front.png);
    box-sizing: border-box;
    position: relative;
    .camera {
      position: absolute;
      left: 42%;
      top: 30%;
      width: 66px;
      height: 66px;
      padding: 2px 2px 2px 2px;
      border: 1px solid #3c8aff;
      background-color: rgba(60, 138, 255, 0.3);
      box-sizing: border-box;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      image {
        width: 25px;
        height: 23px;
      }
    }
    .skeleton {
      background-color: #e8eff6;
      height: 15px;
      width: 100px;
      border-radius: 10px;
    }
    &_top {
      display: flex;
      justify-content: space-between;
      height: 85%;
      .left {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .right {
        display: flex;
        image {
          width: 79px;
          height: 90px;
        }
      }
    }
    &_bottom {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
  }
}
.frontPictureImg :hover {
  background-color: #000000;
}
:deep(.uploadFileUploaderList) {
  width: 120px !important;
  // height: 158px !important;
}
:deep(.el-upload-list.el-upload-list--picture-card) {
  width: 120px !important;
  // height: 158px !important;
}
// :deep(.el-image__inner) {
//   height: 100% !important;
// }
:deep(.uploadFileUploader) {
  .el-upload {
    width: 100% !important;
  }
}

:deep(.upload-file) {
  .flex {
    display: flex;
    align-items: baseline;
  }
  .el-icon {
    margin: 0 auto;
  }
  .el-upload__text {
    margin: 0 auto;
  }
}
</style>
