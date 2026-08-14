<script setup lang="ts">
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { computed, onUnmounted, ref, watchEffect, watch } from 'vue';
import { SysOrgVO, useGetSectionFilterConfig, type AreaInfo } from '@/data/permissionData';
import { routeNameWhiteList, permissionTypeMap } from './constants.js';
import { useUserStore } from '@/store/userStore';
import { useTabStore } from '@/store/useTabStore';
import { usePermissionStore } from '@/store/permissionStore';
const managementSystemStore = useTabStore();
import { useRoute } from 'vue-router';
const props = defineProps({
  source: {
    type: String,
    default: 'system',
  },
});
const route = useRoute();
const lastType = ref<string | null>(null);
const lastTab = ref<string | null>(null);
const lastRoute = ref<string | null>(null);
const isOperatingProceduresFilterHidden = ref(false);
// 状态与存储
const sectionStore = useSectionStore();
const userStore = useUserStore();
const permissionStore = usePermissionStore();
const { userIdentity } = storeToRefs(userStore);
const { permissions } = storeToRefs(permissionStore);
const { currentItem } = storeToRefs(managementSystemStore);
const {
  regionId,
  supervisionId,
  projectId,
  sectionId,
  areaList,
  supervisionList,
  projectList,
  sectionList,
  orgList,
  urbanArea,
  supervision,
  project,
  section,
  anyFilterEnabled,
} = storeToRefs(sectionStore);

// 常量定义
const NOT_FOUND_ORG: SysOrgVO = {
  id: 'NOT_FOUND',
  projectId: '',
  logoFileId: '',
  name: '',
  code: '',
  type: '',
  lng: '',
  lat: '',
  location: '',
  price: '',
  cost: '',
  mileageSegment: '',
  mileage: '',
  startDate: '',
  endDate: '',
  signDate: '',
  projectGeneralize: '',
  climate: '',
  hydrological: '',
  topography: '',
  remark: '',
  childOrgIds: '',
  attachments: '',
  members: '',
  orgApplication: '',
  audited: false,
};

// 组件通信
const emit = defineEmits<{
  ready: [];
}>();
const isReady = ref(false);

// 省市区 是否主动清除标记
const regionIdIsInitiativeClear = ref(false);

// API调用
const { getSectionFilterConfigResult, getSectionFilterConfig } = useGetSectionFilterConfig({
  onSuccess() {
    areaList.value = getSectionFilterConfigResult.value?.data?.areaList;
    supervisionList.value = getSectionFilterConfigResult.value?.data?.sysSupervisionBOList;
    projectList.value = getSectionFilterConfigResult.value?.data?.sysProjectVOList;
    sectionList.value = getSectionFilterConfigResult.value?.data?.sysOrgVOList;
    if (userIdentity.value?.type !== 'ADMIN') {
      isReady.value = true;
    }
    // 在 resetSection 中 regionId 不会被重置
    if (!sectionId.value && !projectId.value && !supervisionId.value && !regionIdIsInitiativeClear.value) {
      // 根据用户身份初始化
      initByUserIdentity();
    } else {
      // 根据已选择的数据回显
      echoByStore();
    }

    emit('ready');
  },
});

