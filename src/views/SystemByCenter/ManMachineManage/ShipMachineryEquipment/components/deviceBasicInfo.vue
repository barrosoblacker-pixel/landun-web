<template>
  <div class="w-full h-full" v-loading="loading">
    <!-- 设备信息 -->
    <div class="h-[280px] bg-[#1874D5] pt-[20px] peopleInfo_box">
      <el-row>
        <!-- 基本信息 -->
        <el-col :span="6" class="h-[280px] pl-15">
          <FileUpload
            v-if="fileList?.length == 0"
            upload-type="picture"
            :disabled="editorDisable"
            v-model="fileList"
            custom-module="DEVICE_FILE"
            :nameWidth="430"
            :limit="1"
            :showFile="false"
            :file-type="['jpg', 'jpeg', 'png', 'xlsx']">
          </FileUpload>
          <div v-if="fileList?.length > 0" class="uploadFile frontPictureImg relative overflow-hidden w-[200px] h-[280px] mt-[10px]">
            <el-image style="width: 100%; height: 100%" :src="defile(fileList[0]?.filePath)"></el-image>
            <div
              class="absolute inset-0 bg-black bg-opacity-0 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-50 pl-5">
              <span class="text-white font-bold text-lg">
                <el-icon @click="previewFunc('certificate')" class="mr-6 cursor-pointer"><ZoomIn /></el-icon>
                <el-icon v-if="!editorDisable" @click="deleteImgFunc('certificate')" class="cursor-pointer"><Delete /></el-icon>
              </span>
            </div>
          </div>
          <div class="pt-2 text-[#ffffff] text-[14px] pl-16">
            <p>设备照片</p>
            <p class="pl-3">上传</p>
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
                <el-form-item label="生产厂家" prop="manufacturer" class="party-member-item">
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
              <el-col :span="10">
                <el-form-item label="使用年限" prop="serviceLife" class="party-member-item">
                  <el-input v-model="formInfo.serviceLife" placeholder="根据出厂日期自动计算" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="formInfo?.typeCode != 'SYYQ'">
                <!-- TODO 原 是否租赁设备 -->
                <el-form-item label="设备性质" prop="lease" class="party-member-item">
                  <el-select v-model="formInfo.lease" placeholder="请选择" clearable :disabled="editorDisable" @change="updateLease">
                    <el-option label="租赁" :value="true" />
                    <el-option label="非租赁" :value="false" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 设备独有信息 -->
            <el-row :gutter="30" class="pt-5">
              <template v-if="formInfo.lease">
                <el-col :span="10">
                  <el-form-item class="mt-4" label="出租单位名称">
                    <el-input maxlength="50" :disabled="editorDisable" show-word-limit v-model="formInfo.rentalUnitName" placeholder="请输入" />
                  </el-form-item>
                </el-col>
                <el-col :span="10">
                  <el-form-item class="mt-4" label="承租单位名称">
                    <el-input maxlength="50" :disabled="editorDisable" show-word-limit v-model="formInfo.lesseeName" placeholder="请输入" />
                  </el-form-item>
                </el-col>
              </template>
              <el-col :span="10">
                <el-form-item class="mt-4" label="设备代码">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.code" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item class="mt-4" label="规格型号" prop="model">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.model" placeholder="请输入" :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item class="mt-4" label="安拆方案" prop="dismantlingPlan">
                  <el-select v-model="formInfo.dismantlingPlan" placeholder="请选择" clearable :disabled="editorDisable">
                    <el-option v-for="item in tableList" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                  <!-- <el-input maxlength="50" show-word-limit v-model="formInfo.dismantlingPlan" placeholder="请输入" :disabled="editorDisable" /> -->
                </el-form-item>
              </el-col>

              <template v-if="formInfo?.typeCode !== 'SYYQ'">
                <el-col :span="10" class="mt-4">
                  <el-form-item label="设备负责人" prop="dutyPersons">
                    <el-select @change="changeDeviceUser" clearable multiple v-model="dutyPersonsList" placeholder="请选择" :disabled="editorDisable">
                      <el-option v-for="item in deviceUserList" :key="item.dutyPersonId" :label="item.fullName" :value="item.dutyPersonId">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </template>
              <template v-else>
                <el-col class="mt-4" :span="10">
                  <el-form-item label="类别" prop="labInstruments">
                    <el-select v-model="formInfo.labInstruments" placeholder="请选择" clearable :disabled="editorDisable">
                      <el-option v-for="item in CATEGORY_OPTS" :key="item.value" :label="item.label" :value="item.value" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col class="mt-4" :span="10">
                  <el-form-item label="位置" prop="location">
                    <el-input maxlength="50" show-word-limit v-model="formInfo.location" placeholder="请输入" :disabled="editorDisable" />
                  </el-form-item>
                </el-col>
                <el-col class="mt-4" :span="10">
                  <el-form-item label="测量范围" prop="measureRange">
                    <el-input maxlength="50" show-word-limit v-model="formInfo.measureRange" placeholder="请输入" :disabled="editorDisable" />
                  </el-form-item>
                </el-col>
              </template>

              <el-col :span="10" class="mt-4">
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="使用区域" prop="constructionId">
                      <el-select
                        v-model="formInfo.constructionId"
                        placeholder="请选择"
                        clearable
                        :disabled="editorDisable"
                        @change="handleUsageAreaChange">
                        <el-option v-for="item in constructionTeamList" :key="item.id" :label="item.name" :value="item.id" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="操作人员">
                      <el-select @change="changeOperator" clearable multiple v-model="userOperator" placeholder="请选择" :disabled="editorDisable">
                        <el-option v-for="item in operatorList" :key="item.id" :label="item.fullName" :value="item.id"> </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-col>
              <el-col :span="10">
                <el-form-item class="mt-4" label="进场日期" prop="inTime">
                  <el-date-picker
                    clearable
                    v-model="formInfo.inTime"
                    :disabled-date="inTimeDis"
                    type="date"
                    placeholder="请选择"
                    format="YYYY/MM/DD"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                    :disabled="editorDisable" />
                </el-form-item>
              </el-col>
              <el-col :span="20" v-for="(item, i) in deviceFiles" :key="i" class="flex items-baseline mt-4" style="width: 100%">
                <FileUpload
                  :autoUpload="item.type !== 'PHYSICAL_EXAMINATION_REPORT'"
                  :disabled="editorDisable"
                  :show-label="true"
                  :form-label="item.fileName"
                  custom-module="DEVICE_FILE"
                  :label-required="item?.labelRequired"
                  :show-del="!editorDisable"
                  :nameWidth="800"
                  :showUploadBtn="item?.fileList?.length < item.limit"
                  :limit="item.limit ? item.limit : 1"
                  :show-tips="true"
                  :file-type="item?.fileType ? item.fileType : ['pdf', 'jpeg', 'jpg', 'png', 'gif']"
                  v-model="item.fileList">
                  <template #default>
                    <div
                      v-if="!editorDisable"
                      class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px"
                      @click="(event) => handleFileUpload(event, item)">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                    </div>
                    <div
                      class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md"
                      v-else-if="editorDisable && item.fileList?.length <= 0">
                      <div class="el-upload__text">
                        <el-text type="info">暂无数据</el-text>
                      </div>
                    </div>
                  </template>
                  <template #Affiliated="{ file }" v-if="item.type === 'PHYSICAL_EXAMINATION_REPORT'">
                    <div class="text-[13px]">
                      {{ `(${file.effectiveDate}) 至 (${file.invalidDate})` }}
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
    <!-- 检验报告文件上传  -->
    <addReport ref="addReportRef" @saveReport="saveReport" />
    <!-- <selectUserByIdentity ref="selectUserByIdentityRef" :projectId="userIdentity.projectId" @confirm="handleResponsibleConfirm" /> -->
  </div>
