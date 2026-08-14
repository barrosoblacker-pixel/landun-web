<!-- 审批人 -->
<template>
  <DrawerDialog size="30%" v-model="visible" destroy-on-close :before-close="sureApprover">
    <template #header>
      <div class="text_header">审批节点配置</div>
    </template>
    <div style="display: flex">
      <span style="color: red; margin-right: 3px">*</span>
      <div class="text_box">审批类型</div>
    </div>
    <el-radio-group v-model="eventType" @change="handleEventChange" :disabled="readonly" v-if="setTypes.length">
      <el-radio v-for="item in setTypes" :key="item.value" :label="item.value" :value="item.value">
        <div class="flex items-center gap-x-5px">
          <span>{{ item.label }}</span>
          <el-popover placement="top-start" :width="200" trigger="hover" :content="WARN_INFO_ENUM[item.value]">
            <template #reference>
              <el-icon color="#999"><InfoFilled /></el-icon>
            </template>
          </el-popover>
        </div>
      </el-radio>
    </el-radio-group>

    <div class="demo-drawer__content">
      <div class="drawer_content">
        <div class="drawer_content_form">
          <!-- 内部审批 -->
          <template v-if="eventType === 'INTERNAL' || eventType === '5'">
            <div style="display: flex">
              <span style="color: red; margin-right: 3px">*</span>
              <div class="text_box">节点类型</div>
            </div>
            <el-select
              v-model="generalType"
              placeholder="请选择"
              :disabled="readonly"
              clearable
              @change="nodeTypeChange"
              style="width: 100%; margin-bottom: 10px">
              <el-option v-for="item in approvalOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <!-- 选择人员 -->
            <template v-if="generalType === 'SOME_PERSONNEL_TYPES_OF_EVENTS'">
              <div class="custom flex items-center gap-x-5px">
                <div class="flex">
                  <span class="text-[red] mr-3px">*</span>
                  <div class="text_box">选择人员</div>
                </div>
                <el-popover placement="top-start" :width="200" trigger="hover" content="审批人可以选择将审批退回其他节点">
                  <template #reference>
                    <el-icon color="#999"><InfoFilled /></el-icon>
                  </template>
                </el-popover>
              </div>
              <el-input ref="inputRef" placeholder="请选择" @click="handleClick" :disabled="readonly" v-model="inputValue" />
            </template>
            <!-- 选择部门 -->
            <template v-if="generalType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS'">
              <div class="custom flex items-center gap-x-5px">
                <div class="flex">
                  <span class="text-[red] mr-3px">*</span>
                  <div class="text_box">选择部门</div>
                </div>
                <el-popover placement="top-start" :width="200" trigger="hover" content="审批人可以选择将审批退回其他节点">
                  <template #reference>
                    <el-icon color="#999"><InfoFilled /></el-icon>
                  </template>
                </el-popover>
              </div>
              <el-select
                v-model="eventId"
                :disabled="readonly"
                placeholder="请选择"
                clearable
                @change="(val) => handleNodeChange('ACCORDING_DEPARTMENT_TYPES_OF_EVENTS', val)">
                <el-option v-for="department in departmentOption" :key="department.id" :label="department.departmentName" :value="department.id" />
              </el-select>
            </template>
            <!-- 选择岗位 -->
            <template v-if="generalType === 'ACCORDING_POSITION_TYPES_OF_EVENTS'">
              <div class="custom">
                <div class="flex">
                  <span class="text-[red] mr-3px">*</span>
                  <div class="text_box">选择岗位</div>
                </div>
              </div>
              <el-select
                v-model="eventId"
                :disabled="readonly"
                placeholder="请选择"
                clearable
                @change="(val) => handleNodeChange('ACCORDING_POSITION_TYPES_OF_EVENTS', val)">
                <el-option v-for="post in postList" :key="post.id" :label="post.postName" :value="post.id" />
              </el-select>
            </template>
            <template
              v-if="generalType !== 'SOME_PERSONNEL_TYPES_OF_EVENTS' && generalType && generalType !== 'SOME_PERSONNEL_TYPES_OF_EVENTS' && eventId">
              <div v-if="typeForUser?.length" class="flex flex-wrap text-[13px] text-[#999] px-10px pt-10px">
                <span v-for="(user, index) in typeForUser" :key="user?.id"
                  >{{ user?.name }}<span v-if="index !== typeForUser.length - 1">、</span>
                </span>
              </div>
              <div v-else class="text-[13px] px-10px pt-10px text-[#999]">
                {{ `${generalType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS' ? '部门' : '岗位'}下暂无人员` }}
              </div>
            </template>
          </template>

          <!-- 监理审批 -->
          <template v-if="eventType === 'SUPERVISION_APPROVAL'">
            <div class="flex">
              <span class="text-[red] mr-3px">*</span>
              <div class="text_box">监理单位</div>
            </div>
            <el-select :disabled="readonly" v-model="supervisor" placeholder="请选择" clearable @change="handleSupervision">
              <el-option v-for="item in supervisorOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
            <div class="flex mt-5px gap-x-3px">
              <span class="text-[red]">*</span>
              <div class="text_box">审批人</div>
            </div>
            <el-input ref="inputRef" placeholder="请选择" @click="handleClick" :disabled="readonly" v-model="inputValue" />
          </template>

          <!-- 建设审批 -->
          <template v-if="eventType === 'CONSTRUCTION_APPROVAL'">
            <div class="flex">
              <span class="text-[red] mr-3px">*</span>
              <div class="text_box">建设单位</div>
            </div>
            <el-select v-model="build" placeholder="请选择" clearable>
              <el-option v-for="item in constructionOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
            <div class="flex mt-5px">
              <span class="text-[red]">*</span>
              <div class="text_box">审批人</div>
            </div>
            <el-input ref="inputRef" placeholder="请选择" @click="handleClick" :disabled="readonly" v-model="inputValue" />
          </template>
        </div>

        <!-- 企业监管审批 -->
        <!-- <div v-if="approverConfig.eventType==4">
            <div style="display:flex;">
              <span style="color:red;">*</span>
              <div class="text_box">企业监管单位</div>
            </div>
            <el-select v-model="bussinessUnit" placeholder="请选择" clearable style="width: 100%;margin:8px 0">
              <el-option v-for="item in []" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>

          <div style="padding-bottom: 10px;">
            <div style="display:flex;">
              <span style="color:red;">*</span>
              <div class="text_box">审批人</div>
            </div>
            <el-input v-model="personSelected" readonly @change="peopleClick" placeholder="请选择">
              <template #suffix>
                  <el-button @click="peopleClick" size="small" plain type="primary" icon="el-icon-plus"
                    circle></el-button>
                </template>
            </el-input>
          </div> -->
      </div>
      <!-- <div style="margin:10px 0;display:flex;justify-content:space-between">
        <div class="text_box">签名</div>
        <el-switch :disabled="readonly" v-model="signature" :active-value="'true'" :inactive-value="'false'" />
      </div> -->
      <div style="margin: 10px 0; display: flex; justify-content: space-between">
        <div class="text_box">转交</div>
        <el-switch :disabled="readonly" v-model="passOn" :active-value="'true'" :inactive-value="'false'" />
      </div>
      <div style="display: flex">
        <span style="color: red; margin-right: 3px">*</span>
        <div class="text_box">多人审批方式</div>
      </div>
      <el-select :disabled="readonly" v-model="multiPersonApprovalMethod" placeholder="请选择">
        <el-option v-for="item in APPROVAL_MENU" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <div style="margin: 10px 0; display: flex; justify-content: space-between">
        <div style="display: flex; justify-content: center; align-items: center">
          <span style="color: red; margin-right: 3px">*</span>
          <div class="text_box">退回节点</div>
          <el-popover placement="top-start" :width="200" trigger="hover" content="审批人可以选择将审批退回其他节点">
            <template #reference>
              <el-icon color="#999"><InfoFilled /></el-icon>
            </template>
          </el-popover>
        </div>
        <el-switch :disabled="readonly" v-model="returnNodeStatus" :active-value="'true'" :inactive-value="'false'" />
      </div>
      <el-select
        :disabled="readonly"
        v-if="returnNodeStatus === 'true'"
        v-model="returnNodeSelection"
        placeholder="请选择"
        style="width: 100%; margin-top: -10px">
        <el-option v-for="item in nodeTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>
    <OrgPeopleSelect ref="selectPeopleRef" :customOrg="customOrgId" @change="(val) => handleNodeChange('SOME_PERSONNEL_TYPES_OF_EVENTS', val)" />
  </DrawerDialog>
