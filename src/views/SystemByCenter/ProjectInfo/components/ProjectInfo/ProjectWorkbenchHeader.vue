<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { OfficeBuilding, Setting } from '@element-plus/icons-vue';

import LogoSvg from '@/assets/svg/blueshield.svg?component';
import HeaderSearch from '@/components/biz/PublicSearch/HeaderSearch.vue';
import MessageNotification from '@/components/biz/messageNotification.vue';
import PersonalCenter from '@/views/Home/components/PersonalCenter.vue';
import SectionSelectGroup from '@/components/biz/SectionSelectGroup/SectionSelectGroup.vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';

const props = defineProps({
  activeTab: {
    type: String,
    default: 'overview',
  },
  tabList: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['tab-change']);
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId, projectList, sectionList } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const projectDetail = ref({});

const currentProject = computed(() => (projectList.value || []).find((item) => item.id === projectId.value));
const projectName = computed(() => currentProject.value?.name || userIdentity.value?.projectName || '当前项目');

const regulatoryUnit = computed(
  () => projectDetail.value?.regulatoryUnit || currentProject.value?.regulatoryUnit || userIdentity.value?.supervisionName || '-'
);
const constructionUnit = computed(() => projectDetail.value?.zhbName || userIdentity.value?.orgName || '-');
const sectionCount = computed(() => (sectionList.value || []).filter((item) => item.projectId === projectId.value).length);

watch(
  projectId,
  async (id) => {
    if (!id) {
      projectDetail.value = {};
      return;
    }
    const { data } = await getProjectDetail(id);
    projectDetail.value = data || {};
  },
  { immediate: true }
);

function handleTabChange(tab) {
  emit('tab-change', tab);
}
</script>

<template>
  <header class="project-workbench-header">
    <div class="project-workbench-header__main">
      <div class="platform-brand" aria-label="蓝盾项目平台">
        <span class="platform-brand__logo"><LogoSvg /></span>
        <span class="platform-brand__text">
          <strong>项目平台</strong>
        </span>
      </div>

      <nav class="project-workbench-header__tabs" aria-label="项目工作台导航">
        <button
          v-for="pane in props.tabList"
          :key="pane.value"
          class="project-workbench-header__tab"
          :class="{ 'is-active': props.activeTab === pane.value }"
          type="button"
          @click="handleTabChange(pane.value)">
          {{ pane.label }}
          <span v-if="typeof pane.count === 'number'" class="project-workbench-header__tab-count">{{ pane.count }}</span>
        </button>
      </nav>

      <div class="project-workbench-header__actions">
        <span class="project-workbench-header__action" aria-label="全局搜索"><HeaderSearch /></span>
        <el-tooltip content="系统中心" placement="bottom">
          <RouterLink class="project-workbench-header__action" to="/systemCenter" aria-label="系统中心">
            <el-icon :size="18"><Setting /></el-icon>
          </RouterLink>
        </el-tooltip>
        <MessageNotification floating />
        <PersonalCenter />
      </div>
    </div>

    <div class="project-workbench-header__context">
      <div class="project-workbench-header__identity">
        <span class="project-workbench-header__identity-icon">
          <el-icon><OfficeBuilding /></el-icon>
        </span>
        <div class="project-workbench-header__identity-main">
          <!-- 第一行：项目名称 -->
          <strong>{{ projectName }}</strong>

          <!-- 第二行：标段数量、监管单位、建设单位 -->
          <div class="project-workbench-header__identity-sub">
            <span v-if="sectionCount" class="sub-item">标段数量：{{ sectionCount }}</span>
            <span class="sub-item">监管单位：{{ regulatoryUnit }}</span>
            <span class="sub-item">建设单位：{{ constructionUnit }}</span>
          </div>
        </div>
      </div>

      <div class="project-workbench-header__filters">
        <SectionSelectGroup />
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.project-workbench-header {
  position: relative;
  z-index: 5;
  flex: 0 0 auto;
  color: var(--gray-700);
  border-bottom: 1px solid rgba(203, 213, 225, 0.7);
  background: rgba(255, 255, 255, 0.76);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.92) inset;
  backdrop-filter: blur(20px) saturate(150%);
}

.project-workbench-header__main {
  display: flex;
  align-items: stretch;
  min-height: 60px;
  padding: 0 20px;
}