</template>

<script setup>
import addReport from './addReport.vue';
// import DefaultDialog from '@/components/biz/DefaultDialog.vue';
// import selectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import { Delete, ZoomIn, UploadFilled } from '@element-plus/icons-vue';
import { defile } from '@/utils/jsencrypt';
import dayjs from 'dayjs';
import { useUserStore } from '@/store/userStore';
import { managementList, getDismantlingPlan } from '@/data/ITOperationManagement/typeManagement';
import { ref, onMounted, inject } from 'vue';
import { arrayToTree, formatPersonList } from '@/utils/utils';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import { getArgumentContent } from '@/data/examination/examinationApi';
import { getDeviceFiles, CATEGORY_OPTS } from '../constants';
import { addDeviceService, editDeviceService, detailDeviceService, detailDevicePersonService } from '@/data/ManMachineManage/deviceManage';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { queryContractionTeam } from '@/data/EmergencyResources/EmergencyCrew';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());

import { orgPersonQueryList } from '@/data/ManMachineManage/PersonnelManagementPage.js';
// import { parseTime } from '@/utils/toolsValidate';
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
const dutyPersonsList = ref([]);
const operatorList = ref([]); // 操作人员
const deviceUserList = ref([]); // 设备负责人
const constructionTeamList = ref([]); // 使用区域（施工队伍）
const bridgeBuilding = ref(false);
const emit = defineEmits(['updateDeviceId', 'updateDeviceData', 'updateTypeId']);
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

