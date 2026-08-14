<template>
  <div class="project-workbench-view" v-loading="loading">
    <el-empty v-if="isEmpty" class="project-empty" :image-size="140" description="暂无数据" />
    <el-scrollbar v-else class="project-scroll">
      <div class="workbench-content">
        <template v-if="pane === 'overview'">
          <section class="stat-grid">
            <article v-for="item in statCards" :key="item.key" class="stat-card" :class="item.tone">
              <div class="stat-card-header">
                <p>{{ item.label }}</p>
                <span class="stat-icon"><img :src="item.icon" alt="" /></span>
              </div>
              <strong
                >{{ item.value }}<span>{{ item.unit }}</span></strong
              >
              <small :class="{ down: item.down }">{{ item.trend }}</small>
            </article>
          </section>

          <section class="overview-main-grid">
            <div class="panel overview-panel">
              <div class="panel-title">
                <span class="title-icon doc">📋</span>
                <span>项目基本情况</span>
                <el-button text class="link-btn" type="button" @click="switchPane('base')">查看详情 →</el-button>
              </div>
              <div class="info-grid two overview-info">
                <div v-for="item in overviewInfoItems" :key="item.label" class="info-item">
                  <span>{{ item.label }}</span>
                  <strong>{{ item.value }}</strong>
                </div>
              </div>
            </div>

            <ProjectCompletionCard :overall="completionOverallRate" :metrics="completionMetrics" @improve="goImproveCompletion" />
          </section>

          <section class="panel overview-section-panel">
            <div class="panel-title">
              <span class="title-icon pin">📌</span>
              <span>标段信息</span>
              <span class="section-count">{{ sectionList.length }} 个标段</span>
              <button class="link-btn" type="button" @click="switchPane('sections')">查看全部 →</button>
            </div>
            <div v-if="sectionSnapshots.length" class="section-grid overview-section-grid">
              <article
                v-for="item in sectionSnapshots"
                :key="`overview-${item.id || item.code || item.name}`"
                class="section-card"
                :class="item.tone">
                <div class="section-head">
                  <div class="section-title">
                    <div>
                      <strong>{{ item.code }}</strong>
                      <p>所属单位：{{ item.name }}</p>
                    </div>
                  </div>
                  <span class="code-badge">{{ item.typeLabel }}</span>
                </div>
                <!-- <div class="section-capabilities">
                  <span>人员管理</span>
                  <span>安全活动</span>
                  <span>安全技术</span>
                  <span>风险管控</span>
                  <span>应急管理</span>
                  <span>检查评价</span>
                </div> -->
                <div class="section-foot">
                  <div class="section-actions">
                    <button class="node-action primary" type="button" @click="openSectionEdit(item, sectionRole(item))">编辑</button>
                    <button class="node-action" type="button" @click="openSectionDetail(item, sectionRole(item))">详情</button>
                    <button class="node-action" type="button" @click="exportSection(item, sectionRole(item))">自定义导出</button>
                  </div>
                  <span><i></i>启用</span>
                </div>
              </article>
            </div>
            <el-empty v-else :image-size="100" description="暂无标段数据" />
          </section>
        </template>

        <template v-else-if="pane === 'base'">
          <ProjectBaseInfoDisplay :project-info="projectForm" @edit="openEdit" @export="customExport" />
        </template>

        <template v-else-if="pane === 'composition'">
          <section class="panel">
            <div class="panel-title">
              <span class="title-icon build">🏗️</span>
              <span>工程构成</span>
            </div>
            <div class="composition-grid">
              <article v-for="item in compositionGroups" :key="item.title" class="composition-card" :class="{ empty: item.items.length === 0 }">
                <div class="composition-head">
                  <span>{{ item.icon }}</span>
                  <strong>{{ item.title }}</strong>
                </div>
                <div v-if="item.items.length" class="composition-list">
                  <div v-for="metric in item.items" :key="metric.label">
                    <span>{{ metric.label }}</span>
                    <strong>{{ metric.value }}</strong>
                  </div>
                </div>
                <el-empty v-else :image-size="72" description="暂无数据" />
              </article>
            </div>
          </section>

          <section class="panel">
            <div class="panel-title">
              <span class="title-icon pin">📍</span>
              <span>标段清单</span>
            </div>
            <div class="section-grid">
              <article v-for="item in sectionSnapshots" :key="`full-${item.id || item.code || item.name}`" class="section-card" :class="item.tone">
                <div class="section-head">
                  <div class="section-title">
                    <span class="section-icon">{{ item.icon }}</span>
                    <div>
                      <strong>{{ item.name }}</strong>
                      <p>{{ item.typeLabel }}</p>
                    </div>
                  </div>
                  <span class="code-badge">{{ item.code }}</span>
                </div>
                <div class="section-metrics">
                  <div v-for="metric in item.metrics" :key="metric.label">
                    <span>{{ metric.label }}</span>
                    <strong>{{ metric.value }}</strong>
                  </div>
                </div>
              </article>
            </div>
          </section>
        </template>

        <template v-else-if="pane === 'sections'">
          <SectionRelationshipPanel
            :project-info="projectForm"
            :groups="sectionRelationGroups"
            :current-org-id="currentOrgId"
            :user-type="userType"
            @edit-section="openSectionEdit"
            @show-section-detail="openSectionDetail"
            @export-section="exportSection" />
        </template>

        <template v-else>
          <AttachmentUpload :project-id="currentProjectId" @update="handleAttachmentUpdate" />
        </template>
      </div>
    </el-scrollbar>
    <EditBaseInfo @refreshList="fetchProjectData" ref="editBaseInfoRef" />
    <SupervisionSection ref="supervisionSectionRef" @update="handleSectionUpdate" />
    <ConstructionSection ref="constructionSectionRef" @update="handleSectionUpdate" />
    <DetailPage ref="detailPageRef" />
    <customExportDialog ref="customExportDialogRef" :configCode="curExportCode" />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { dayjs } from 'element-plus';