</template>
<script setup>
import { ref, watch, computed } from 'vue';
import {
  getDeptList,
  getSysPostList,
  getParentOrgList,
  getBuildOrgListApi,
  getUserListByPostOrDepartment,
} from '@/data/ProcessManagement/ProcessManagementApi';
import { useApprovalStore } from '@/store/approval';
import $func from '@/utils/approval';
import { storeToRefs } from 'pinia';
import OrgPeopleSelect from '@/components/biz/OrgPeopleSelect.vue';
import { useUserStore } from '@/store/userStore';
import { InfoFilled } from '@element-plus/icons-vue';
import { IdentityTypeEnum } from '@/enums/global';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { APPROVAL_MENU, GeneralEnumOptions, LaunchEnumOptions, NODE_TYPE_ENUM_OPTIONS, WARN_INFO_ENUM } from '@/enums/processApproval';
defineProps({
  readonly: {
    type: Boolean,
    default: () => false,
  },
});
const { userIdentity } = storeToRefs(useUserStore());
const { options } = GeneralEnumOptions;
const { options: approvalOptions } = LaunchEnumOptions;
const { options: nodeTypeOptions } = NODE_TYPE_ENUM_OPTIONS;
const store = useApprovalStore();
const { openModelType, approverConfig1 } = storeToRefs(store);
const { setApproverConfig, setOpenModelType } = store;
const visible = computed({
  get: () => openModelType.value === '2',
  set: (val) => setOpenModelType(val),
});
const customOrgId = computed(() => {
  switch (eventType.value) {
    case 'SUPERVISION_APPROVAL':
      return supervisor.value;
    case 'CONSTRUCTION_APPROVAL':
      return build.value;
    default:
      return '';
  }
});
const inputValue = computed({
  get: () => approverCheckedList.value?.map((item) => item.name).join(','),
});
// 审批类型枚举
const setTypes = ref([]);
// 建设单位枚举
const constructionOptions = ref([]);
// 部门枚举
const departmentOption = ref([]);
// 岗位枚举
const postList = ref([]);
// 监理单位枚举
const supervisorOptions = ref([]);
// 部门岗位下人员信息---展示
const typeForUser = ref([]);
// 发起类型
const eventType = ref('1');
// 选择审批节点----内部/监理/建设
const eventId = ref('');
const supervisorEventId = ref('');
const buildEventId = ref('');
// 节点类型----内部/监理/建设
const generalType = ref('');
const supervisor = ref('');
const build = ref('');
// 退回节点
const returnNodeSelection = ref('1');
// 签名
const signature = ref('true');
// 转交
const passOn = ref('true');
// 多人审批方式
const multiPersonApprovalMethod = ref('1');
// 退回开关
const returnNodeStatus = ref('true');
// 审批节点配置
const approverConfig = ref();
// 审批选中节点
const approverCheckedList = ref([]);
const selectPeopleRef = ref(null);