const addReportRef = ref(null);

// 设备负责人
const chargePersonOpts = ref([]);
function getChargePerson() {
  detailDevicePersonService(formInfo.value.orgId).then((res) => {
    chargePersonOpts.value = res.data || [];
  });
}
const typeId = ref('');
// const deviceId = computed(() => props.fatherPersonnelId);
const deviceId = ref('');
const editorDisable = ref(false);
const formInfo = ref({});
const fileList = ref([]);
const formRef = ref(null);
const rules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  nameId: [{ required: true, message: '请选择设备类型', trigger: 'blur' }],
  lease: [{ required: true, message: '请选择', trigger: 'blur' }],
  // code: [{ required: true, message: '请输入设备代码', trigger: 'blur' }],
  inTime: [{ required: true, message: '请选择进场日期', trigger: 'blur' }],
  location: [{ required: true, message: '请输入', trigger: 'blur' }],
  measureRange: [{ required: true, message: '请输入', trigger: 'blur' }],
  labInstruments: [{ required: true, message: '请选择', trigger: 'blur' }],
  dutyPersonsName: [{ required: true, message: '请选择设备负责人', trigger: 'blur' }],
  manufacturingDate: [{ required: true, message: '请选择出厂日期', trigger: 'blur' }],
  constructionId: [{ required: true, message: '请选择使用区域', trigger: 'blur' }],
  // dismantlingPlan: [{ required: true, message: '请输入安拆方案', trigger: 'blur' }],
  dutyPersons: [
    {
      required: true,
      trigger: ['blur', 'change'],
      validator(rule, value, callback) {
        if (dutyPersonsList.value?.length <= 0) {
          callback(new Error('请至少选择一名设备负责人'));
        } else {
          callback();
        }
      },
    },
  ],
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
      limit: 1,
    });
  } else {
    deviceFiles.value = deviceFiles.value.filter((item) => item.type != 'LEASE_AGREEMENT');
  }
}
const tableList = ref([]);
const userOperator = ref([]);
// const selectedUserData = ref([]);
// 选择设备负责人
// const selectUserByIdentityRef = ref(null);
// function openSelectMeetingUser() {
//   selectUserByIdentityRef.value?.open(selectedUserData.value || []);
// }
// 处理选人组件的确认事件
// const handleResponsibleConfirm = (data) => {
//   selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
//   // 提交用 数组字符串
//   formInfo.value.dutyPersonsName = data.displayText;
//   let arr = data.rawData || [];
//   // 提交人员参数构建
//   formInfo.value.dutyPersons = arr.map((item) => {
//     // 标段信息-工人取当前身份的
//     let orgInfo = item.isUser
//       ? { orgId: item.orgId, projectId: item.projectId, supervisionId: item.supervisionId }
//       : { orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId };
//     return { id: item.id, fullName: item.name, isUser: item.isUser, dutyPersonId: item.id, ...orgInfo };
//   });
// };
let deviceFiles = ref([]);
// 设备类型更新
function updateDeviceType(val) {
  if (val) {
    let { parentNode, childNode } = findChildAndParent(val) || {};
    let { id, managementTypeName } = childNode || {};
    let { abbreviation, id: fId } = parentNode || {};
    let { inTime, orgId, projectId, id: dataId } = formInfo.value;
    const isBridgeMachine = childNode && childNode.managementTypeName === '架桥机';
    const parentNodeManagementTypeName = parentNode?.managementTypeName || '';
    if (isBridgeMachine) {
      bridgeBuilding.value = true;
      getListByArgumentType();
    } else {
      bridgeBuilding.value = false;
    }

    formInfo.value = {
      name: managementTypeName,
      typeId: fId,
      nameId: id,
      typeCode: abbreviation,
      inTime,
      orgId,
      projectId,
      id: dataId,
    };

    // 获取基础文件列表
    let baseFiles = getDeviceFiles(abbreviation, formInfo.value.lease);

    // 定义安全评估报告项
    const safetyReport = {
      fileName: '安全评估报告',
      show: ['TZSB'],
      type: 'ASSESSMENT_REPORT',
      labelRequired: false,
      fileType: ['pdf'],
      limit: 1,
    };

    // 如果是架桥机且安全评估报告不在基础列表中，则添加它
    let finalFiles = baseFiles;
    if (isBridgeMachine && !baseFiles.some((item) => item.fileName === '安全评估报告')) {
      finalFiles = [...baseFiles, safetyReport];
    }
    // 如果是施工船舶吧getDeviceFiles里面的fileName: '合格证',的labelRequired设置为false
    if (parentNodeManagementTypeName == '施工船舶') {
      finalFiles = finalFiles.map((item) => {
        if (item.fileName === '合格证') {
          item.labelRequired = false;
        }
        return item;
      });
    }

    deviceFiles.value = finalFiles.map((item) => {
      return { ...item, fileList: [] };
    });
  } else {
    formInfo.value = {};
    deviceFiles.value = [];
    resetInfo();
    bridgeBuilding.value = false;
  }
}