import { storeToRefs } from 'pinia';
// import WithPermission from '@/components/base/WithPermission.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { querySelectionList } from '@/data/IdentityInterface';
import { queryGroupList } from '@/data/SectionInfo/SectionInfo';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { useLoading } from '@/composables/useLoading';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import constructionIcon from '@/assets/icons/ProjectInfor/construction.svg?url';
import supervisionIcon from '@/assets/icons/ProjectInfor/supervision-on-site.svg?url';
import operatorIcon from '@/assets/icons/ProjectInfor/on-site-operator.svg?url';
import equipmentIcon from '@/assets/icons/ProjectInfor/on-site-equipment.svg?url';
import projectConfig from './projectConfig';
import EditBaseInfo from './EditBaseInfo.vue';
import AttachmentUpload from './AttachmentUpload.vue';
import ProjectBaseInfoDisplay from './ProjectBaseInfoDisplay.vue';
import ProjectCompletionCard from './ProjectCompletionCard.vue';
import SectionRelationshipPanel from './SectionRelationshipPanel.vue';
import SupervisionSection from '../SectionInfoForm/SupervisionSection.vue';
import ConstructionSection from '../SectionInfoForm/ConstructionSection.vue';
import DetailPage from '../../DetailPage.vue';
import { compositionMappings } from './ProjectWorkbenchConstants';
import './ProjectWorkbenchView.scss';
import './ProjectWorkbenchCards.scss';

const props = defineProps({
  pane: {
    type: String,
    default: 'overview',
  },
});