const handleClick = () => {
  selectPeopleRef.value?.open(approverCheckedList.value ?? []);
};

// 节点类型change事件
const nodeTypeChange = async (value) => {
  eventId.value = '';
  approverCheckedList.value = [];
  if (value === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS') {
    await getDepartmentList();
  } else if (value === 'ACCORDING_POSITION_TYPES_OF_EVENTS') {
    await getPostList();
  }
};

const reset = () => {
  approverCheckedList.value = [];
  approverConfig.value = {};
  returnNodeStatus.value = 'true';
  multiPersonApprovalMethod.value = '1';
  passOn.value = 'true';
  signature.value = 'true';
  returnNodeSelection.value = '1';
  eventId.value = '';
  supervisorEventId.value = '';
  buildEventId.value = '';
  generalType.value = '';
  supervisor.value = '';
  build.value = '';
  eventType.value = 'INTERNAL';
  typeForUser.value = [];
};

watch(
  approverConfig1,
  async (val) => {
    if (visible.value) {
      generalType.value = '';
      switch (userIdentity.value?.type) {
        case IdentityTypeEnum['CONSTRUCTION']:
          setTypes.value = options.filter((item) => item.value === 'INTERNAL');
          break;
        case IdentityTypeEnum['SUPERVISOR_UNIT']:
          setTypes.value = options.filter((item) => item.value !== 'SUPERVISION_APPROVAL');
          break;
        case IdentityTypeEnum['CONSTRUCTION_COMPANY']:
          setTypes.value = options;
          break;
        default:
          break;
      }
      approverConfig.value = JSON.parse(JSON.stringify(val));
      eventType.value = val.value?.eventType ? val.value?.eventType : 'INTERNAL';
      switch (String(val.value?.eventType)) {
        // 内部审批
        case 'INTERNAL':
          if (val.value?.generalType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS') {
            await getDepartmentList();
            handleNodeChange('ACCORDING_DEPARTMENT_TYPES_OF_EVENTS', val.value?.eventId);
          } else if (val.value?.generalType === 'ACCORDING_POSITION_TYPES_OF_EVENTS') {
            await getPostList();
            handleNodeChange('ACCORDING_POSITION_TYPES_OF_EVENTS', val.value?.eventId);
          }
          generalType.value = val.value.generalType;
          eventId.value = val.value.eventId && val.value.nodeUserList?.length ? val.value.eventId : '';
          break;
        // 监理审批
        case 'SUPERVISION_APPROVAL':
          await getSupervisorOrgList();
          supervisor.value = val.value.generalType;
          supervisorEventId.value = val.value.eventId;
          break;
        // 建设审批
        case 'CONSTRUCTION_APPROVAL':
          getBuildOrgList();
          build.value = val.value.generalType;
          buildEventId.value = val.value.eventId;
          break;
        default:
          break;
      }
      approverCheckedList.value = val.value?.nodeUserList || [];
      if (val.value?.returnNodeStatus) {
        if (val.value?.returnNodeStatus === 'true') {
          returnNodeSelection.value = val.value?.returnNodeSelection ? val.value?.returnNodeSelection : '1';
        } else returnNodeSelection.value = '';
      } else {
        if (returnNodeStatus.value) {
          returnNodeSelection.value = 'PREVIOUS_NODE';
        } else returnNodeSelection.value = '';
      }
      passOn.value = val.value?.passOn ? val.value?.passOn : 'true';
      multiPersonApprovalMethod.value = val.value?.multiPersonApprovalMethod ? val.value?.multiPersonApprovalMethod : '1';
      returnNodeStatus.value = val.value?.returnNodeStatus ? val.value?.returnNodeStatus : 'true';
    }
  },
  { deep: true, immediate: true }
);