const handleFileUpload = (event, file) => {
  if (!editorDisable.value) {
    if (file.type === 'PHYSICAL_EXAMINATION_REPORT') {
      event.stopPropagation();
      addReportRef.value.showDialog();
    }
  }
};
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

// 获取安拆方案
const getListByArgumentType = async () => {
  await getDismantlingPlan({ orgId: userIdentity.value.orgId }).then((res) => {
    tableList.value = res?.data ?? [];
  });
};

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
  let requiredEmptyFiles = deviceFiles.value.filter(
    (item) => item && item.labelRequired && Array.isArray(item.fileList) && item.fileList.length === 0
  );
  if (requiredEmptyFiles.length) {
    let nameStr = requiredEmptyFiles.map((item) => item.fileName).toString();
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
          addDeviceService(params)
            .then((res) => {
              ElMessage.success(res.msg);
              deviceId.value = res.data;
              emit('updateDeviceId', deviceId.value);
              return orgDeviceDetailFunc();
            })
            .finally(() => {
              loading.value = false;
            });
        } else {
          // 编辑
          params.id = deviceId.value;
          editDeviceService(params)
            .then((res) => {
              ElMessage.success(res.msg);
              editorDisable.value = true;
              // emit('updateDeviceId', res.data);
            })
            .finally(() => {
              loading.value = false;
            });
        }
      }
    }
  });
};

function createSubmitParams() {
  const files = [];

  for (const item of deviceFiles.value) {
    if (item.type === 'PHYSICAL_EXAMINATION_REPORT') {
      for (const file of item.fileList) {
        console.log('file', file);
        if (file.id) {
          files.push({
            type: item.type,
            fileIds: [file.id],
            effectiveDate: file.effectiveDate,
            invalidDate: file.invalidDate,
          });
        }
      }
    } else {
      const fileIds = item.fileList.map((file) => file.id).filter(Boolean);
      if (fileIds.length > 0) {
        files.push({
          type: item.type,
          fileIds,
        });
      }
    }
  }

  return { ...formInfo.value, files };
}

// function createSubmitParams() {
//   // 设备附件
//   let files = deviceFiles.value.map((item) => {
//     console.log('item', item);
//     let fileIds = item.fileList.map((file) => file.id);
//     return { type: item.type, fileIds, effectiveDate: item.effectiveDate, invalidDate: item.invalidDate };
//   });
//   return { ...formInfo.value, files };
// }

