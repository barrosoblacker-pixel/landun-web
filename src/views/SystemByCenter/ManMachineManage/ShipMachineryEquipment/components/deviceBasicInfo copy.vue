<template>
  <div class="w-full h-full" v-loading="loading">
    <!-- 设备信息 -->
    <div class="max-h-[260px] bg-[#1874D5] pt-[20px] peopleInfo_box">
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
          <div v-if="fileList?.length > 0" class="uploadFileUploader frontPictureImg relative overflow-hidden w-[110px] h-[146px]">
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
              <el-col :span="10">
                <el-form-item label="设备编号" class="party-member-item" disabled>
                  <el-input maxlength="50" show-word-limit v-model="formInfo.num" placeholder="自动带入" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="formInfo?.typeCode != 'SYYQ'">
                <el-form-item label="是否租赁设备" prop="lease" class="party-member-item">
                  <el-select v-model="formInfo.lease" placeholder="请选择" clearable :disabled="editorDisable" @change="updateLease">
                    <el-option label="是" :value="true" />
                    <el-option label="否" :value="false" />
                  </el-select>
                </el-form-item>
              </el-col>
              <template v-if="formInfo.lease">
                <el-col :span="10">
                  <el-form-item label="出租单位名称" class="party-member-item">
                    <el-select v-model="formInfo.lease" placeholder="请选择" clearable :disabled="editorDisable" @change="updateLease">
                      <el-option label="否" :value="false" />
                      <el-option label="是" :value="true" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item label="承租单位名称" class="party-member-item">
                    <el-select v-model="formInfo.lease" placeholder="请选择" clearable :disabled="editorDisable" @change="updateLease">
                      <el-option label="否" :value="false" />
                      <el-option label="是" :value="true" />
                    </el-select>
                  </el-form-item>
                </el-col>
              </template>

              <el-col :span="10">
                <el-form-item label="规格型号" prop="model" class="party-member-item">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.model" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="设备代码" class="party-member-item">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.code" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 设备独有信息 -->
            <el-row :gutter="30">
              <el-col :span="10" class="mt-4" v-if="formInfo?.typeCode != 'SYYQ'">
                <el-form-item label="设备负责人" prop="dutyPersonsName">
                  <el-input
                    :disabled="editorDisable"
                    @click="openSelectMeetingUser"
                    v-model="formInfo.dutyPersonsName"
                    placeholder="请选择"
                    readonly
                    style="width: 100%; cursor: pointer">
                    <template #suffix>
                      <el-icon color="#3c9cfc" size="20"><CirclePlus /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <!-- <el-col :span="10" class="mt-4" v-if="formInfo?.typeCode != 'SYYQ'&&sourceType=='auditContent'&&formInfo.dutyPersonsName">
                <el-form-item label="设备负责人" prop="dutyPersonsName">
                  <div >{{ formInfo.dutyPersonsName||'-' }}</div>
                </el-form-item>

              </el-col> -->
              <el-col class="mt-4" :span="10" v-if="formInfo?.typeCode == 'SYYQ'">
                <el-form-item label="类别" prop="labInstruments">
                  <el-select v-model="formInfo.labInstruments" placeholder="请选择" clearable :disabled="editorDisable">
                    <el-option v-for="item in CATEGORY_OPTS" :key="item.value" :label="item.label" :value="item.label" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col class="mt-4" :span="10" v-if="formInfo?.typeCode == 'SYYQ'">
                <el-form-item label="位置" prop="location">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.location" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col class="mt-4" :span="10" v-if="formInfo?.typeCode == 'SYYQ'">
                <el-form-item label="测量范围" prop="measureRange">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.measureRange" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="20" v-for="(item, i) in deviceFiles" :key="i" class="mt-4">
                <FileUpload
                  :show-label="true"
                  :form-label="item.fileName"
                  custom-module="DEVICE_FILE"
                  :label-required="true"
                  :show-del="!editorDisable"
                  :nameWidth="800"
                  :showUploadBtn="item?.fileList?.length < 1"
                  :limit="1"
                  :show-tips="true"
                  :file-type="['pdf', 'jpeg', 'jpg', 'png', 'gif']"
                  v-model="item.fileList">
                  <template #default>
                    <div class="w-[770px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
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
    <selectUserByIdentity ref="selectUserByIdentityRef" :projectId="userIdentity.projectId" @confirm="handleResponsibleConfirm" />
  </div>
</template>

<script setup>
import selectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import { Delete, ZoomIn, UploadFilled, CirclePlus } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { ref, onMounted, inject } from 'vue';
import { arrayToTree } from '@/utils/utils';
// import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';

