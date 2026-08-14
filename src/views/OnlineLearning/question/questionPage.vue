<template>
  <!-- 在线学习 -->
  <div class="online-question-page production-layout-tabs-page w-full h-full flex flex-col overflow-hidden">
    <div class="production-layout-tabs-header">
      <el-tabs class="customTabs production-layout-tabs-nav" v-model="activeName" type="card">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name" />
      </el-tabs>
    </div>
    <div class="production-layout-tabs-content">
      <template v-for="pane in tabPanes" :key="pane.name">
        <div v-if="activeName === pane.name" class="online-question-workspace">
          <div class="online-question-sidebar">
            <LeftSearch
              ref="leftSearchRef"
              class="h-[100%]"
              :active-tab="activeName"
              :bankConfig="bankConfig"
              :isAction="isAction"
              :isProjectAction="isProjectAction"
              :isSectionAction="isSectionAction"
              @update:treeData="handleTreeDataUpdate"
              @handleNodeClick="handleNodeClick" />
          </div>
          <div class="online-question-content flex-1 overflow-hidden">
            <PublicQuestion
              v-loading="loading"
              ref="PublicQuestionRef"
              :activeName="pane.name"
              :treeDataMove="treeDataMove"
              :parentFileIdClone="parentFileIdClone"
              :bankConfig="bankConfig"
              :isAction="isAction"
              :isProjectAction="isProjectAction"
              :isSectionAction="isSectionAction"
              @newSearchTree="handleNewSearchTree" />
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { getSectionDetail } from '@/data/SectionInfo/SectionInfo';
import { ref, computed, watch } from 'vue';
import LeftSearch from './components/leftSearch.vue';
import PublicQuestion from './components/publicQuestion.vue';
import { getBankTab } from './constants.js';
import { IdentityTypeEnum } from '@/enums/global';
import { getQuestionMaintainersService } from '@/data/onlineLearningApi/questionMangerApi.js';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const activeName = ref('COMMON');
const PublicQuestionRef = ref(null);
const projectMaintainers = ref([]); // 存储项目题库维护人员
const sectionMaintainers = ref([]); // 存储标段题库维护人员
const tabPanes = computed(() => {
  return bankConfig.value.map((item) => ({
    name: item.value,
    label: item.label,
    show: item.show,
    showAction: item.showAction,
  }));
});
const isOrgId = ref('');
const configByIdentity = ref([]);
const parentFileIdClone = ref('');
const bankConfig = ref([]);
function initBankConfig() {
  const userType = userIdentity.value.type;
  const isJS = userType === IdentityTypeEnum.CONSTRUCTION; // 参建三方--建设
  const isJL = userType === IdentityTypeEnum.SUPERVISOR_UNIT; // 参建三方--监理
  const isSG = userType === IdentityTypeEnum.CONSTRUCTION_COMPANY; // 参建三方--施工
  // 监管身份（原isJG）现在包含三种类型
  const isJG = [
    IdentityTypeEnum.INDUSTRY_SUPERVISION, // 行业监管
    IdentityTypeEnum.ENTERPRISE_SUPERVISION, // 企业监管
    IdentityTypeEnum.PROJECT_SUPERVISION, // 项目监管
  ].includes(userType);
  // 检查是否是参建三方身份（建设/施工/监理）
  const isCheck = isJS || isSG || isJL;
  bankConfig.value = getBankTab(isCheck, { isSG, isJL, isJS, isJG });
}
initBankConfig();

// 获取题库维护人员列表
const getIsAction = (val) => {
  wrapLoading(async () => {
    const params = {
      supervisionId: val === 'UNIT' ? userIdentity.value.supervisionId : undefined,
      ...(val === 'PROJECT' ? { orgId: isOrgId.value } : { orgId: userIdentity.value.orgId }),
    };

    try {
      const res = await getQuestionMaintainersService(params);
      const dataMap = {
        PERSONAL: 'byIdentity',
        UNIT: 'byUnits',
        PROJECT: 'byProject',
        SECTION: 'bySection',
      };
      const dataKey = dataMap[val];
      const resultData = res.data?.data?.[dataKey] ?? [];

      if (val === 'PROJECT') {
        projectMaintainers.value = resultData;
      } else if (val === 'SECTION') {
        sectionMaintainers.value = resultData;
      } else {
        configByIdentity.value = resultData;
      }
    } catch (error) {
      console.error('获取题库维护人员失败:', error);

      if (val === 'PROJECT') projectMaintainers.value = [];
      if (val === 'SECTION') sectionMaintainers.value = [];
    }
  });
};

// 根据项目详情接口查找建设单位orgId
const getProjectInfo = async (id) => {
  const targetId = id;
  if (!targetId) return;
  const { data } = await getProjectDetail(targetId);
  if (data && data?.zhbId) {
    await getInfo(data?.zhbId);
  }
};

const getInfo = async (id) => {
  const targetId = id;
  if (!targetId) return;
  const { data, code } = await getSectionDetail(targetId);
  if (code === 200) {
    isOrgId.value = data.id;
    getIsAction('PROJECT');
  }
};

const treeDataMove = ref([]);
const handleTreeDataUpdate = (treeData) => {
  treeDataMove.value = JSON.parse(JSON.stringify(treeData));
};

// 获取列表数据
const handleNodeClick = async (node, bankIds, paramsSearch) => {
  PublicQuestionRef.value?.[0]?.getListInfo(node, bankIds, paramsSearch);
};
const leftSearchRef = ref(null);
// 处理新的搜索树
const handleNewSearchTree = (paramsSearch) => {
  leftSearchRef.value?.[0]?.getQuestionDirectory(paramsSearch);
};
// 当前人是否可以操作项目/标段题库
const isAction = computed(() => configByIdentity.value?.length > 0);

const isProjectAction = computed(() => {
  const currentUserIsMaintainer = projectMaintainers.value.some((item) => item.id === userIdentity.value.id);
  return projectMaintainers.value?.length > 0 && currentUserIsMaintainer;
});

const isSectionAction = computed(() => {
  const currentUserIsMaintainer = sectionMaintainers.value.some((item) => item.id === userIdentity.value.id);
  return sectionMaintainers.value?.length > 0 && currentUserIsMaintainer;
});

watch(
  () => activeName.value,
  async (val) => {
    switch (val) {
      case 'COMMON':
        configByIdentity.value = [];
        break;
      case 'PROJECT':
        getProjectInfo(userIdentity.value.projectId);
        break;
      default:
        getIsAction(val);
        break;
    }
  }
);
</script>

<style lang="scss" scoped>
@use '@/assets/styles/production-layout-tabs.scss' as *;

@include production-layout-tabs;

.online-question-sidebar {
  width: 280px;
  height: 100%;
  flex: 0 0 280px;
  background: #fff;
  border-right: 1px solid #edf0f5;
}

.online-question-content {
  min-width: 0;
  background: #fff;
}

.online-question-workspace {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  gap: 16px;
  overflow: hidden;
  padding-top: 12px;
}
</style>