const saveReport = (submitData) => {
  // 查找是否存在
  let reportFileItem = deviceFiles.value.find((item) => item.type === 'PHYSICAL_EXAMINATION_REPORT');

  // 标准化新文件
  const newFiles = submitData.fileIds
    .filter((file) => file && typeof file === 'object')
    .map((file) => {
      const normalized = file.id && typeof file.id === 'object' ? file.id : file;
      return {
        ...normalized,
        effectiveDate: submitData.effectiveDate,
        invalidDate: submitData.invalidDate,
      };
    });

  if (reportFileItem) {
    // 合并去重（按 id）
    const existingMap = new Map(reportFileItem.fileList.map((f) => [f.id, f]));
    newFiles.forEach((f) => existingMap.set(f.id, f));
    reportFileItem.fileList = Array.from(existingMap.values());
    // reportFileItem.effectiveDate = submitData.effectiveDate;
    // reportFileItem.invalidDate = submitData.invalidDate;
  } else {
    reportFileItem = {
      fileName: '检验报告',
      type: 'PHYSICAL_EXAMINATION_REPORT',
      fileList: newFiles,
      effectiveDate: submitData.effectiveDate,
      invalidDate: submitData.invalidDate,
      labelRequired: false,
      fileType: ['pdf'],
      show: ['TZSB'],
      limit: 99,
    };
    deviceFiles.value.push(reportFileItem);
  }
};
//详情接口
const orgDeviceDetailFunc = () => {
  loading.value = true;
  return detailDeviceService(deviceId.value)
    .then((res) => {
      editorDisable.value = true;
      formInfo.value = res.data;
      formInfo.value.deviceFiles = formInfo.value.deviceFiles || {};
      formInfo.value.inTime = dayjs(formInfo.value.inTime).format('YYYY-MM-DD');
      fileList.value = res.data.photos || [];
      deviceFiles.value = getDeviceFiles(formInfo.value.typeCode, formInfo.value.lease).map((item) => {
        const deviceFilesObj = formInfo.value.deviceFiles || {};
        let fileList = deviceFilesObj[item.type] || [];
        return { ...item, fileList };
      });
      typeId.value = res.data.typeId;
      emit('updateTypeId', res.data.nameId);
      // 如果是架桥机，添加安全评估报告项
      if (formInfo.value.name === '架桥机') {
        const safetyReport = {
          fileName: '安全评估报告',
          show: ['TZSB'],
          type: 'ASSESSMENT_REPORT',
          labelRequired: false,
          fileList: formInfo.value.deviceFiles?.['ASSESSMENT_REPORT'] || [],
          fileType: ['pdf'],
          limit: 1,
        };
        deviceFiles.value.push(safetyReport);
      }

      if (formInfo.value.deviceFiles) {
        let obj = formInfo.value.deviceFiles['LEASE_AGREEMENT'] || [];
        if (formInfo.value.lease) {
          deviceFiles.value.push({
            fileName: '租赁协议',
            type: 'LEASE_AGREEMENT',
            fileList: obj,
            limit: 1,
          });
        }
      }
      // 设备负责人
      if (res.data.dutyPersons && res.data.dutyPersons?.length > 0) {
        dutyPersonsList.value = formatPersonList(res.data.dutyPersons, deviceUserList.value, 'dutyPersonId', 'fullName').split(',');
      }
      // 先获取操作人员列表（可能需要根据使用区域联动）
      getPersonnelList().then(() => {
        if (res.data.operator && res.data.operator?.length > 0) {
          userOperator.value = formatPersonList(res.data.operator, operatorList.value, 'id', 'fullName').split(',');
        }
      });

      if (formInfo.value.name === '架桥机') {
        bridgeBuilding.value = true;
      }
      if (formInfo.value.typeName == '施工船舶') {
        deviceFiles.value = deviceFiles.value.map((item) => {
          if (item.fileName === '合格证') {
            item.labelRequired = false;
          }
          return item;
        });
      }
      // let arr = formInfo.value.dutyPersons.map((item) => {
      //   return { ...item, orgId: item.isUser ? item.orgId : 'WORKER' };
      // });
      // selectedUserData.value = arr.map((item) => {
      //   return { ...item, name: item.fullName, id: item.dutyPersonId };
      // });
      getChargePerson();
      getDeviceTypeList();
    })
    .finally(() => {
      loading.value = false;
    });
};
// 进场日期限制 默认当天之前 若为编辑状态 根据原数据的进场日期限制
const inTimeDis = (time) => {
  return new Date(formInfo.value.inTime || '').getTime() < time.getTime();
};