// 选项列表 - 省/市/区
interface AreaOption {
  label: string;
  value: string;
  children?: AreaOption[];
  [key: string]: unknown;
}
const formatAreaList = (list: AreaInfo[]): AreaOption[] => {
  return list.map((item) => ({
    label: item.sysAdministrativeRegion,
    value: item.sysAdministrativeRegionId,
    children: item.children && item.children.length > 0 ? formatAreaList(item.children) : undefined,
  }));
};
const areaListOptions = computed(() => formatAreaList(areaList.value || []));
// 选项列表 - 执法监督机构
const supervisionListOptions = computed(() => {
  if (regionId.value && regionId.value !== '1') {
    return (supervisionList.value || [])
      .filter((item) => item.areaId === regionId.value)
      .map((item) => ({ label: item.name, value: item.id, areaId: item.areaId }));
  }
  return (supervisionList.value || []).map((item) => ({
    label: item.name,
    value: item.id,
    areaId: item.areaId,
  }));
});
// 选项列表 - 项目
const projectListOptions = computed(() => {
  if (supervisionId.value) {
    return (projectList.value || [])
      .filter((item) => {
        if (item.supervisionIds && item.supervisionIds.length > 0) {
          return item.supervisionIds.includes(supervisionId.value as string);
        } else if (item.supervisionId) {
          return item.supervisionId.split(',').includes(supervisionId.value as string);
        }
        return false;
      })
      .map((item) => ({ label: item.name, value: item.id, supervisionId: item.supervisionId }));
  }
  return !supervision.value
    ? (projectList.value || []).map((item) => ({
        label: item.name,
        value: item.id,
        supervisionId: item.supervisionId,
      }))
    : [];
});
// 选项列表 - 标段
const sectionListOptions = computed(() => {
  if (projectId.value) {
    return (sectionList.value || [])
      .filter((item) => item.projectId === projectId.value)
      .map((item) => ({
        label: item.code,
        value: item.id,
        projectId: item.projectId,
      }));
  }
  return (sectionList.value || []).map((item) => ({
    label: item.code,
    value: item.id,
    projectId: item.projectId,
  }));
});

/**
 * 初始化用户身份相关数据
 *
 * 在进行筛选的时候需要一级一级进行筛选；
 * 仅可进行以下四种配置方式：
 *  （1）地区、行业监管、项目、标段；
 *  （2）行业监管、项目、标段；
 *  （3）项目、标段；
 *  （4）标段；
 */
const initByUserIdentity = () => {
  if (['ADMIN', 'INDUSTRY_EXPERT'].includes(userIdentity.value?.type || '')) {
    // 行业专家、匠道身份（admin） 可以查全部数据 四级都不用回显
    orgList.value = [];
  } else if (['INDUSTRY_SUPERVISION', 'PROJECT_SUPERVISION', 'ENTERPRISE_SUPERVISION'].includes(userIdentity.value?.type || '')) {
    // 监管单位（项目监管、企业监管、行业监管） 仅能回显前俩级
    supervisionEcho(userIdentity.value?.supervisionId);
  } else {
    if (userIdentity.value?.identityType !== 'PROJECT_MANAGER') {
      // 非参建三方、匠道身份（admin）、监管单位（项目监管、企业监管、行业监管）时 更新组织列表
      updateOrgList();
    }
    // 根据用户登陆后的 userIdentity 信息中的对应字段进行回显
    echoByUserIdentity();
  }
};
// 根据用户信息回显
const echoByUserIdentity = () => {
  if (userIdentity.value?.orgId) {
    // 优先标段
    sectionEcho(userIdentity.value?.orgId);
  } else if (userIdentity.value?.projectId) {
    // 其次项目
    projectEcho(userIdentity.value?.projectId);
  } else if (userIdentity.value?.supervisionId) {
    // 最后执法监督机构（监管单位）
    supervisionEcho(userIdentity.value?.supervisionId);
  } else {
    console.error('用户的orgId、projectId、supervisionId字段为空');
  }
};
// 筛选项回显 - 标段
const sectionEcho = (sectionIdParam: string | undefined) => {
  // console.log('sectionEcho ===>', sectionIdParam);
  const sectionItem = sectionList.value?.find((item) => item.id === sectionIdParam);
  if (sectionItem) {
    sectionId.value = sectionIdParam;
    projectEcho(sectionItem?.projectId);
  } else if (['PROJECT_MANAGER'].includes(userIdentity.value?.identityType || '')) {
    // 指挥部 可能存在自身标段不可选的情况 此时直接从 项目 开始回显
    projectEcho(userIdentity.value?.projectId);
  }
};
// 筛选项回显 - 项目
const projectEcho = (projectIdParam: string | undefined) => {
  // console.log('projectEcho ===>', projectIdParam);
  const projectItem = projectList.value?.find((item) => item.id === projectIdParam);
  if (projectItem) {
    projectId.value = projectIdParam;
    let sId = projectItem?.supervisionId;
    if (projectItem?.supervisionIds && projectItem.supervisionIds.length > 0) {
      sId = projectItem.supervisionIds[0];
    } else if (sId && sId.includes(',')) {
      sId = sId.split(',')[0];
    }
    supervisionEcho(sId);
  }
};
// 筛选项回显 - 执法监督机构
const supervisionEcho = (supervisionIdParam: string | undefined) => {
  // console.log('supervisionEcho ===>', supervisionIdParam);
  const supervisionItem = supervisionList.value?.find((item) => item.id === supervisionIdParam);
  if (supervisionItem) {
    supervisionId.value = supervisionIdParam;
    regionId.value = supervisionItem?.areaId;
  }
};
// 根据已选择的数据回显
const echoByStore = () => {
  if (sectionId.value) {
    const sectionItem = sectionListOptions.value?.find((item) => item.value === sectionId.value);
    if (!sectionItem) {
      sectionId.value = undefined;
    }
  }
  if (projectId.value) {
    const projectItem = projectListOptions.value?.find((item) => item.value === projectId.value);
    if (!projectItem) {
      projectId.value = undefined;
    }
  }
  if (supervisionId.value) {
    const supervisionItem = supervisionListOptions.value?.find((item) => item.value === supervisionId.value);
    if (!supervisionItem) {
      supervisionId.value = undefined;
    }
  }
  // 注：regionId 同账号同身份 省市区 正常是不会改变的 故不做处理
};

