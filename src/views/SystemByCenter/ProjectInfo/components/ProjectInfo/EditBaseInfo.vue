<template>
  <div class="h-full">
    <ProjectInfoEditDialog
      v-model="dialogVisible"
      :title="`编辑基础资料${form.name ? ` — ${form.name}` : ''}`"
      width="1040px"
      @close="handleDialogClosed">
      <div v-loading="loading" class="edit-base-info-shell">
        <aside class="edit-step-nav" aria-label="项目资料填写步骤">
          <button
            v-for="(step, index) in steps"
            :key="step.key"
            type="button"
            class="edit-step-item"
            :class="{ active: activeStep === index, done: activeStep > index }"
            :aria-current="activeStep === index ? 'step' : undefined"
            @click="selectStep(index)">
            <span class="edit-step-number">{{ activeStep > index ? '✓' : index + 1 }}</span>
            <span class="edit-step-label">{{ step.label }}</span>
          </button>
        </aside>

        <main class="edit-step-main">
          <div class="edit-step-progress">共 4 步，当前第 {{ activeStep + 1 }} 步</div>
          <el-form ref="formRef" class="edit-base-form" :model="form" label-position="top" :rules="rules">
            <ProjectEditBasicStep v-show="activeStep === 0" v-model:form="form" :fetch-suggestions="querySearchAsync" />
            <ProjectEditApprovalStep
              v-show="activeStep === 1"
              v-model:form="form"
              v-model:checkboxes="approvalCheckboxes"
              :type-label-map="typeLabelMap"
              :default-records="defaultRecords" />
            <ProjectEditScaleStep v-show="activeStep === 2" v-model:form="form" />
            <ProjectEditOverviewStep v-show="activeStep === 3" v-model:form="form" />
          </el-form>
        </main>
      </div>

      <template #footer>
        <div class="edit-footer-hint">填写内容将在最后一步统一保存</div>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button v-if="activeStep > 0" @click="goPrevious">上一步</el-button>
        <el-button v-if="activeStep < steps.length - 1" type="primary" @click="goNext">下一步</el-button>
        <el-button v-else type="primary" :loading="loading" @click="saveForm">保存变更</el-button>
      </template>
    </ProjectInfoEditDialog>
  </div>
</template>

<script setup>
import { nextTick, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { supervisionQueryTreee } from '@/data/userManage/BackendUserManagementPage';
import { getProjectDetail, updateProject } from '@/data/projectInfo/projectBaseInfo';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import ProjectEditApprovalStep from './ProjectEditApprovalStep.vue';
import ProjectEditBasicStep from './ProjectEditBasicStep.vue';
import ProjectEditOverviewStep from './ProjectEditOverviewStep.vue';
import ProjectEditScaleStep from './ProjectEditScaleStep.vue';
import ProjectInfoEditDialog from './ProjectInfoEditDialog.vue';
import projectConfig from './projectConfig';

const emit = defineEmits(['refreshList']);
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { loading, wrapLoading } = useLoading();
const { config, generalInfoFields, typeLabelMap } = projectConfig;

const steps = [
  { key: 'basic', label: '基础信息', fields: ['name', 'designOrg', 'industrySuperUnit', 'zhbName'] },
  { key: 'approval', label: '审批文件', fields: [] },
  { key: 'scale', label: '工程规模', fields: [] },
  {
    key: 'overview',
    label: '工程概况',
    fields: [
      'projectEstimate',
      'constructionCost',
      'contractPrice',
      'securityCosts',
      'approveSchedule',
      'contractSchedule',
      'startWorkTime',
      'handoverTime',
    ],
  },
];
const defaultRecords = [
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'APPROVAL', projectId: '', isShow: true, sort: 1 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'FEASIBILITY', projectId: '', isShow: true, sort: 2 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'DESIGN', projectId: '', isShow: true, sort: 3 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'DRAWING', projectId: '', isShow: true, sort: 4 },
];
const approvalCheckboxDefaults = [
  { label: '项目立项', checked: true, type: 'APPROVAL', sort: 1 },
  { label: '工可批复', checked: true, type: 'FEASIBILITY', sort: 2 },
  { label: '初步设计审查', checked: true, type: 'DESIGN', sort: 3 },
  { label: '施工图设计批复', checked: true, type: 'DRAWING', sort: 4 },
];

function cloneConfig() {
  return JSON.parse(JSON.stringify(config));
}

function createEmptyForm() {
  return {
    industrySuperUnit: '',
    zhbName: '',
    designOrg: '',
    typeName: '',
    name: '',
    projectType: '',
    regulatoryUnit: '',
    infos: [],
    records: [],
    unitNum: {},
    projectEstimate: '',
    approveSchedule: '',
    constructionCost: '',
    contractPrice: '',
    securityCosts: '',
    contractSchedule: '',
    startWorkTime: '',
    handoverTime: '',
    config: cloneConfig(),
  };
}