const emit = defineEmits(['switch-pane']);
const { typeLabelMap, config } = projectConfig;
const { loading, wrapLoading } = useLoading();
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const userProjectId = computed(() => userIdentity.value?.projectId || '');
const currentOrgId = computed(() => userIdentity.value?.orgId || '');
const userType = computed(() => userIdentity.value?.type || '');
const projectForm = ref({ config: { ...config }, records: [] });
const sectionList = ref([]);
const sectionGroupList = ref([]);
const isEmpty = ref(true);
const editBaseInfoRef = ref(null);
const customExportDialogRef = ref(null);
const supervisionSectionRef = ref(null);
const constructionSectionRef = ref(null);
const detailPageRef = ref(null);
const curExportCode = ref('BASIC_PROJECT_INFO');

const currentProjectId = computed(() => sectionProjectId.value || userProjectId.value || '');
const EMPTY_COMPLETENESS_ITEM = { name: '', completedFields: 0, totalFields: 0, percentage: 0 };

const display = (value, suffix = '') => {
  if (value === undefined || value === null || value === '') return '-';
  return `${value}${suffix}`;
};

const clampRate = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

const formatLastMonthTrend = (value) => {
  const change = Number(value) || 0;
  if (change === 0) return '• 持平';
  return `• 较上月 ${change > 0 ? '+' : ''}${change}`;
};

const formatDate = (value) => {
  if (!value) return '-';
  return dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD') : value;
};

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
    // 配置字段异常时使用默认结构，避免页面因为历史脏数据整体不可用。
    return { ...config };
  }
};

const fetchProjectData = (id = currentProjectId.value) => {
  wrapLoading(async () => {
    if (!id) {
      isEmpty.value = true;
      return;
    }
    const [detailRes, selectionRes] = await Promise.all([getProjectDetail(id), querySelectionList({ projectId: id })]);
    const detail = detailRes?.data || {};
    projectForm.value = fillGeneralInfos(
      {
        ...detail,
        config: parseConfig(detail.config),
        records: Array.isArray(detail.approvalRecords) ? detail.approvalRecords.filter((item) => item.isShow) : [],
      },
      detail.generalInfos
    );
    sectionList.value = Array.isArray(selectionRes) ? selectionRes : [];
    await fetchSectionGroups(id);
    isEmpty.value = !detail?.id && !detail?.name;
  });
};

const fetchSectionGroups = async (id) => {
  try {
    const { data } = await queryGroupList({ projectId: id, type: userType.value });
    sectionGroupList.value = Array.isArray(data) ? data : [];
  } catch (error) {
    // 关系接口异常时保留普通标段列表，避免影响项目总览其他信息展示。
    sectionGroupList.value = [];
    console.error('标段关系加载失败:', error);
  }
};

const statCards = computed(() => {
  const staticInfo = projectForm.value.staticInfo || {};
  return [
    {
      key: 'sgContract',
      label: '施工合同段',
      value: staticInfo.sgContract || 0,
      unit: '个',
      icon: constructionIcon,
      tone: 'green',
      trend: formatLastMonthTrend(staticInfo.sgContractCompareLastMonth),
      down: Number(staticInfo.sgContractCompareLastMonth) < 0,
    },
    {
      key: 'jlContract',
      label: '监理合同段',
      value: staticInfo.jlContract || 0,
      unit: '个',
      icon: supervisionIcon,
      tone: 'blue',
      trend: formatLastMonthTrend(staticInfo.jlContractCompareLastMonth),
      down: Number(staticInfo.jlContractCompareLastMonth) < 0,
    },
    {
      key: 'inPersonNum',
      label: '在场作业人员',
      value: staticInfo.inPersonNum || 0,
      unit: '人',
      icon: operatorIcon,
      tone: 'purple',
      trend: formatLastMonthTrend(staticInfo.inPersonNumCompareLastMonth),
      down: Number(staticInfo.inPersonNumCompareLastMonth) < 0,
    },
    {
      key: 'inDeviceNum',
      label: '在场船机设备',
      value: staticInfo.inDeviceNum || 0,
      unit: '台/艘',
      trend: formatLastMonthTrend(staticInfo.inDeviceNumCompareLastMonth),
      icon: equipmentIcon,
      tone: 'orange',
      down: Number(staticInfo.inDeviceNumCompareLastMonth) < 0,
    },
  ];
});