import { getDeviceFiles, CATEGORY_OPTS } from '../constants';
import { addDeviceService, editDeviceService, detailDeviceService, detailDevicePersonService } from '@/data/ManMachineManage/deviceManage';
import { storeToRefs } from 'pinia';
// const { sectionId, projectId } = useSectionStore();
const orgInfo = ref(null);
const props = defineProps({
  curDeviceId: {
    type: String,
    default: '',
  },
  dialogType: {
    type: String,
    default: '',
  },
  sourceType: {
    type: String,
    default: '',
  },
});
const emit = defineEmits(['updateDeviceId']);
const { userIdentity } = storeToRefs(useUserStore());
const loading = ref(false);
// 获取设备类型
const deviceTypeOpts = ref([]);
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
    orgId: userIdentity?.orgId || null,
    status: true,
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data || []);
    deviceTypeOpts.value = deviceTypeOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};

// 设备负责人
const chargePersonOpts = ref([]);
function getChargePerson() {
  detailDevicePersonService(formInfo.value.orgId).then((res) => {
    chargePersonOpts.value = res.data || [];
  });
}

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
  location: [{ required: true, message: '请输入', trigger: 'blur' }],
  measureRange: [{ required: true, message: '请输入', trigger: 'blur' }],
  labInstruments: [{ required: true, message: '请选择', trigger: 'blur' }],
  dutyPersonsName: [{ required: true, message: '请选择', trigger: 'blur' }],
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
const selectedUserData = ref([]);
// 选择设备负责人
const selectUserByIdentityRef = ref(null);
function openSelectMeetingUser() {
  selectUserByIdentityRef.value?.open(selectedUserData.value || []);
}
// 处理选人组件的确认事件
const handleResponsibleConfirm = (data) => {
  selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
  // 提交用 数组字符串
  formInfo.value.dutyPersonsName = data.displayText;
  let arr = data.rawData || [];
  // 提交人员参数构建
  formInfo.value.dutyPersons = arr.map((item) => {
    // 标段信息-工人取当前身份的
    let orgInfo = item.isUser
      ? { orgId: item.orgId, projectId: item.projectId, supervisionId: item.supervisionId }
      : { orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId };
    return { id: item.id, fullName: item.name, isUser: item.isUser, dutyPersonId: item.id, ...orgInfo };
  });
};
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
    ElMessage.error(`设备照片不能为空!`);
    return false;
  }
  let nameArr = deviceFiles.value.filter((item) => item && Array.isArray(item.fileList) && item.fileList.length === 0).map((item) => item.fileName);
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
        loading.value = true;
        if (!deviceId.value) {
          addDeviceService(params)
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
          editDeviceService(params).then((res) => {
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
  detailDeviceService(deviceId.value).then((res) => {
    editorDisable.value = true;
    formInfo.value = res.data;
    formInfo.value.inTime = dayjs(formInfo.value.inTime).format('YYYY-MM-DD');
    fileList.value = res.data.photos || [];
    deviceFiles.value = getDeviceFiles(formInfo.value.typeCode, formInfo.value.lease).map((item) => {
      let fileList = formInfo.value.deviceFiles[item.type] || [];
      return { ...item, fileList };
    });
    if (formInfo.value.deviceFiles) {
      let obj = formInfo.value.deviceFiles['LEASE_AGREEMENT'] || [];
      if (formInfo.value.lease) {
        deviceFiles.value.push({
          fileName: '租赁协议',
          type: 'LEASE_AGREEMENT',
          fileList: obj,
        });
      }
    }
    // 设备负责人
    formInfo.value.dutyPersonsName = formInfo.value.dutyPersons?.map((item) => item.fullName)?.join(',');
    let arr = formInfo.value.dutyPersons.map((item) => {
      return { ...item, orgId: item.isUser ? item.orgId : 'WORKER' };
    });
    selectedUserData.value = arr.map((item) => {
      return { ...item, name: item.fullName, id: item.dutyPersonId };
    });
    getChargePerson();
    getDeviceTypeList();

    loading.value = false;
  });
};
// 获取当前组织信息
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// 初始化组件数据
function initComponentData() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  orgInfo.value = { orgId, projectId };
  formInfo.value.inTime = dayjs(Date.now()).format('YYYY-MM-DD');
  deviceId.value = props.curDeviceId; //编辑传过来的人员id
  // 有id就是走编辑
  if (deviceId.value) {
    loading.value = true;
    orgDeviceDetailFunc();
  } else {
    formInfo.value.projectId = orgInfo.value.projectId || '';
    formInfo.value.orgId = orgInfo.value.orgId;
    getChargePerson();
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
:deep(.uploadFileUploader) {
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
</style>