// 获取人员
const getUsagePerson = async () => {
  const { rows } = await getIdentityList({
    orgId: userIdentity?.value.orgId,
    projectId: userIdentity?.value.projectId,
    status: 'ACTIVE',
    approvestatus: 'APPROVAL',
    includeIdentityTypes: [userIdentity?.value.type],
    excludeIdentityTypes: ['WORKER'],
  });
  if (rows) {
    const users = rows.map((item) => ({
      // userId: item.accountId,
      fullName: `${item.name}(${item.postName})`,
      // name: item.name,
      // identityId: item.id,
      dutyPersonId: item.id,
    }));
    deviceUserList.value = users;
  }
};

const changeOperator = (selectedUserIds) => {
  if (!Array.isArray(selectedUserIds) || selectedUserIds.length === 0) {
    formInfo.value.operator = [];
    return;
  }
  const selectedUsers = operatorList.value.filter((user) => selectedUserIds.includes(user.id));
  formInfo.value.operator = selectedUsers;
};

const changeDeviceUser = (selectedUserIds) => {
  if (!Array.isArray(selectedUserIds) || selectedUserIds.length === 0) {
    formInfo.value.dutyPersons = [];
    return;
  }
  const selectedUsers = deviceUserList.value.filter((user) => selectedUserIds.includes(user.dutyPersonId));
  formInfo.value.dutyPersons = selectedUsers;
};

// 操作人员
const getPersonnelList = async () => {
  // 如果选择了施工队伍，从接口获取人员
  if (formInfo.value.constructionId) {
    const res = await queryContractionTeam({ constructionId: formInfo.value.constructionId });
    if (res.code === 200 && Array.isArray(res.data)) {
      operatorList.value = res.data.map((item) => ({
        id: item.id,
        fullName: item.fullName,
      }));
    } else {
      operatorList.value = [];
    }
    return;
  }

  const { data } = await orgPersonQueryList({
    orgIds: orgList.value.map((item) => item.id),
  });
  if (Array.isArray(data)) {
    const users = data.map((item) => {
      // 构建额外信息部分
      const extraInfo = [];
      if (item.constructionName) {
        extraInfo.push(item.constructionName);
      }
      if (item.teamName) {
        extraInfo.push(item.teamName);
      }
      let fullName = item.fullName;
      if (extraInfo.length > 0) {
        fullName += `(${extraInfo.join(' / ')})`;
      }
      return {
        id: item.id,
        fullName: fullName,
      };
    });
    operatorList.value = users;
  }
};

// 获取施工队伍（使用区域）
const getConstructionTeamList = async () => {
  const res = await getWorkCrewList({
    orgId: userIdentity.value.orgId,
    projectId: userIdentity.value.projectId,
  });
  if (res.code === 200 && Array.isArray(res.data)) {
    constructionTeamList.value = res.data.map((item) => ({
      id: item.id,
      name: item.crewName || item.name,
    }));
  }
};

// 使用区域切换处理
const handleUsageAreaChange = () => {
  // 清空已选操作人员
  userOperator.value = [];
  formInfo.value.operator = [];
  // 重新获取人员列表
  getPersonnelList();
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

// watch(
//   formInfo,
//   (newDeviceData) => {
//     // getPersonnelList();
//     // getUsagePerson();
//     if (newDeviceData.nameId) {
//       emit('updateTypeId', newDeviceData.nameId);
//     }
//   },
//   { deep: true } // 监听对象内部属性变化，必须加 deep: true
// );

onMounted(async () => {
  await getPersonnelList();
  await getUsagePerson();
  await getConstructionTeamList();
  await initComponentData();
  await getListByArgumentType();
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
:deep(.uploadFile) {
  width: 180px !important;
  height: 188px !important;
  border-radius: 8px;
}
:deep(.uploadFileUploader) {
  .el-upload {
    width: 100% !important;
  }
}

:deep(.el-upload-list.el-upload-list--picture-card) {
  // width: 320px !important;
  // border: solid;
  // height: 158px !important;
  .el-upload {
    width: 180px !important;
    height: 188px !important;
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
// :deep(.el-image__inner) {
//   height: 100% !important;
// }
</style>