// 监听事件优化：使用watchEffect自动追踪依赖
watchEffect(() => {
  // 当以下任一状态变化时更新组织列表
  if (isReady.value) {
    // 访问 supervisionId.value 以确保其变化能触发更新
    void supervisionId.value;
    updateOrgList();
  }
});

// 核心逻辑：更新组织列表
const updateOrgList = () => {
  // 处理项目列表不存在的情况
  if (!projectList.value?.length) {
    orgList.value = [NOT_FOUND_ORG];
    return;
  }
  // 根据不同条件过滤标段
  if (sectionId.value) {
    orgList.value = (sectionList.value || []).filter((item) => item.id === sectionId.value) || [];
  } else if (projectId.value) {
    orgList.value = (sectionList.value || []).filter((item) => item.projectId === projectId.value) || [];
  } else {
    // 基于监管单位过滤
    let supervisionIds: string[] = [];
    if (supervisionId.value) {
      supervisionIds = [supervisionId.value];
    } else {
      supervisionIds = supervisionListOptions.value.map((item) => item.value);
    }
    const filteredProjects = (projectList.value || []).filter((item) => {
      let ids: string[] = [];
      if (item.supervisionIds && item.supervisionIds.length > 0) {
        ids = item.supervisionIds;
      } else if (item.supervisionId) {
        ids = item.supervisionId.split(',');
      }
      return ids.some((id) => supervisionIds.includes(id));
    });
    const projectIds = filteredProjects.map((item) => item.id);
    orgList.value = (sectionList.value || []).filter((item) => projectIds.includes(item.projectId)) || [];
  }
  // console.log('updateOrgList ===>', orgList.value);
  if (!orgList.value?.length) {
    // 过滤后 无标段
    orgList.value = [NOT_FOUND_ORG];
  } else if (orgList.value?.length == 1) {
    // 过滤后 只有一条标段 则直接赋值（避免 切换路由或tab时 丢失标段id）
    sectionId.value = orgList.value[0].id;
  }
};

watch(
  [() => currentItem, () => route.name],
  ([newTab, newRoute]) => {
    // console.log('SectionSelectGroup newTab ===>', newTab.value);
    // console.log('SectionSelectGroup newRoute ===>', newRoute);
    // 路由改变
    if (lastRoute.value !== newRoute) {
      // 是否在白名单
      if (routeNameWhiteList.includes(newRoute as string)) {
        // 在 tab 切换
        tabOrRouteNameChange(newTab?.value as string);
      } else {
        // 不在 路由 切换
        tabOrRouteNameChange(newRoute as string);
      }
    } else if (lastTab.value !== newTab.value) {
      // tab 切换
      tabOrRouteNameChange(newTab?.value as string);
    }
    syncOperatingProceduresFilterVisible(newTab?.value as string, newRoute as string);
    lastRoute.value = newRoute as string;
    lastTab.value = newTab.value;
  },
  { immediate: true, deep: true }
);
// 页面、tab切换时 触发获取 permissions
function tabOrRouteNameChange(str: string) {
  let type = permissionTypeMap[str as keyof typeof permissionTypeMap] || '';
  // console.log('tabOrRouteNameChange type ===>', type);
  // console.log('tabOrRouteNameChange lastType ===>', lastType.value);
  if (type === lastType.value) return;
  lastType.value = type;
  // 仅标段可能无匹配数据 切换时先重置
  // sectionId.value = undefined;
  getSectionFilterConfig({ type });
}