// const baseInfoItems = computed(() => [
//   { label: '项目名称', value: display(projectForm.value.name) },
//   { label: '项目类型', value: display(projectForm.value.typeName) },
//   { label: '项目里程', value: display(projectForm.value.constructionMileage, projectForm.value.constructionMileage ? ' km' : '') },
//   { label: '工程概算', value: display(projectForm.value.projectEstimate, projectForm.value.projectEstimate ? ' 万元' : '') },
//   { label: '合同价', value: display(projectForm.value.contractPrice, projectForm.value.contractPrice ? ' 万元' : '') },
//   { label: '开工日期', value: formatDate(projectForm.value.startWorkTime) },
//   { label: '计划交工', value: formatDate(projectForm.value.handoverTime) },
//   { label: '批准工期', value: display(projectForm.value.approveSchedule, projectForm.value.approveSchedule ? ' 月' : '') },
// ]);

// const unitInfoItems = computed(() => [
//   { label: '监管单位', value: display(projectForm.value.regulatoryUnit) },
//   { label: '建设单位', value: display(projectForm.value.zhbName) },
//   { label: '设计单位', value: display(projectForm.value.designOrg) },
//   { label: '质量监督单位', value: display(projectForm.value.industrySuperUnit) },
// ]);

const overviewInfoItems = computed(() => [
  { label: '项目类型', value: display(projectForm.value.typeName) },
  // {
  //   label: '建设性质',
  //   value: display(projectForm.value.constructionNatureName || projectForm.value.constructionNature || projectForm.value.natureName || projectForm.value.nature),
  // },
  { label: '项目里程', value: display(projectForm.value.constructionMileage, projectForm.value.constructionMileage ? ' km' : '') },
  { label: '工程概算', value: display(projectForm.value.projectEstimate, projectForm.value.projectEstimate ? ' 万元' : '') },
  { label: '开工日期', value: formatDate(projectForm.value.startWorkTime) },
  { label: '计划交工', value: formatDate(projectForm.value.handoverTime) },
  { label: '设计单位', value: display(projectForm.value.designOrg) },
  { label: '质量单位', value: display(projectForm.value.industrySuperUnit) },
]);

const normalizeCompletionItem = (item, fallbackName) => ({
  ...EMPTY_COMPLETENESS_ITEM,
  ...item,
  name: item?.name || fallbackName,
  percentage: clampRate(item?.percentage),
});

const completeness = computed(() => {
  const source = projectForm.value.dataCompleteness || {};
  return {
    percentage: clampRate(source.percentage),
    basicInfo: normalizeCompletionItem(source.basicInfo, '项目基本情况'),
    generalInfo: normalizeCompletionItem(source.generalInfo, '工程概况'),
    approvalRecords: normalizeCompletionItem(source.approvalRecords, '建设程序审批文件'),
  };
});

const completionOverallRate = computed(() => completeness.value.percentage);

const completionMetrics = computed(() => {
  const data = completeness.value;
  return [
    {
      key: 'base',
      label: data.basicInfo.name,
      rate: data.basicInfo.percentage,
      tone: 'green',
      pane: 'base',
    },
    {
      key: 'composition',
      label: data.generalInfo.name,
      rate: data.generalInfo.percentage,
      tone: '',
      pane: 'base',
    },
    {
      key: 'approval',
      label: data.approvalRecords.name,
      rate: data.approvalRecords.percentage,
      tone: 'orange',
      pane: 'approval',
    },
  ];
});

const checkedMetrics = (group, mapping) => {
  const groupConfig = projectForm.value.config?.[group] || {};
  return mapping
    .filter((item) => groupConfig.checkedItems?.[item.key] || display(projectForm.value[item.field]) !== '-')
    .map((item) => ({ label: item.label, value: display(groupConfig[item.field] || projectForm.value[item.field], item.suffix || '') }));
};

