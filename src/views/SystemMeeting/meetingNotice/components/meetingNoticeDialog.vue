<template>
  <div class="">
    <!-- 会议通知 -->
    <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="50vw" v-model="dialogVisible" @close="dialogClosed">
      <el-scrollbar height="500px">
        <div style="overflow-x: hidden; padding-right: 10px">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="会议类型" prop="type">
                  <el-select
                    :disabled="dialogType == 'change' || jgArray.includes(userIdentity?.type)"
                    filter
                    v-model="formInfo.type"
                    placeholder="请选择"
                    @change="updateMeetType">
                    <el-option v-for="item in createMeetingTypeOpts()" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="会议名称" prop="name">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="formInfo.type == 'SAFETY_MEETING'">
                <el-form-item label="安全会议类型" prop="safetyMeetingType">
                  <el-select :disabled="dialogType == 'change'" filter v-model="formInfo.safetyMeetingType" placeholder="请选择" clearable>
                    <el-option v-for="item in safetyMeetingType" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="formInfo.type && !noBusinessType.includes(formInfo.type)">
                <!-- 关联方案非必选 -->
                <el-form-item :label="businessLabel" :prop="formInfo.type == 'SAFETY_TECHNICAL_BRIEFING' ? '' : 'businessName'">
                  <div style="position: absolute; right: 0px; top: -35px; z-index: 100" v-if="formInfo.type == 'SAFETY_EDUCATION_TRAINING'">
                    <el-checkbox @change="updateRelated" v-model="isRelated" label="关联计划" size="large" />
                  </div>
                  <el-input
                    style="width: 100%"
                    v-if="formInfo.type == 'SAFETY_EDUCATION_TRAINING' && !isRelated"
                    maxlength="50"
                    show-word-limit
                    v-model="formInfo.businessName"
                    placeholder="请输入" />
                  <el-select
                    v-else
                    :fit-input-width="true"
                    :disabled="dialogType == 'change'"
                    filter
                    @change="updateBusiness"
                    v-model="formInfo.businessId"
                    placeholder="请选择"
                    clearable>
                    <el-option v-for="item in businessOpts" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="时间" prop="meetingTime">
                  <el-date-picker
                    v-model="formInfo.meetingTime"
                    time-format="HH:mm"
                    value-format="YYYY-MM-DD HH:mm"
                    format="YYYY-MM-DD HH:mm"
                    type="datetime"
                    placeholder="选择时间"
                    style="width: 100%" />
                  <!-- <el-date-picker
                    v-model="formInfo.meetingTime"
                    time-format="HH:mm"
                    :disabled-date="disabledDate"
                    value-format="YYYY-MM-DD HH:mm"
                    format="YYYY-MM-DD HH:mm"
                    type="datetime"
                    placeholder="选择时间"
                    style="width: 100%" /> -->
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="地点" prop="place">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.place" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="参会人员" prop="peopleIds" v-if="jgArray.includes(userIdentity?.type)">
                  <el-select filter v-model="formInfo.peopleIds" placeholder="请选择" @change="updateMeetType" multiple>
                    <el-option v-for="item in supervisionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
                <div v-else>
                  <el-form-item label="参会人员(管理人员)" prop="peopleName">
                    <el-input
                      @click="openSelectMeetingUser('manger')"
                      v-model="formInfo.peopleName"
                      placeholder="请选择"
                      readonly
                      style="width: 100%; cursor: pointer">
                      <template #suffix>
                        <el-icon color="#3c9cfc" size="20"><CirclePlus /></el-icon>
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item v-if="showWorkerSelect" label="参会人员(作业人员)" prop="workerName">
                    <el-input
                      @click="openSelectMeetingUser('worker')"
                      v-model="formInfo.workerName"
                      placeholder="请选择"
                      readonly
                      style="width: 100%; cursor: pointer">
                      <template #suffix>
                        <el-icon color="#3c9cfc" size="20"><CirclePlus /></el-icon>
                      </template>
                    </el-input>
                  </el-form-item>
                </div>
              </el-col>
              <el-col :span="24">
                <el-form-item label="会议内容" prop="content">
                  <el-input type="textarea" maxlength="10000" show-word-limit v-model="formInfo.content" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>

      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button v-if="dialogType != 'change'" :disabled="submitLoading" type="primary" @click="submitForm('WAIT')">保存</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm('NOTIFIED')">{{
            dialogType == 'change' ? '立即通知' : '保存并通知'
          }}</el-button>
        </div>
      </template>
    </DefaultDialog>
    <PersonnelSelection
      ref="PersonnelSelectionRef"
      :model="PersonnelSelectionModel"
      :showSearchGroup="false"
      :projectId="sectionInfo.projectId || orgList[0]?.projectId || ''"
      @confirm="
        (data) => {
          personnelConfirm(data, 'manger');
        }
      " />
    <WorkerSelection
      ref="WorkerSelectionRef"
      :projectId="sectionInfo.projectId || orgList[0]?.projectId || ''"
      @confirm="
        (data) => {
          personnelConfirm(data, 'worker');
        }
      " />
  </div>