.platform-brand {
  display: inline-flex;
  align-items: center;
  min-width: 178px;
  padding-right: 22px;
  border-right: 1px solid rgba(226, 232, 240, 0.8);
}

.platform-brand__logo {
  display: inline-flex;
  width: 34px;
  height: 34px;
  filter: drop-shadow(0 4px 8px rgba(37, 99, 235, 0.2));
}

.platform-brand__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-left: 9px;
  line-height: 1;
}

.platform-brand__text strong {
  color: #26354b;
  font-size: 15px;
  font-weight: 700;
}

.platform-brand__text small {
  color: #8a98aa;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.project-workbench-header__tabs {
  display: flex;
  align-items: stretch;
  min-width: 0;
  overflow-x: auto;
}

.project-workbench-header__tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 60px;
  padding: 0 18px;
  color: var(--gray-500);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  border: 0;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.project-workbench-header__tab:hover {
  color: var(--primary);
  background: rgba(239, 246, 255, 0.68);
}

.project-workbench-header__tab.is-active {
  color: var(--primary);
  font-weight: 600;
  background: rgba(239, 246, 255, 0.9);
}

.project-workbench-header__tab.is-active::after {
  position: absolute;
  right: 16px;
  bottom: 0;
  left: 16px;
  height: 3px;
  content: '';
  background: var(--primary);
  border-radius: 3px 3px 0 0;
}

.project-workbench-header__tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  color: var(--primary);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  background: #dbeafe;
  border-radius: 999px;
}

.project-workbench-header__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 16px;
  margin-left: auto;
  border-left: 1px solid rgba(226, 232, 240, 0.8);
}

.project-workbench-header__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: var(--gray-600);
  border-radius: 8px;
  cursor: pointer;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
}

.project-workbench-header__action:hover {
  color: var(--primary);
  background: var(--primary-light);
}

.project-workbench-header__context {
  display: flex;
  align-items: center;
  min-height: 52px;
  padding: 8px 24px;
  border-top: 1px solid rgba(226, 232, 240, 0.78);
  background: rgba(248, 251, 255, 0.66);
  transition:
    min-height 0.2s ease,
    padding 0.2s ease;
}

.project-workbench-header__identity {
  display: flex;
  align-items: center;
  min-width: 250px;
  max-width: min(50vw, 720px);
  margin-right: 24px;
}

.project-workbench-header__identity-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  color: var(--primary);
  background: #eaf2ff;
  border-radius: 8px;
}

/* 核心优化点：调整为垂直方向 Column 排列 */
.project-workbench-header__identity-main {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  margin-left: 10px;
}

.project-workbench-header__identity-main strong {
  display: block;
  overflow: hidden;
  color: var(--gray-800);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 第二行信息容器 */
.project-workbench-header__identity-sub {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--gray-500);
  font-size: 11.5px;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  padding-top: 5px;

  .sub-item {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.project-workbench-header__filters {
  display: flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  margin-left: auto;
}

.project-workbench-header__filters :deep(.el-form) {
  flex-wrap: nowrap;
  min-width: 0;
}

.project-workbench-header__filters :deep(.el-form-item) {
  min-width: 0;
}

.project-workbench-header__filters :deep(.el-input__wrapper) {
  min-height: 32px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 0 0 1px #d7e0ed inset;
}

.project-workbench-header__filters :deep(.el-input__inner) {
  color: var(--gray-600);
  font-size: 12px;
}

.project-workbench-header__filters :deep(.el-input__suffix) {
  color: #94a3b8;
}

@media (max-width: 1100px) {
  .platform-brand {
    min-width: 146px;
  }

  .project-workbench-header__tab {
    padding: 0 12px;
  }

  .project-workbench-header__identity {
    min-width: 190px;
    margin-right: 12px;
  }

  .project-workbench-header__identity-sub .sub-item:nth-child(3) {
    display: none;
  }
}

@media (max-width: 820px) {
  .project-workbench-header__main {
    padding: 0 12px;
  }

  .platform-brand {
    min-width: auto;
    padding-right: 12px;
  }

  .platform-brand__text small,
  .project-workbench-header__actions > :not(:last-child),
  .project-workbench-header__identity-sub,
  .project-workbench-header__filters {
    display: none;
  }

  .project-workbench-header__context {
    padding-right: 12px;
    padding-left: 12px;
  }

  .project-workbench-header__identity {
    min-width: 0;
  }
}
</style>
