<script setup lang="ts">
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, ref, watch, reactive } from 'vue';
import { SysOrgVO, useGetSectionFilterConfig } from '@/data/permissionData';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const notFoundOrgList: SysOrgVO[] = reactive([
  {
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
  },
]);

const emit = defineEmits<{
  ready: [];
}>();

const isReady = ref(false);

const sectionStore = useSectionStore();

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

const { getSectionFilterConfigResult, getSectionFilterConfig } = useGetSectionFilterConfig({
  onSuccess() {
    isReady.value = true;
    areaList.value = getSectionFilterConfigResult.value?.data?.areaList; // 地区list
    supervisionList.value = getSectionFilterConfigResult.value?.data?.sysSupervisionBOList; // 监管单位list
    projectList.value = getSectionFilterConfigResult.value?.data?.sysProjectVOList; // 项目list
    sectionList.value = getSectionFilterConfigResult.value?.data?.sysOrgVOList; // 标段lis
    // orgList.value = ['NOT_FOUND'];
    // 判断当前身份是不是超级管理员 userIdentity.value.type === ADMIN
    if (userIdentity.value?.type === 'ADMIN') {
      orgList.value = [];
    } else {
      // 非管理员
      orgIdListFunc();
    }
    emit('ready');
  },
});

const areaListOptions = computed(() =>
  areaList.value?.map((item) => ({ label: item.sysAdministrativeRegion, value: item.sysAdministrativeRegionId }))
);

const supervisionListOptions = computed(() => {
  if (regionId.value && regionId.value !== '1') {
    return supervisionList.value
      ?.filter((item) => item.areaId === regionId.value)
      .map((item) => ({ label: item.name, value: item.id, areaId: item.areaId }));
  } else {
    return supervisionList.value?.map((item) => ({ label: item.name, value: item.id, areaId: item.areaId }));
  }
});

const projectListOptions = computed(() => {
  if (supervisionId.value) {
    return projectList.value
      ?.filter((item) => item.supervisionId === supervisionId.value)
      .map((item) => ({ label: item.name, value: item.id, supervisionId: item.supervisionId }));
  } else {
    if (!supervision.value) {
      return projectList.value?.map((item) => ({ label: item.name, value: item.id, supervisionId: item.supervisionId }));
    } else {
      return [];
    }
    // return projectList.value?.map((item) => ({ label: item.name, value: item.id, supervisionId: item.supervisionId }));
  }
});

const sectionListOptions = computed(() => {
  if (projectId.value) {
    return sectionList.value
      ?.filter((item) => item.projectId === projectId.value)
      .map((item) => ({ label: item.name, value: item.id, projectId: item.projectId }));
  } else {
    return sectionList.value?.map((item) => ({ label: item.name, value: item.id, projectId: item.projectId }));
  }
});

watch(sectionId, (value) => {
  if (value) {
    projectId.value = sectionList.value?.find((item) => item.id === value)?.projectId;
    if (!projectList.value) {
      // 赋值为NOT_FOUND
      orgList.value = notFoundOrgList;
    } else {
      orgList.value = sectionList.value?.filter((obj) => value == obj.id) || [];
    }
  } else {
    if (!projectList.value) {
      // 赋值为NOT_FOUND
      orgList.value = notFoundOrgList;
    } else {
      // 根据项目信息在过过滤出来标段
      orgList.value = sectionList.value?.filter((obj) => projectId.value == obj.projectId) || [];
    }
  }
});

watch(projectId, (value) => {
  if (value) {
    // supervisionId.value = projectList.value?.find((item) => item.id === value)?.supervisionId;

    if (!sectionId.value) {
      if (!projectList.value) {
        // 赋值为NOT_FOUND
        orgList.value = notFoundOrgList;
      } else {
        // 根据项目信息在过过滤出来标段
        orgList.value = sectionList.value?.filter((obj) => value == obj.projectId) || [];
      }
    }
  } else {
    let projectListOptionsList = projectListOptions.value?.map((item) => item.value);
    if (!projectList.value) {
      // 赋值为NOT_FOUND
      orgList.value = notFoundOrgList;
    } else {
      // 根据项目信息在过过滤出来标段
      orgList.value = sectionList.value?.filter((obj) => projectListOptionsList?.includes(obj.projectId)) || [];
    }
  }
});

