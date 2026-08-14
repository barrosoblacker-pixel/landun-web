<template>
  <div class="departPosition">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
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
      <div style="margin: 0 15vw">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="关联会议类通知" prop="meetingId">
                <el-select clearable :fit-input-width="true" filter v-model="formInfo.meetingId" placeholder="请选择" @change="updateNoticeType">
                  <el-option v-for="item in noticeOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="类型" prop="type">
                <el-select
                  :disabled="Boolean(formInfo.meetingId)"
                  :fit-input-width="true"
                  filter
                  v-model="formInfo.type"
                  placeholder="请选择"
                  @change="updateType">
                  <el-option v-for="item in createMeetingTypeOpts()" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="会议时间" prop="meetingTime">
                <el-date-picker
                  v-model="formInfo.meetingTime"
                  time-format="HH:mm"
                  value-format="YYYY-MM-DD HH:mm"
                  format="YYYY-MM-DD HH:mm"
                  type="datetime"
                  placeholder="选择时间"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="会议地点" prop="place">
                <el-input maxlength="50" show-word-limit v-model="formInfo.place" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || formInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <el-form-item label="交底类型" prop="infoType">
                <el-select filter v-model="formInfo.infoType" placeholder="请选择">
                  <el-option v-for="item in infoTypeOpts" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formInfo?.meetingType == 'SAFETY_EDUCATION_TRAINING'">
              <el-form-item label="组织部门" prop="deptId">
                <el-select v-model="formInfo.deptId" placeholder="请选择" clearable>
                  <el-option v-for="item in departmentOpts" :key="item.id" :label="item.departmentName" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="主持人" prop="hostName">
                <el-autocomplete
                  v-model="formInfo.hostName"
                  :fetch-suggestions="querySearchAsync"
                  placeholder="请输入"
                  @select="
                    (val) => {
                      handleSelect(val, 'hostName');
                    }
                  "
                  @clear="
                    () => {
                      clearUser('hostName');
                    }
                  "
                  clearable
                  class="w-full" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || formInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <el-form-item label="交底人" prop="disclaimerName">
                <el-autocomplete
                  v-model="formInfo.disclaimerName"
                  :fetch-suggestions="querySearchAsync"
                  placeholder="请输入"
                  @select="
                    (val) => {
                      handleSelect(val, 'disclaimerName');
                    }
                  "
                  @clear="
                    () => {
                      clearUser('disclaimerName');
                    }
                  "
                  clearable
                  class="w-full" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || formInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <el-form-item label="记录人" prop="recordName">
                <el-autocomplete
                  v-model="formInfo.recordName"
                  :fetch-suggestions="querySearchAsync"
                  placeholder="请输入"
                  @select="
                    (val) => {
                      handleSelect(val, 'recordName');
                    }
                  "
                  @clear="
                    () => {
                      clearUser('recordName');
                    }
                  "
                  clearable
                  class="w-full" />
              </el-form-item>
            </el-col>
            <!-- 仅施工身份有 -->
            <el-col :span="12" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' && userIdentity?.type == 'CONSTRUCTION_COMPANY'">
              <el-form-item label="邀请监理单位人员" prop="invitedSupervisorName">
                <el-input
                  @click="openSelectUser"
                  v-model="formInfo.invitedSupervisorName"
                  placeholder="请选择"
                  readonly
                  style="width: 100%; cursor: pointer">
                  <template #suffix>
                    <el-icon color="#3c9cfc" size="20"><CirclePlus /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>

            <el-col :span="12" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || formInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <el-form-item label="参加对象及人数" prop="personNum">
                <el-input maxlength="50" show-word-limit style="width: 100%" v-model="formInfo.personNum" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-else>
              <el-form-item label="参会人数" prop="personNum">
                <el-input
                  maxlength="50"
                  show-word-limit
                  style="width: 100%"
                  v-model.number="formInfo.personNum"
                  :min="1"
                  type="number"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formInfo?.meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || formInfo?.meetingType == 'SAFETY_TECHNICAL_BRIEFING'">
              <el-form-item label="主要交底内容" prop="content">
                <el-input
                  :autosize="{ minRows: 18, maxRows: 60 }"
                  type="textarea"
                  maxlength="10000"
                  show-word-limit
                  v-model="formInfo.content"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24" v-else>
              <el-form-item label="会议内容" prop="content">
                <el-input
                  :autosize="{ minRows: 18, maxRows: 60 }"
                  type="textarea"
                  maxlength="10000"
                  show-word-limit
                  v-model="formInfo.content"
                  placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24" v-for="(item, i) in meetingFiles" :key="i" class="">
              <FileUpload
                :show-label="true"
                :form-label="item.fileName"
                :customModule="item.fileModule"
                :label-required="true"
                :nameWidth="800"
                :showUploadBtn="item?.fileList?.length < 1"
                :limit="1"
                :show-tips="true"
                :file-type="['pdf', 'jpeg', 'jpg', 'png', 'gif']"
                v-model="item.fileList">
                <template #default>
                  <div class="w-[53vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
            <el-col :span="24" class="">
              <FileUpload
                :multiple="true"
                :show-label="true"
                :form-label="'其他附件'"
                :label-required="false"
                :nameWidth="800"
                :showUploadBtn="true"
                :limit="999"
                :show-tips="true"
                :file-type="['pdf', 'jpeg', 'jpg', 'png', 'gif']"
                v-model="otherFiles">
                <template #default>
                  <div class="w-[53vw] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-10px">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm">保存</el-button>
        </div>
      </template>
    </DrawerDialog>
    <PersonnelSelection
      :createSectionDta="createSectionDta"
      :customSection="true"
      :showSearchGroup="false"
      ref="personnelSelectionRef"
      :projectId="userIdentity.projectId || ''"
      @confirm="personnelConfirm" />
    <!-- <selectUserByIdentity
      ref="personnelSelectionRef"
      :jlUserBySg="true"
      :projectId="userIdentity.projectId || ''"
      @confirm="personnelConfirm" /> -->
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { arrayToTree } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import { CirclePlus, UploadFilled } from '@element-plus/icons-vue';
// import selectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import { getExpertList } from '@/data/gridManger/gridManger.js';
import { getDepartmentPostTree } from '@/data/departPosition';
import { useUserStore } from '@/store/userStore';
import dayjs from 'dayjs';
import { useSectionStore } from '@/store/sectionStore';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { addMeetingRecordService, detailMeetingRecordService, editMeetingRecordService, getMeetingNoticeService } from '@/data/systemMeeting/index';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { getMeetingFiles, recordUserConfig, getMeetingConfig, MEETING_CONFIG_IDENTITY } from '../../constants';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';