</template>
<script setup>
import { ref, inject, computed } from 'vue';
import { ElMessage } from 'element-plus';
import {
  detailMeetingNoticeService,
  addMeetingNoticeService,
  editMeetingNoticeService,
  changeMeetingNoticeService,
  getRelatedBusListService,
} from '@/data/systemMeeting/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import dayjs from 'dayjs';
import { globalMeetingTypeOptions } from '@/enums/meeting';
import { useUserStore } from '@/store/userStore';
import { safetyMeetingType, meetingConfigOpts, MEETING_CONFIG_IDENTITY } from '../../constants';
import { storeToRefs } from 'pinia';
import { CirclePlus } from '@element-plus/icons-vue';
import { useSectionStore } from '@/store/sectionStore';
import { getExpertList } from '@/data/gridManger/gridManger.js';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import WorkerSelection from '@/components/biz/PersonnelSelection/WorkerSelection.vue';
const { orgList } = storeToRefs(useSectionStore());
const dialogVisible = ref(false);
const submitLoading = ref(false);
const businessLabel = ref(null);
let jgArray = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
// 无关联业务类型
let noBusinessType = ['SAFETY_MEETING', 'PIPELINE_BRIEFING', 'OTHER'];
const formRef = ref();
let { userIdentity } = storeToRefs(useUserStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const isRelated = ref(true);
// // 日期禁用
// const disabledDate = (time) => {
//   const today = new Date().setHours(0, 0, 0, 0);
//   const timeValue = time.getTime();
//   return timeValue > today;
// };
const rules = {
  name: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
  type: [
    {
      required: true,
      message: '请选择会议类型',
      trigger: 'change',
    },
  ],
  safetyMeetingType: [
    {
      required: true,
      message: '请选择安全会议类型',
      trigger: 'change',
    },
  ],
  businessName: [
    {
      required: true,
      message: '关联业务不能为空',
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
  peopleName: [
    {
      required: true,
      message: '请选择参会人员',
      trigger: 'blur',
    },
  ],
  peopleIds: [
    {
      required: true,
      message: '请选择参会人员',
      trigger: 'blur',
    },
  ],
};

const titleMap = {
  edit: '编辑会议',
  detail: '详情',
  add: '新增会议',
  change: '会议变更',
};
// // 日期禁用
// const disabledDate = (time) => {
//   return time.getTime() < Date.now() - 86400000;
// };
// 当前标段信息
let sectionInfo = ref(getCurOrgAndProjectId(2));
const dialogType = ref('');
let workerMeetingTye = ['SAFETY_EDUCATION_TRAINING', 'SUB_PROJECT_LEVEL_BRIEFING', 'SAFETY_TECHNICAL_BRIEFING'];
//人员组件选择model
const showWorkerSelect = computed(() => {
  if (workerMeetingTye.includes(formInfo.value.type) && userIdentity.value.type == 'CONSTRUCTION_COMPANY') {
    return true;
  }
  return false;
});
function showDialog(id, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo.value = getCurOrgAndProjectId(2);
  if (id) {
    getDataDetail(id);
  } else {
    if (jgArray.includes(userIdentity?.value?.type)) {
      // 监管单位
      formInfo.value.type = 'OTHER';
    }
  }
  // 获取监管单位下人员
  if (jgArray.includes(userIdentity?.value?.type)) {
    getSupervisionUser();
  }
  dialogVisible.value = true;
}
//关联计划按钮更新
function updateRelated() {
  formInfo.value.businessId = null;
  formInfo.value.businessName = null;
}
function updateBusiness(v) {
  let obj = businessOpts.value.find((i) => i.id == v);
  formInfo.value.businessName = obj?.name || null;
}
// 获取详情
function getDataDetail(id) {
  detailMeetingNoticeService({ id }).then(async (res) => {
    formInfo.value = res?.data || {};
    if (jgArray.includes(userIdentity?.value?.type)) {
      formInfo.value.peopleIds = formInfo.value.conferees.map((item) => item.confereeId);
    } else {
      let config = meetingConfigOpts.find((item) => item.type == formInfo.value.type);
      if (config && !noBusinessType.includes(formInfo.value.type)) {
        businessLabel.value = config.association;
        getBusinessOpts();
        // businessOpts.value = await config?.associationList({ orgIds: orgList.value.map((item) => item.id) });
      }
      let worker = formInfo.value.conferees.filter((i) => !i.isUser);
      let manger = formInfo.value.conferees.filter((i) => i.isUser);
      // 参会人员回显
      formInfo.value.peopleName = manger.map((item) => item.fullName)?.join(',');
      formInfo.value.workerName = worker.map((item) => item.fullName)?.join(',');

      selectedUserData.value = manger.map((item) => {
        return { ...item, name: item.fullName, id: item.confereeId };
      });
      selectedWorkerData.value = worker.map((item) => {
        return { ...item, name: item.fullName, id: item.confereeId };
      });
      isRelated.value = formInfo.value.businessId && formInfo.value.type == 'SAFETY_EDUCATION_TRAINING' ? true : false;
      createPersonnelSelectionModel(formInfo.value.type);
    }
  });
}
//构建当前身份可选会议类型
function createMeetingTypeOpts() {
  let config = MEETING_CONFIG_IDENTITY.find((i) => i.identityType.includes(userIdentity.value.type))?.meetingType || [];
  return globalMeetingTypeOptions.options.filter((i) => config.includes(i.value));
}
//构建人员组件选择模式
const PersonnelSelectionModel = ref('main');
function createPersonnelSelectionModel(type) {
  let mainModel = ['SAFETY_EDUCATION_TRAINING', 'SAFETY_MEETING'];
  let allModel = ['PIPELINE_BRIEFING', 'OTHER'];
  let downModel = ['SUPERVISION_PLAN_BRIEFING', 'SUPERVISION_DETAILS_BRIEFING', 'SUB_PROJECT_LEVEL_BRIEFING', 'SAFETY_TECHNICAL_BRIEFING'];
  if (mainModel.includes(type)) {
    //主模式
    PersonnelSelectionModel.value = 'main';
    return;
  }
  if (allModel.includes(type)) {
    //全部
    PersonnelSelectionModel.value = 'all';
    return;
  }
  if (downModel.includes(type)) {
    //向下查找
    PersonnelSelectionModel.value = 'down';
    return;
  }
}
const businessOpts = ref([]);
// 会议类型更新
async function updateMeetType(val) {
  formInfo.value.businessId = null;
  if (val == 'SAFETY_EDUCATION_TRAINING') {
    isRelated.value = true;
  } else {
    isRelated.value = false;
  }

  let config = meetingConfigOpts.find((item) => item.type == val);
  if (config && !noBusinessType.includes(val)) {
    businessLabel.value = config.association;
    getBusinessOpts();
    // businessOpts.value = await config.associationList({ orgIds: orgList.value.map((item) => item.id) });
  }
  formInfo.value.peopleName = null;
  formInfo.value.workerName = null;
  selectedUserData.value = [];
  selectedWorkerData.value = [];
  createPersonnelSelectionModel(val);
}
// 获取关联业务列表
function getBusinessOpts() {
  getRelatedBusListService({ orgIds: orgList.value.map((item) => item.id), type: formInfo.value.type }).then((res) => {
    businessOpts.value = res.data || [];
  });
}
// 监管单位
const supervisionUserOpts = ref([]);
function getSupervisionUser() {
  getExpertList({ supervisionId: userIdentity.value.supervisionId, status: 'ACTIVE' }).then((res) => {
    supervisionUserOpts.value = res?.rows || [];
  });
}
const selectedUserData = ref([]);
const selectedWorkerData = ref([]);
const WorkerSelectionRef = ref(null);
// 选择参会人员
const PersonnelSelectionRef = ref(null);
function openSelectMeetingUser(type) {
  if (type == 'manger') {
    PersonnelSelectionRef.value?.open(selectedUserData.value || []);
  } else {
    WorkerSelectionRef.value?.open(selectedWorkerData.value || []);
  }
}
// 处理选人组件的确认事件
const personnelConfirm = (data, type) => {
  if (type == 'manger') {
    //管理人员
    selectedUserData.value = JSON.parse(JSON.stringify(data.rawData));
    formInfo.value.peopleName = data.displayText;
  } else {
    selectedWorkerData.value = JSON.parse(JSON.stringify(data.rawData));
    formInfo.value.workerName = data.displayText;
  }

  // 人员合并（管理人员，作业人员）
  let resArr = [...selectedUserData.value, ...selectedWorkerData.value];
  // 提交人员参数构建
  formInfo.value.conferees = resArr.map((item) => {
    // 标段信息-工人取当前身份的
    let orgInfo = item.isUser
      ? { orgId: item.orgId, projectId: item.projectId, supervisionId: item.supervisionId }
      : { orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId };
    return { id: item.id, fullName: item.name, isUser: item.isUser, confereeId: item.id, ...orgInfo };
  });
};

// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
  selectedUserData.value = [];
  selectedWorkerData.value = [];
}
/**
 * 
 * WAIT: '待通知', //待通知 ==
  NOTIFIED: '已通知', //已通知 ==
  CANCEL: '已取消', //已取消 ==
 */

function submitForm(status) {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      params.notified = status;
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editMeetingNoticeService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else if (dialogType.value == 'add') {
        // 新增会议
        addMeetingNoticeService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        // 会议变更
        changeMeetingNoticeService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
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
  let { orgId, projectId, supervisionId } = sectionInfo.value;
  let params = {
    ...formInfo.value,
    orgId: formInfo.value.orgId || orgId,
    projectId: formInfo.value.projectId || projectId,
    supervisionId: formInfo.value.supervisionId || supervisionId,
  };
  params.meetingTime = dayjs(params.meetingTime).valueOf();
  let res = businessOpts.value.find((item) => item.id == formInfo.value.businessId);
  params.businessName = params.businessName || res?.name || null;
  // 监管单位参会人员
  if (jgArray.includes(userIdentity?.value?.type)) {
    let arr = supervisionUserOpts.value.filter((item) => formInfo.value.peopleIds.includes(item.id));
    params.conferees = arr.map((item) => {
      return { id: item.id, fullName: item.name, isUser: true, confereeId: item.id, supervisionId: item.supervisionId };
    });
  }
  return params;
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