//执法机构v-model绑定的 ✅
// watch(supervisionId, (value) => {
//   // orgIdListFunc();
//   if (value) {
//     // debugger;
//     // regionId.value = supervisionList.value?.find((item) => item.id === value)?.areaId;
//     if (!sectionId.value) {
//       let supervisionListOptionsList = [value];
//       // filteredObjects 是过滤出来的项目信息
//       const filteredObjects = projectList.value?.filter((obj) => supervisionListOptionsList?.includes(obj.supervisionId));
//       // 根据项目信息在过过滤出来标段
//       orgList.value = sectionList.value?.filter((obj) => filteredObjects?.map((item) => item.id).includes(obj.projectId)) || [];
//     }
//   } else {
//     orgIdListFunc();
//   }
// });
// 地区v-model绑定的 ✅
watch(regionId, () => {
  if (regionId.value) {
    if (!sectionId.value) {
      orgIdListFunc();
    }
  } else {
    if (!projectList.value) {
      // 赋值为NOT_FOUND
      orgList.value = notFoundOrgList;
    } else {
      orgList.value = [];
    }
  }
});

// 所有的orgIdList
// const orgList = ref<string[]>([]);
// 监听机构数据的变化 的id 对应的是项目的supervisionId   项目的id对应的是标段的projectId  最后要的是标段的id

const orgIdListFunc = () => {
  let supervisionListOptionsList = supervisionListOptions.value?.map((item) => item.value);
  // filteredObjects 是过滤出来的项目信息
  const filteredObjects = projectList.value?.filter((obj) => supervisionListOptionsList?.includes(obj.supervisionId));
  // 根据项目信息在过过滤出来标段
  const orgListData = sectionList.value?.filter((obj) => filteredObjects?.map((item) => item.id).includes(obj.projectId)) || [];
  if (!projectList.value) {
    // 赋值为NOT_FOUND 因为后端需要做判断，与后端约定，监管单位可能没有项目才做此处理的
    orgList.value = notFoundOrgList;
  } else {
    orgList.value = orgListData?.length ? orgListData : [];
  }

  /**
   * 参建三方 建设 监理 项目。直接回显示   项目 标段字段
   * 监管单位只回显示。 执法监督机构
   */
  // 参建三方
  if (userIdentity.value?.identityType == 'PROJECT_MANAGER') {
    sectionId.value = userIdentity.value?.orgId; //赋值绑定的数据标段的orgId
    projectId.value = userIdentity.value?.projectId; //赋值绑定的数据 项目的id
  } else if (
    // 行业监管
    userIdentity.value?.type == 'INDUSTRY_SUPERVISION' ||
    userIdentity.value?.type == 'PROJECT_SUPERVISION' ||
    userIdentity.value?.type == 'ENTERPRISE_SUPERVISION'
  ) {
    supervisionId.value = userIdentity.value?.supervisionId; //赋值绑定的数据 执法机构
  }
};
onMounted(() => {
  getSectionFilterConfig();
});

onUnmounted(() => {
  sectionStore.resetSection();
});

// 省/市变化时，重置下面的选择器
function handleChangeRegion() {
  supervisionId.value = undefined;
  projectId.value = undefined;
  sectionId.value = undefined;
}

function handleChangeSupervision() {
  projectId.value = undefined;
  sectionId.value = undefined;
}

function handleChangeProject() {
  sectionId.value = undefined;
}
</script>

<template>
  <el-form class="flex flex-row gap-2 items-center" v-if="anyFilterEnabled">
    <el-form-item class="mb-0">
      <el-select filterable v-model="regionId" v-if="urbanArea" class="flex-1 w-36" placeholder="省/市/区" clearable @change="handleChangeRegion">
        <el-option v-for="item in areaListOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item class="mb-0">
      <el-select
        filterable
        v-model="supervisionId"
        v-if="supervision"
        :disabled="urbanArea && !regionId"
        class="flex-1 w-36"
        placeholder="执法监督机构"
        clearable
        @change="handleChangeSupervision">
        <el-option v-for="item in supervisionListOptions" :key="item.value + item.areaId" :label="item.label" :value="item.value" />
        <!-- <el-option v-for="item in supervisionListOptions" :key="item.value" :label="item.label" :value="item.value" /> -->
      </el-select>
    </el-form-item>
    <el-form-item class="mb-0">
      <el-select
        filterable
        v-model="projectId"
        v-if="project"
        :disabled="supervision && !supervisionId"
        class="flex-1 w-36"
        placeholder="选择项目"
        clearable
        @change="handleChangeProject">
        <!-- <el-option v-for="item in projectListOptions" :key="item.value + item.supervisionId" :label="item.label" :value="item.value" /> -->
        <el-option v-for="item in projectListOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </el-form-item>
    <el-form-item class="mb-0">
      <el-select filterable v-model="sectionId" v-if="section" :disabled="project && !projectId" class="flex-1 w-36" placeholder="选择标段" clearable>
        <el-option v-for="item in sectionListOptions" :key="item.value + item.projectId" :label="item.label" :value="item.value" />
        <!-- <el-option v-for="item in sectionListOptions" :key="item.value" :label="item.label" :value="item.value" /> -->
      </el-select>
    </el-form-item>
  </el-form>
</template>