// 施工身份的操作规程不显示顶部下拉
function syncOperatingProceduresFilterVisible(tabPermission: string, routeName: string) {
  const shouldHide =
    routeName === 'MANAGEMENT_SYSTEM' && tabPermission === 'system:OperatingProcedures:tab' && userIdentity.value?.type === 'CONSTRUCTION_COMPANY';

  if (shouldHide) {
    urbanArea.value = false;
    supervision.value = false;
    project.value = false;
    section.value = false;
    anyFilterEnabled.value = false;
    isOperatingProceduresFilterHidden.value = true;
    return;
  }

  if (isOperatingProceduresFilterHidden.value && routeName === 'MANAGEMENT_SYSTEM') {
    urbanArea.value = !!permissions.value?.includes('system:ManagementSystem:UrbanArea');
    supervision.value = !!permissions.value?.includes('system:ManagementSystem:Supervision');
    project.value = !!permissions.value?.includes('system:ManagementSystem:Project');
    section.value = !!permissions.value?.includes('system:ManagementSystem:Section');
    anyFilterEnabled.value = !!(urbanArea.value || supervision.value || project.value || section.value);
  }

  isOperatingProceduresFilterHidden.value = false;
}

// 省/市/区 变化时，重置下面的选择器
function handleChangeRegion() {
  supervisionId.value = undefined;
  projectId.value = undefined;
  sectionId.value = undefined;
  // 如果区域ID存在 或者用户身份不是管理员，则设置为就绪状态
  if (regionId.value || userIdentity.value?.type !== 'ADMIN') {
    isReady.value = true;
  } else {
    isReady.value = false;
    orgList.value = [];
  }

  // 若 省/市/区 为主动清空，须标记，避免切换路由或者tab重新赋值默认下拉数据
  regionIdIsInitiativeClear.value = !regionId.value ? true : false;
}

function handleChangeSupervision() {
  projectId.value = undefined;
  sectionId.value = undefined;
  isReady.value = true;
}

function handleChangeProject() {
  sectionId.value = undefined;
  isReady.value = true;
}

onUnmounted(() => {
  sectionStore.resetSection();
});
</script>