// 审批类型change事件
const handleEventChange = async (value) => {
  supervisor.value = '';
  build.value = '';
  eventId.value = '';
  supervisorEventId.value = '';
  buildEventId.value = '';
  approverCheckedList.value = [];
  if (value === '1') {
    generalType.value = '1';
  } else if (value === 'SUPERVISION_APPROVAL') {
    getSupervisorOrgList();
  } else if (value === 'CONSTRUCTION_APPROVAL') {
    getBuildOrgList();
  }
};

const handleSupervision = () => {
  supervisorEventId.value = '';
  buildEventId.value = '';
  eventId.value = '';
  approverCheckedList.value = [];
};

const getDepartmentList = async () => {
  const res = await getDeptList({ orgId: userIdentity.value?.orgId });
  departmentOption.value = res?.data || [];
};

const getPostList = async () => {
  const res = await getSysPostList({ orgId: userIdentity.value?.orgId });
  postList.value = res.data || [];
};

const getSupervisorOrgList = async () => {
  const res = await getParentOrgList({ orgId: userIdentity.value?.orgId, parentId: '' });
  if (res.data) {
    supervisorOptions.value = res?.data.map((item) => {
      return { value: item.id, label: `${item?.code ?? ''}-${item.name}` };
    });
  }
};

const getBuildOrgList = async () => {
  const res = await getBuildOrgListApi({ orgId: userIdentity.value?.orgId, projectId: userIdentity.value?.projectId, type: 'CONSTRUCTION_SECTION' });
  if (res?.data) {
    constructionOptions.value = res?.data?.map((item) => ({ value: item.id, label: `${item?.code ?? ''}-${item.name}` })) ?? [];
    build.value = res?.data?.[0]?.id;
  }
};