const compositionGroups = computed(() =>
  compositionMappings.map((group) => ({
    title: group.title,
    icon: group.icon,
    items: checkedMetrics(group.group, group.items),
  }))
);

const fallbackSectionRelationGroups = computed(() => {
  const supervisionList = sectionList.value.filter((item) => item.type === 'SUPERVISOR_SECTION');
  const constructionList = sectionList.value.filter((item) => item.type === 'CONSTRUCTION_COMPANY_SECTION');
  const groupLength = Math.max(supervisionList.length, constructionList.length);
  // 组接口不可用时按列表顺序兜底，保证总览仍能呈现三方关系。
  return Array.from({ length: groupLength }, (_, index) => ({
    id: `fallback-${index}`,
    parentList: supervisionList[index] ? [supervisionList[index]] : [],
    childList: constructionList[index] ? [constructionList[index]] : [],
  }));
});

const sectionRelationGroups = computed(() => (sectionGroupList.value.length ? sectionGroupList.value : fallbackSectionRelationGroups.value));

const sectionSnapshots = computed(() => {
  return sectionList.value.slice(0, props.pane === 'overview' ? 4 : sectionList.value.length).map((item, index) => {
    const isWater = item.typeName?.includes('水运') || item.name?.includes('航') || item.code?.includes('SG003');
    return {
      ...item,
      tone: isWater ? 'water' : 'highway',
      icon: isWater ? '⛵' : '🌉',
      code: item.code || `SG00${index + 1}`,
      name: item.name || item.orgName || '-',
      typeLabel: item.typeName || typeLabelMap[item.type] || '标段工程',
      contractor: item.code || item.name || '-',
      metrics: [
        { label: '标段类型', value: typeLabelMap[item.type] || item.typeName || '-' },
        { label: '单位名称', value: item.name || '-' },
        { label: '负责人', value: item.projectManager || item.legalPerson || '-' },
        { label: '联系电话', value: item.phone || item.projectManagerPhone || '-' },
      ],
    };
  });
});

const sectionRole = (item) => (item.type === 'SUPERVISOR_SECTION' ? 'supervision' : 'construction');

const openEdit = () => {
  editBaseInfoRef.value?.openDrawer(currentProjectId.value, sectionProjectId.value);
};

const customExport = () => {
  curExportCode.value = 'BASIC_PROJECT_INFO';
  customExportDialogRef.value?.showDialog([projectForm.value]);
};

const mergeSectionContext = (row) => ({
  ...row,
  orgId: currentOrgId.value,
  projectId: currentProjectId.value,
});

const openSectionEdit = (row, type) => {
  const section = mergeSectionContext(row);
  if (type === 'supervision') {
    supervisionSectionRef.value?.openDrawer(section);
    return;
  }
  constructionSectionRef.value?.openDrawer(section);
};

const openSectionDetail = (row, type) => {
  detailPageRef.value?.openDrawer(mergeSectionContext(row), type);
};

const exportSection = (row, type) => {
  curExportCode.value = type === 'supervision' ? 'ORG_INFO_JL' : 'ORG_INFO_SG';
  customExportDialogRef.value?.showDialog([row]);
};

const handleSectionUpdate = () => {
  fetchProjectData(currentProjectId.value);
};

const handleAttachmentUpdate = () => {
  fetchProjectData(currentProjectId.value);
};

const switchPane = (pane) => {
  emit('switch-pane', pane);
};

const goImproveCompletion = () => {
  const target = completionMetrics.value.find((item) => item.rate < 100) || completionMetrics.value[0];
  switchPane(target?.pane || 'base');
};

watch(
  currentProjectId,
  (id) => {
    fetchProjectData(id);
  },
  { immediate: true }
);
</script>