<template>
  <el-form class="flex flex-row gap-2 items-center" v-if="anyFilterEnabled && props.source == 'system'">
    <el-form-item v-if="urbanArea" class="mb-0">
      <el-cascader
        v-model="regionId"
        class="flex-1 w-48"
        placeholder="省/市/区"
        clearable
        filterable
        popper-class="area-cascader-popper"
        :options="areaListOptions"
        :props="{ emitPath: false, checkStrictly: true, value: 'value', label: 'label' }"
        @change="handleChangeRegion" />
    </el-form-item>

    <el-form-item v-if="supervision" class="mb-0">
      <el-select
        @change="handleChangeSupervision"
        filterable
        v-model="supervisionId"
        :disabled="urbanArea && !regionId"
        class="flex-1 w-48"
        placeholder="执法监督机构"
        clearable>
        <el-option v-for="item in supervisionListOptions" :key="`${item.value}-${item.areaId}`" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>

    <el-form-item v-if="project" class="mb-0">
      <el-select
        filterable
        @change="handleChangeProject"
        v-model="projectId"
        :disabled="supervision && !supervisionId"
        class="flex-1 w-48"
        placeholder="选择项目"
        clearable>
        <el-option v-for="item in projectListOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>

    <el-form-item v-if="section" class="mb-0">
      <el-select filterable v-model="sectionId" :disabled="project && !projectId" class="flex-1 w-48" placeholder="选择标段" clearable>
        <el-option v-for="item in sectionListOptions" :key="`${item.value}-${item.projectId}`" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
  </el-form>
  <!-- 数据大屏下拉选择 -->
  <el-form class="flex flex-row gap-1 items-center" v-if="anyFilterEnabled && props.source == 'screen'">
    <el-form-item v-if="urbanArea" class="mb-0">
      <el-cascader
        popper-class="local-dark-select-popper local-dark-cascader-popper area-cascader-popper"
        size="small"
        v-model="regionId"
        class="flex-1 w-48"
        placeholder="省/市/区"
        clearable
        filterable
        :options="areaListOptions"
        :props="{ emitPath: false, checkStrictly: true, value: 'value', label: 'label' }"
        @change="handleChangeRegion" />
    </el-form-item>

    <el-form-item v-if="supervision" class="mb-0">
      <el-select
        size="small"
        popper-class="local-dark-select-popper"
        @change="handleChangeSupervision"
        filterable
        v-model="supervisionId"
        :disabled="urbanArea && !regionId"
        class="flex-1 w-48"
        placeholder="执法监督机构"
        clearable>
        <el-option v-for="item in supervisionListOptions" :key="`${item.value}-${item.areaId}`" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>

    <el-form-item v-if="project" class="mb-0">
      <el-select
        size="small"
        popper-class="local-dark-select-popper"
        filterable
        @change="handleChangeProject"
        v-model="projectId"
        :disabled="supervision && !supervisionId"
        class="flex-1 w-48"
        placeholder="选择项目"
        clearable>
        <el-option v-for="item in projectListOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>

    <el-form-item v-if="section" class="mb-0">
      <el-select
        size="small"
        popper-class="local-dark-select-popper"
        filterable
        v-model="sectionId"
        :disabled="project && !projectId"
        class="flex-1 w-48"
        placeholder="选择标段"
        clearable>
        <el-option v-for="item in sectionListOptions" :key="`${item.value}-${item.projectId}`" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
  </el-form>
</template>
<style lang="scss">
// .customSelect{
//   background-color: #0d3c68;
//   border: 1px solid #175187;
//   color: #ffffff;
// }
// .customSelect:hover{
//   background-color: #0d3c68;
//   border: 1px solid #175187;
//   color: #ffffff;
// }
</style>

<!-- 下拉面板在 body 下 → 不能 scoped，用 popper-class 限定 -->
<style>
.local-dark-select-popper {
  background-color: #175187 !important;
  border: 1px solid #0d6cbf !important;
}

.local-dark-select-popper .el-select-dropdown__item {
  color: white !important;
  background-color: #175187 !important;
}

.local-dark-select-popper .el-select-dropdown__item:hover,
.local-dark-select-popper .el-select-dropdown__item.is-hover,
.local-dark-select-popper .el-select-dropdown__item.is-selected {
  background-color: #0d3c68 !important;
  color: white !important;
}

.local-dark-cascader-popper {
  background-color: #175187 !important;
  border: 1px solid #0d6cbf !important;
}
.local-dark-cascader-popper .el-cascader-node {
  color: white !important;
}
.local-dark-cascader-popper .el-cascader-node:hover,
.local-dark-cascader-popper .el-cascader-node.in-active-path,
.local-dark-cascader-popper .el-cascader-node.is-active {
  background-color: #0d3c68 !important;
  color: white !important;
  font-weight: normal;
}

/* 实现点击文案选中，点击箭头展开 */
.area-cascader-popper .el-cascader-panel .el-cascader-node .el-radio {
  width: 100%;
  height: 100%;
  z-index: 10;
  position: absolute;
  top: 0;
  left: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.area-cascader-popper .el-cascader-panel .el-cascader-node__postfix {
  z-index: 11;
  position: relative;
}
.area-cascader-popper .el-cascader-panel .el-cascader-node__label {
  padding-left: 5px; /* 弱化原来 radio 占据的位置 */
}
</style>