// 人员或部门选择事件
const handleNodeChange = (type, val) => {
  switch (eventType.value) {
    case 'SUPERVISION_APPROVAL':
      supervisorEventId.value = JSON.stringify(val);
      break;
    case 'CONSTRUCTION_APPROVAL':
      buildEventId.value = JSON.stringify(val);
      break;
    default:
      eventId.value = type === 'SOME_PERSONNEL_TYPES_OF_EVENTS' ? JSON.stringify(val) : val;
      break;
  }
  if (type === 'SOME_PERSONNEL_TYPES_OF_EVENTS') {
    approverCheckedList.value = JSON.parse(JSON.stringify(val)) || [];
  } else if (type === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS') {
    const arr = departmentOption.value.filter((item) => item.id && val === item.id);
    approverCheckedList.value = (arr || []).map((item) => ({ ...item, name: item.departmentName }));
  } else if (type === 'ACCORDING_POSITION_TYPES_OF_EVENTS') {
    const arr = postList.value.filter((item) => item.id && val === item.id);
    approverCheckedList.value = (arr || []).map((item) => ({ ...item, name: item.postName }));
  }
  if (type !== 'SOME_PERSONNEL_TYPES_OF_EVENTS') {
    getUserListByPostOrDepartment(type, userIdentity.value?.orgId, val).then((res) => {
      typeForUser.value = res?.data ?? [];
    });
  }
};
const sureApprover = () => {
  let updateConfig = {};
  updateConfig.error = false;
  updateConfig.nodeUserList = approverCheckedList.value || [];
  updateConfig.eventType = eventType.value;
  switch (eventType.value) {
    // 内部审批
    case 'INTERNAL':
      updateConfig.generalType = generalType.value;
      updateConfig.eventId = eventId.value;
      break;
    // 监理审批
    case 'SUPERVISION_APPROVAL':
      updateConfig.generalType = supervisor.value;
      updateConfig.eventId = supervisorEventId.value;
      break;
    // 建设审批
    case 'CONSTRUCTION_APPROVAL':
      updateConfig.generalType = build.value;
      updateConfig.eventId = buildEventId.value;
      break;
    default:
      break;
  }
  updateConfig.passOn = passOn.value;
  updateConfig.signature = signature.value;
  updateConfig.returnNodeStatus = returnNodeStatus.value;
  updateConfig.multiPersonApprovalMethod = multiPersonApprovalMethod.value;
  updateConfig.returnNodeSelection = returnNodeSelection.value;
  const config = { ...approverConfig1.value.value, ...updateConfig };
  setApproverConfig({
    value: { ...config, error: !($func.setApproverStr(config) !== '请设置审核人') },
    flag: true,
    id: approverConfig.value?.id,
  });
  setOpenModelType(null);
  reset();
};
</script>
<style lang="scss" scoped>
:deep(.el-card__header) {
  margin-bottom: 0px !important;
}

:deep(.el-radio__label) {
  display: flex;
  align-items: center;
}

.text_header {
  font-size: 15px;
}

.drawer_content {
  flex: 1 !important;
}

.drawer_content_form {
  background-color: #f9f9f9;
  padding: 10px 20px 20px;
  margin: 15px 2px;
}

.text_box {
  display: flex;
  align-items: center;
  color: #606266;
  font-size: 14px;
  font-weight: bold;
  font-family: 'Helvetica Neue', 'Helvetica', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif !important;
}
</style>
<style scoped lang="scss">
.custom {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0 0 5px;
}

:deep(.el-form-item__label) {
  position: relative;
}

img {
  width: 16px;
  height: 16px;
  margin-left: 2px;
}
</style>
