<template>
  <div class="project-context-header" v-loading="loading">
    <div class="project-context-header__left">
      <div class="project-avatar">{{ projectInitial }}</div>
      <div class="project-main">
        <div class="project-title-row">
          <h2>{{ projectName }}</h2>
          <span v-for="tag in projectTags" :key="tag.label" class="project-tag" :class="tag.tone">{{ tag.icon }} {{ tag.label }}</span>
        </div>
        <div class="project-meta">
          <span><b>监管单位</b>{{ display(projectInfo.regulatoryUnit || userIdentity?.supervisionName) }}</span>
          <span><b>建设单位</b>{{ display(projectInfo.zhbName || userIdentity?.orgName) }}</span>
        </div>
      </div>
    </div>

    <!-- <div class="project-context-header__right">
      <div class="project-actions">
        <button class="outline-action" type="button" @click="handleSwitchProject">
          <span>🔍</span>
          切换项目
        </button>
        <WithPermission :menu-code="'systemCenter:projectBaseInfo:edit'">
          <button class="outline-action" type="button" @click="openEdit">
            <span>✏️</span>
            编辑资料
          </button>
        </WithPermission>
        <WithPermission link :menu-code="'systemCenter:projectBaseInfo:export'">
          <button class="outline-action" type="button" @click="customExport">
            <span>📤</span>
            导出
          </button>
        </WithPermission>
      </div>
    </div> -->

    <el-dialog v-model="switchProjectVisible" class="switch-project-dialog" title="切换项目" width="460px" append-to-body>
      <el-select v-model="pendingProjectId" class="switch-project-select" filterable placeholder="请选择项目">
        <el-option v-for="item in projectOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <template #footer>
        <button class="dialog-secondary-action" type="button" @click="switchProjectVisible = false">取消</button>
        <button class="dialog-primary-action" type="button" @click="confirmSwitchProject">确定</button>
      </template>
    </el-dialog>

    <EditBaseInfo @refreshList="fetchProjectInfo" ref="editBaseInfoRef" />
    <customExportDialog ref="customExportDialogRef" configCode="BASIC_PROJECT_INFO" />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
// import WithPermission from '@/components/base/WithPermission.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { useLoading } from '@/composables/useLoading';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import projectConfig from './projectConfig';
import EditBaseInfo from './EditBaseInfo.vue';

const { config } = projectConfig;
const { loading, wrapLoading } = useLoading();
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId: sectionProjectId, sectionId, projectList } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const projectInfo = ref({ config: { ...config }, records: [] });
const editBaseInfoRef = ref(null);
const customExportDialogRef = ref(null);
const switchProjectVisible = ref(false);
const pendingProjectId = ref('');

const currentProjectId = computed(() => sectionProjectId.value || userIdentity.value?.projectId || '');
const projectName = computed(() => projectInfo.value.name || userIdentity.value?.projectName || '当前项目');
const projectInitial = computed(() => projectName.value.slice(0, 1) || '项');
const projectOptions = computed(() =>
  (projectList.value || []).map((item) => ({
    label: item.name || item.projectName || item.code || '-',
    value: item.id,
  }))
);

const display = (value) => {
  if (value === undefined || value === null || value === '') return '-';
  return value;
};

const projectTags = computed(() => {
  const typeName = projectInfo.value.typeName || projectInfo.value.projectTypeName || '';
  const tags = [];
  if (!typeName || typeName.includes('公路')) tags.push({ label: '公路工程', icon: '🛣️', tone: 'blue' });
  if (!typeName || typeName.includes('水运')) tags.push({ label: '水运工程', icon: '⛵', tone: 'green' });
  return tags;
});

const fillGeneralInfos = (target, generalInfos = []) => {
  if (!Array.isArray(generalInfos)) return target;
  generalInfos.forEach(({ name, val }) => {
    if (name) target[name] = val;
  });
  return target;
};

const parseConfig = (value) => {
  if (!value) return { ...config };
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return { ...config };
  }
};

const fetchProjectInfo = (id = currentProjectId.value) => {
  wrapLoading(async () => {
    if (!id) return;
    const { data } = await getProjectDetail(id);
    const detail = data || {};
    projectInfo.value = fillGeneralInfos(
      {
        ...detail,
        config: parseConfig(detail.config),
        records: Array.isArray(detail.approvalRecords) ? detail.approvalRecords.filter((item) => item.isShow) : [],
      },
      detail.generalInfos
    );
  });
};

// const openEdit = () => {
//   editBaseInfoRef.value?.openDrawer(currentProjectId.value, sectionProjectId.value);
// };

// const customExport = () => {
//   customExportDialogRef.value?.showDialog([projectInfo.value]);
// };

// const handleSwitchProject = () => {
//   pendingProjectId.value = sectionProjectId.value || currentProjectId.value || '';
//   switchProjectVisible.value = true;
// };

const confirmSwitchProject = () => {
  sectionProjectId.value = pendingProjectId.value || undefined;
  sectionId.value = undefined;
  switchProjectVisible.value = false;
};

watch(
  currentProjectId,
  (id) => {
    fetchProjectInfo(id);
  },
  { immediate: true }
);
</script>

<style scoped lang="scss">
.project-context-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-height: 72px;
  padding: 16px 28px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.64);
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset;
  backdrop-filter: blur(20px) saturate(155%);
}

.project-context-header__left,
.project-context-header__right {
  display: flex;
  align-items: center;
  min-width: 0;
}

.project-context-header__left {
  flex: 1 1 auto;
  gap: 12px;
}

.project-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--primary), #4da8ff);
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.project-main {
  flex: 1;
  min-width: 0;
}

.project-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex-wrap: wrap;
}

.project-title-row h2 {
  overflow: hidden;
  margin: 0;
  color: var(--gray-900);
  font-size: 16px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.project-tag.blue {
  background: var(--primary-light);
  color: var(--primary);
}

.project-tag.green {
  background: var(--emerald-light);
  color: var(--emerald);
}

.project-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin-top: 4px;
  color: var(--gray-500);
  font-size: 12px;
  line-height: 1.4;
}

.project-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.project-meta b {
  color: var(--gray-400);
  font-weight: 400;
}

.project-actions {
  display: flex;
  gap: 8px;
  flex: 0 0 auto;
}

.outline-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 16px;
  border: 1px solid var(--gray-200);
  border-radius: 999px;
  background: var(--surface);
  color: var(--gray-700);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s;
}

.outline-action:hover {
  border-color: var(--primary);
  background: var(--primary-lighter);
  color: var(--primary);
}

.switch-project-select {
  width: 100%;
}

.dialog-secondary-action,
.dialog-primary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  min-width: 76px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.dialog-secondary-action {
  margin-right: 8px;
  color: var(--gray-700);
  background: #fff;
  border: 1px solid var(--gray-200);
}

.dialog-primary-action {
  color: #fff;
  background: var(--primary);
  border: 1px solid var(--primary);
}

@media (max-width: 1280px) {
  .project-context-header {
    flex-wrap: wrap;
  }

  .project-context-header__right {
    width: 100%;
    justify-content: flex-end;
    padding-left: 52px;
  }

  .project-actions {
    flex-wrap: wrap;
  }
}
</style>