import { globalMeetingTypeOptions } from '@/enums/meeting';
const submitLoading = ref(false);
let jgArray = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
let { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
let infoTypeOpts = [
  {
    label: '一级',
    value: '一级',
  },
  {
    label: '二级',
    value: '二级',
  },
  {
    label: '三级',
    value: '三级',
  },
];
//构建当前身份可选会议类型
function createMeetingTypeOpts() {
  let config = MEETING_CONFIG_IDENTITY.find((i) => i.identityType.includes(userIdentity.value.type))?.meetingType || [];
  return globalMeetingTypeOptions.options.filter((i) => config.includes(i.value));
}
let meetingFiles = ref([]);
let otherFiles = ref([]);
const formInfo = ref({
  photos: [],
  fileList: [],
});
// 参会人数校验
const validatePassNum = (rule, value, callback) => {
  const regex = /^[1-9]\d*$/;
  let { meetingType } = formInfo.value;
  if (regex.test(value) || meetingType == 'SUB_PROJECT_LEVEL_BRIEFING' || meetingType == 'SAFETY_TECHNICAL_BRIEFING') {
    //参加对象及人员直接通过
    callback();
  } else {
    callback(new Error('参会人数必须为大于0的正整数!'));
  }
};
const formRef = ref(null);
const rules = {
  deptId: [
    {
      required: true,
      message: '请选择组织部门',
      trigger: 'change',
    },
  ],
  infoType: [
    {
      required: true,
      message: '交底类型不能为空',
      trigger: 'change',
    },
  ],
  hostName: [
    {
      required: true,
      message: '主持人不能为空',
      trigger: 'change',
    },
  ],
  type: [
    {
      required: true,
      message: '类型不能为空',
      trigger: 'change',
    },
  ],
  disclaimerName: [
    {
      required: true,
      message: '交底人不能为空',
      trigger: 'change',
    },
  ],
  recordName: [
    {
      required: true,
      message: '记录人不能为空',
      trigger: 'change',
    },
  ],
  invitedSupervisorName: [
    {
      required: true,
      message: '邀请监理单位人员不能为空',
      trigger: 'change',
    },
  ],
  meetingTime: [
    {
      required: true,
      message: '请选择会议时间',
      trigger: 'change',
    },
  ],
  place: [
    {
      required: true,
      message: '请输入会议地点',
      trigger: 'change',
    },
  ],
  personNum: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
    { validator: validatePassNum, trigger: 'blur' },
  ],
  content: [
    {
      required: true,
      message: '请输入',
      trigger: 'change',
    },
  ],
};
const drawerType = ref('');
//drawer-开关
const drawerVisible = ref(false);
const sectionInfo = ref({});
function showDrawer(id, type) {
  sectionInfo.value = getCurOrgAndProjectId();
  drawerType.value = type;
  getNotice();
  getDepartment();
  getSupervisionUser();
  getSectionUser();
  if (id) {
    getDataDetail(id);
  }
  drawerVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  detailMeetingRecordService({ id }).then((res) => {
    formInfo.value = res.data || {};
    // 监理人员
    selectedUserData.value = (formInfo.value.invitedSupervisors || []).map((item) => {
      return { ...item, id: item.personId, name: item.fullName };
    });
    formInfo.value.invitedSupervisorName = (formInfo.value.invitedSupervisors || [])?.map((item) => item?.fullName)?.join(',');
    // 主持人
    formInfo.value.hostName = formInfo.value?.hosts ? formInfo.value?.hosts[0]?.fullName || null : null;
    // 交底人
    formInfo.value.disclaimerName = formInfo.value?.briefingPersons ? formInfo.value?.briefingPersons[0]?.fullName || null : null;
    // 记录人
    formInfo.value.recordName = formInfo.value?.recordPersons ? formInfo.value?.recordPersons[0]?.fullName || null : null;
    let fileModule = getMeetingConfig(formInfo.value?.meetingType)?.fileModule || null;
    // 根据会议类型回显必填文件
    meetingFiles.value = getMeetingFiles(formInfo.value?.meetingType).map((item) => {
      let fileObj = formInfo.value.fileList.find((f) => f.type == item.type);
      return { ...item, fileList: fileObj?.file ? [fileObj?.file] : [], fileModule };
    });
    // 其他附件
    otherFiles.value = formInfo.value.fileList.filter((item) => item.type == 'OTHER').map((item) => item.file);
  });
}
// 构建人员选择tab
function createSectionDta(data) {
  const selfInfo = data.find((item) => item.orgId === userIdentity.value.orgId);
  if (!selfInfo) return [];
  return selfInfo?.relateOrg;
}
const departmentOpts = ref([]);
// 获取部门岗位
const getDepartment = () => {
  let { orgId, supervisionId } = getCurOrgAndProjectId(2);
  getDepartmentPostTree({ orgId: formInfo.value?.orgId || orgId, supervisionId, isShowAll: false }).then((res) => {
    departmentOpts.value = arrayToTree(res?.data?.data || []);
  });
};
// 关联通知类型更新
function updateNoticeType(val) {
  if (val) {
    let obj = noticeOpts.value.find((item) => item.id == val);
    let { orgId, projectId, id: dataId, meetingId } = formInfo.value;
    formInfo.value = { orgId, projectId, id: dataId, meetingId, place: obj?.place, meetingTime: obj?.meetingTime, type: obj.type };
    let fileModule = getMeetingConfig(formInfo.value?.type)?.fileModule || null;
    meetingFiles.value = getMeetingFiles(obj.type).map((item) => {
      return { ...item, fileList: [], fileModule };
    });
  } else {
    formInfo.value = {};
    meetingFiles.value = [];
  }
}
function updateType(val) {
  let fileModule = getMeetingConfig(val)?.fileModule || null;
  meetingFiles.value = getMeetingFiles(val).map((item) => {
    return { ...item, fileList: [], fileModule };
  });
}
let sectionUserOpts = ref([]);
// 获取当前标段下的人员
const querySearchAsync = async (queryString, cb) => {
  let suggestions = [];
  // 获取监管单位下人员
  if (jgArray.includes(userIdentity?.value?.type)) {
    let res2 = await getExpertList({
      supervisionId: userIdentity.value.supervisionId,
      status: 'ACTIVE',
      approveStatus: 'APPROVAL',
      excludeIdentityTypes: ['WORKER'],
    });
    suggestions = (res2.rows || []).map((item) => ({
      value: item.name,
      ...item,
    }));
  } else {
    let { orgId } = sectionInfo.value;
    const res = await getIdentityList({
      orgId: formInfo.value?.orgId || orgId,
      name: queryString,
      approveStatus: 'APPROVAL',
      status: 'ACTIVE',
      excludeIdentityTypes: ['WORKER'],
    });
    const list = res.rows || [];
    suggestions = list.map((item) => ({
      value: item.name,
      ...item,
    }));
  }
  cb(suggestions);
};
// 会议通知
// 监管单位
const supervisionUserOpts = ref([]);
function getSupervisionUser() {
  getExpertList({ supervisionId: userIdentity.value.supervisionId, status: 'ACTIVE' }).then((res) => {
    supervisionUserOpts.value = res?.rows || [];
  });
}
// 标段人员-参建三方
function getSectionUser() {
  let { orgId } = sectionInfo.value;
  getIdentityList({ orgId: orgId, approveStatus: 'APPROVAL', status: 'ACTIVE' }).then((res) => {
    sectionUserOpts.value = res.rows || [];
  });
}
let noticeOpts = ref([]);
function getNotice() {
  let params = {};
  if (jgArray.includes(userIdentity?.value?.type)) {
    params.supervisionId = sectionInfo.value.supervisionId;
  } else {
    params.orgIds = orgList.value.map((item) => item.id);
  }
  getMeetingNoticeService({ ...params }).then((res) => {
    noticeOpts.value = (res.data.rows || []).filter((i) => i.notified == 'NOTIFIED');
  });
}
// 人员选择
const handleSelect = (item, nameLabel) => {
  formInfo.value[nameLabel] = item.name;
};
function clearUser(label) {
  formInfo.value[label] = null;
}
// 选择监理人员
const selectedUserData = ref([]);
const personnelSelectionRef = ref(null);
function openSelectUser() {
  personnelSelectionRef.value?.open(selectedUserData.value);
}
// 处理选人组件的确认事件
const personnelConfirm = (data) => {
  selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
  // 提交用 数组字符串
  formInfo.value.invitedSupervisorName = data.displayText;
  let arr = data.rawData || [];
  // 提交人员参数构建
  formInfo.value.invitedSupervisors = arr.map((item) => {
    // 标段信息-工人取当前身份的
    let orgInfo = { orgId: item.orgId, projectId: item.projectId, supervisionId: item.supervisionId };
    return { personId: item.id, fullName: item.name, isUser: true, confereeId: item.id, ...orgInfo, type: 'SUPERVISOR_INVITED' };
  });
};
const emit = defineEmits(['refreshData']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// 会议文件校验
function validateFile() {
  let nameArr = meetingFiles.value.filter((item) => item && Array.isArray(item.fileList) && item.fileList.length === 0).map((item) => item.fileName);
  if (nameArr.length) {
    let nameStr = nameArr.toString();
    ElMessage.error(`${nameStr}不能为空!`);
    return false;
  }
  return true;
}
// 提交
function submitForm(type) {
  formRef.value?.validate((valid) => {
    if (valid) {
      if (!validateFile()) {
        return;
      }
      submitLoading.value = true;
      // 构建参数
      let params = createParams();
      if (drawerType.value == 'add') {
        addMeetingRecordService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            if (type != 1) {
              drawerVisible.value = false;
            } else {
              // 保存并继续
              let { userId } = formInfo.value;
              formInfo.value = { photos: [], fileList: [], userId };
            }
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editMeetingRecordService(params)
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
  let { orgId, projectId, supervisionId } = getCurOrgAndProjectId(2);
  let params = { ...formInfo.value, orgId: formInfo.value?.orgId || orgId, projectId: formInfo.value.projectId || projectId, supervisionId };
  params.meetingTime = dayjs(params.meetingTime).valueOf();
  params.deptName = departmentOpts.value.find((item) => item.id == formInfo.value.deptId)?.departmentName || null;
  // 文件参数处理
  let files = meetingFiles.value.map((item) => {
    let fileIds = item.fileList.map((file) => file.id);
    return { fileName: item.fileName, fileId: fileIds[0], type: item.type };
  });
  let otherFile = otherFiles.value.map((item) => {
    return { fileName: item.fileName, fileId: item.id, type: 'OTHER' };
  });
  params.files = [...files, ...otherFile];
  // 人员参数处理
  let obj = createUser();
  delete params.hostName;
  delete params.disclaimerName;
  delete params.invitedSupervisorName;
  delete params.recordName;
  return { ...params, ...obj };
}
function createUser() {
  // 处理会议记录人员参数
  let { orgId, projectId, supervisionId } = userIdentity.value;
  let obj = {};
  recordUserConfig.forEach((item) => {
    let { type, label, nameLabel } = item;
    // 对应人员名称是否存在
    if (formInfo.value[nameLabel]) {
      let arr = jgArray.includes(userIdentity?.value?.type) ? supervisionUserOpts.value : sectionUserOpts.value;
      // 查找当前人员是否在
      let userObj = arr.find((item) => item.name == formInfo.value[nameLabel]);
      obj[label] = [
        {
          fullName: userObj?.name || formInfo.value[nameLabel],
          personId: userObj?.id || null,
          isUser: userObj?.id ? true : false,
          type: type,
          orgId,
          projectId,
          supervisionId,
        },
      ];
    }
  });
  return obj;
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  formInfo.value = {};
  selectedUserData.value = [];
  meetingFiles.value = [];
  otherFiles.value = [];
  drawerVisible.value = false;
}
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
</style>