const dialogVisible = ref(false);
const activeStep = ref(0);
const selectedId = ref('');
const currentProjectId = ref('');
const formRef = ref();
const form = ref(createEmptyForm());
const approvalCheckboxes = ref(structuredClone(approvalCheckboxDefaults));
const supervisionOptions = ref([]);

const validateHandoverTime = (_rule, value, callback) => {
  if (!value) callback(new Error('请选择交工时间'));
  else if (form.value.startWorkTime && Number(value) < Number(form.value.startWorkTime)) callback(new Error('交工时间不能早于开工时间'));
  else callback();
};
const amountRule = (message) => [
  { required: true, message, trigger: 'blur' },
  { pattern: /^\d+(\.\d{1,6})?$/, message: '请输入非负数字，最多保留 6 位小数', trigger: 'blur' },
];
const scheduleRule = (message) => [
  { required: true, message, trigger: 'blur' },
  { pattern: /^[1-9]\d*$/, message: '请输入正整数', trigger: 'blur' },
];
const rules = reactive({
  industrySuperUnit: [{ required: true, message: '质量安全监督单位不能为空', trigger: 'blur' }],
  zhbName: [{ required: true, message: '建设单位不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  designOrg: [{ required: true, message: '设计单位不能为空', trigger: 'blur' }],
  projectEstimate: amountRule('工程概算不能为空'),
  constructionCost: amountRule('建安费不能为空'),
  contractPrice: amountRule('合同价不能为空'),
  securityCosts: amountRule('安全生产费用不能为空'),
  approveSchedule: scheduleRule('批准工期不能为空'),
  contractSchedule: scheduleRule('合同工期不能为空'),
  startWorkTime: [{ required: true, message: '开工时间不能为空', trigger: 'change' }],
  handoverTime: [
    { required: true, message: '请选择交工时间', trigger: 'change' },
    { validator: validateHandoverTime, trigger: 'change' },
  ],
});

function buildGeneralInfos(source, projectId) {
  const fullForm = {
    ...source,
    ...(source.config?.bridge || {}),
    ...(source.config?.channel || {}),
    ...(source.config?.tunnel || {}),
    ...(source.config?.port || {}),
  };
  return Object.keys(generalInfoFields).map((name) => ({ id: '', projectId, name, val: fullForm[name] ?? '', delFlag: false }));
}

// 接口将工程明细展平在 generalInfos 中，回填时同时恢复顶层和对应工程分组。
function fillFormFromGeneralInfos(target, generalInfos) {
  if (!Array.isArray(generalInfos)) return;
  const groups = ['bridge', 'channel', 'tunnel', 'port'];
  generalInfos.forEach(({ name, val }) => {
    if (!name) return;
    const value = ['startWorkTime', 'handoverTime'].includes(name) && val !== '' ? Number(val) : val;
    if (Object.prototype.hasOwnProperty.call(target, name)) target[name] = value;
    groups.forEach((group) => {
      if (Object.prototype.hasOwnProperty.call(target.config[group], name)) target.config[group][name] = value;
    });
  });
}

function syncApprovalState(records = []) {
  const visibleRecords = records.filter((item) => item.isShow);
  form.value.records = visibleRecords;
  approvalCheckboxes.value = approvalCheckboxDefaults.map((checkbox) => ({
    ...checkbox,
    checked: visibleRecords.some((record) => record.type === checkbox.type),
  }));
}

async function validateStep(stepIndex) {
  const fields = steps[stepIndex].fields;
  if (!fields.length) return true;
  try {
    await formRef.value?.validateField(fields);
    return true;
  } catch {
    ElMessage.warning('请先完善当前步骤中的必填项');
    return false;
  }
}

async function selectStep(index) {
  if (index <= activeStep.value || (await validateStep(activeStep.value))) activeStep.value = index;
}

async function goNext() {
  if (await validateStep(activeStep.value)) activeStep.value += 1;
}

function goPrevious() {
  activeStep.value -= 1;
}

function syncHiddenApprovalRecords() {
  const activeTypes = new Set(form.value.records.map((record) => record.type));
  return defaultRecords.map((record) => {
    const current = form.value.records.find((item) => item.type === record.type);
    return { ...(current || record), projectId: currentProjectId.value, isShow: activeTypes.has(record.type) };
  });
}

async function saveForm() {
  try {
    await formRef.value?.validate();
  } catch {
    const invalidStep = steps.findIndex((step) =>
      step.fields.some((field) => formRef.value?.fields?.find((item) => item.prop === field)?.validateState === 'error')
    );
    if (invalidStep >= 0) activeStep.value = invalidStep;
    ElMessage.warning('请检查表单中的必填项');
    return;
  }

  await wrapLoading(async () => {
    const submitData = {
      ...form.value,
      orgId: userIdentity.value.orgId,
      projectId: currentProjectId.value,
      records: syncHiddenApprovalRecords(),
      infos: buildGeneralInfos(form.value, currentProjectId.value),
      config: JSON.stringify(form.value.config),
    };
    delete submitData.generalInfos;
    delete submitData.approvalRecords;
    const { msg, code } = await updateProject(submitData);
    if (code !== 200) {
      ElMessage.error(msg || '保存失败，请稍后重试');
      return;
    }
    ElMessage.success(msg || '保存成功');
    dialogVisible.value = false;
  });
}

async function loadProjectInfo(id) {
  await wrapLoading(async () => {
    if (!id) return;
    const { data } = await getProjectDetail(id);
    if (!data) return;
    const nextForm = { ...createEmptyForm(), ...data };
    try {
      nextForm.config = typeof data.config === 'string' ? JSON.parse(data.config) : data.config || cloneConfig();
    } catch {
      nextForm.config = cloneConfig();
    }
    form.value = nextForm;
    fillFormFromGeneralInfos(form.value, data.generalInfos);
    syncApprovalState(data.approvalRecords || []);
    await nextTick();
    formRef.value?.clearValidate();
  });
}

function querySearchAsync(queryString, callback) {
  const keyword = queryString.trim().toLowerCase();
  callback(supervisionOptions.value.filter((item) => item.label.toLowerCase().includes(keyword)));
}

async function loadSupervisionOptions() {
  try {
    const response = await supervisionQueryTreee({ type: 'PROJECT_SUPERVISION' });
    supervisionOptions.value = (response.data?.childList || []).map((item) => ({ value: item.name, label: item.name }));
  } catch {
    supervisionOptions.value = [];
  }
}

function handleDialogClosed() {
  dialogVisible.value = false;
  emit('refreshList', selectedId.value);
}

function openDrawer(currentId, projectId) {
  selectedId.value = currentId;
  currentProjectId.value = projectId;
  activeStep.value = 0;
  form.value = createEmptyForm();
  approvalCheckboxes.value = structuredClone(approvalCheckboxDefaults);
  dialogVisible.value = true;
  loadProjectInfo(currentId);
  loadSupervisionOptions();
}

defineExpose({ openDrawer });
</script>

<style scoped>
.edit-base-info-shell {
  display: grid;
  grid-template-columns: 152px minmax(0, 1fr);
  min-height: 470px;
}

.edit-step-nav {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 22px 4px 0;
  border-right: 1px solid #edf1f7;
  margin-bottom: 0 !important;
}

.edit-step-item {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  min-height: 58px;
  padding: 10px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9ca3af;
  text-align: left;
  cursor: pointer;
}

.edit-step-item.active {
  background: #eaf3ff;
  color: #2f80ff;
  font-weight: 700;
}

.edit-step-item.done {
  color: #5b8fdc;
}

.edit-step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #eef1f5;
  color: #8b95a5;
  font-size: 13px;
}

.active .edit-step-number {
  background: #2f80ff;
  color: #fff;
}

.done .edit-step-number {
  background: #e4f1ff;
  color: #2f80ff;
}

.edit-step-label {
  line-height: 1.35;
}

.edit-step-main {
  min-width: 0;
  padding-left: 28px;
}

.edit-step-progress {
  margin-bottom: 12px;
  color: #a0a8b5;
  font-size: 12px;
  text-align: right;
}

.edit-base-form :deep(.el-form-item__label) {
  padding-bottom: 7px;
  color: #606b7a;
  font-size: 13px;
  font-weight: 500;
}

.edit-base-form :deep(.el-input__wrapper),
.edit-base-form :deep(.el-select__wrapper) {
  min-height: 40px;
  border-radius: 7px;
  box-shadow: inset 0 0 0 1px #dce3ec;
}

.edit-base-form :deep(.el-input__wrapper.is-focus),
.edit-base-form :deep(.el-select__wrapper.is-focus) {
  box-shadow: inset 0 0 0 1px #2f80ff;
}

.edit-footer-hint {
  margin-right: auto;
  color: #9ca3af;
  font-size: 12px;
}

@media (max-width: 760px) {
  .edit-base-info-shell {
    display: block;
  }

  .edit-step-nav {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    margin-bottom: 18px;
    padding: 0 0 14px;
    border-right: 0;
    border-bottom: 1px solid #edf1f7;
  }

  .edit-step-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 8px 3px;
    text-align: center;
  }

  .edit-step-label {
    font-size: 12px;
  }

  .edit-step-main {
    padding-left: 0;
  }

  .edit-footer-hint {
    display: none;
  }
}
</style>
