<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false" @close="dialogClosed">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>

    <el-scrollbar v-loading="loadingBox">
      <div class="mx-40">
        <el-form ref="objectiveFormRef" :model="formInfo" :rules="dynamicRules" label-position="top">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="年度" prop="year">
                <el-select clearable v-model="formInfo.year" placeholder="请选择">
                  <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="名称" prop="name">
                <el-input clearable v-model="formInfo.name" placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
              </el-form-item>
            </el-col>
          </el-row>

          <!-- 公共：项目简介（建设叫项目简介，施工叫工程概况） -->
          <el-form-item :label="isConstruction ? '工程概况' : '项目简介'" prop="projectIntro">
            <el-input
              maxlength="10000"
              show-word-limit
              v-model="formInfo.projectIntro"
              type="textarea"
              disabled
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 公共：项目安全管理目标 -->
          <el-form-item label="项目安全管理目标" prop="projectSafeTarget">
            <el-input
              maxlength="10000"
              show-word-limit
              v-model="formInfo.projectSafeTarget"
              type="textarea"
              disabled
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 公共：主要施工内容 -->
          <el-form-item label="主要施工内容" prop="mainContent">
            <el-input
              maxlength="10000"
              show-word-limit
              v-model="formInfo.mainContent"
              type="textarea"
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 仅施工显示：安全控制指标 -->
          <el-form-item v-if="isConstruction" label="安全控制指标" prop="safeControlQuota">
            <el-input
              v-model="formInfo.safeControlQuota"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 公共：重难点分析 -->
          <el-form-item label="重难点分析" prop="problemAnalyse">
            <el-input
              v-model="formInfo.problemAnalyse"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 公共：保障措施 -->
          <el-form-item label="保障措施" prop="safeMeasure">
            <el-input
              v-model="formInfo.safeMeasure"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>

          <!-- 公共：安全教育培训计划 -->
          <el-form-item class="w-full">
            <template #label>
              <div class="w-full flex justify-between">
                <div>安全教育培训计划</div>
                <el-button link type="primary" @click="addPlan('eduPlan')">新增计划</el-button>
              </div>
            </template>
            <el-table v-loading="educationLoading" :data="educationTable" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" />
              <el-table-column align="center" prop="trainTitle" min-width="200" label="培训计划名称" show-overflow-tooltip />
              <el-table-column align="center" prop="planMonth" min-width="150" label="计划月份" show-overflow-tooltip>
                <template #default="scope"> {{ scope.row.planMonth }} </template>
              </el-table-column>
              <el-table-column align="center" prop="trainMethod" label="培训方式" min-width="200" show-overflow-tooltip />
              <el-table-column align="center" prop="trainObject" label="培训对象" min-width="200" show-overflow-tooltip />
              <el-table-column align="center" prop="id" label="操作">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleDetails('eduPlan', row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>

          <!-- 仅施工显示：专项施工方案编制计划 -->
          <el-form-item v-if="isConstruction" class="w-full">
            <template #label>
              <div class="w-full flex justify-between">
                <div>危大工程清单</div>
                <el-button link type="primary" @click="addPlan('constructionPlan')">新增计划</el-button>
              </div>
            </template>
            <el-table v-loading="specialProjectLoading" :data="specialProjectTable" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" fixed />
              <el-table-column align="center" label="方案名称" prop="name" min-width="200" show-overflow-tooltip />
              <el-table-column label="是否第三方复核" align="center" prop="threePartyComposite" min-width="120">
                <template #default="scope">
                  <span>{{ scope.row.threePartyComposite === '1' ? '是' : scope.row.threePartyComposite === '0' ? '否' : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" label="类别" prop="typeName" min-width="200" show-overflow-tooltip />
              <el-table-column align="center" label="计划报监日期" prop="month" min-width="120" show-overflow-tooltip>
                <template #default="scope"> {{ scope.row.playDate || '-' }} </template>
              </el-table-column>
              <el-table-column align="center" label="是否组织专家论证123" prop="discuss" min-width="120" show-overflow-tooltip>
                <template #default="{ row }">
                  <DictTag round :options="objectToTagsEnum(DiscussStatus)" :value="String(row.discuss ?? '')" />
                </template>
              </el-table-column>
              <el-table-column align="center" label="备注" prop="remark" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <span>{{ row.remark || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" align="center" width="120" class-name="small-padding fixed-width">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleDetails('constructionPlan', row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>

          <!-- 公共：应急演练计划 -->
          <el-form-item class="w-full">
            <template #label>
              <div class="w-full flex justify-between">
                <div>应急演练计划</div>
                <el-button link type="primary" @click="addPlan('emergencyDrillPlan')">新增计划</el-button>
              </div>
            </template>
            <el-table :data="emergencyResponseTable" v-loading="emergencyLoading" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" />
              <el-table-column label="年度" align="center" prop="year" />
              <el-table-column label="演练名称" show-overflow-tooltip align="center" prop="name" />
              <el-table-column label="演练方式" align="center" prop="method">
                <template #default="scope">
                  <span>{{ scope.row.method == 0 ? '实战' : '桌面' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="演练日期" align="center" prop="time" />
              <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip>
                <template #default="scope">
                  <span>{{ scope.row.remark ? scope.row.remark : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
                <template #default="{ row }">
                  <div class="flex justify-center items-center">
                    <el-button link type="primary" @click="handleDetails('emergencyDrillPlan', row)">详情</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
        </el-form>
      </div>
    </el-scrollbar>

    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="handleClose" :disabled="loading">取 消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">保 存</el-button>
      </div>
    </template>
  </DrawerDialog>

  <ComponentDetails ref="componentDetails" />
</template>

<script setup>
import ComponentDetails from './component/ComponentDetails.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import dayjs from 'dayjs';
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { objectToTagsEnum } from '@/utils/utils';
import { useRouter } from 'vue-router';
const router = useRouter();

import { targetDetail, targetAdd, targetEdit, bscEducationTrainPage, obtainGetConstructionDetail } from '@/data/ManagementSystem/targetManagement';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';

const { loading, wrapLoading } = useLoading();
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { orgId: userOrgId, projectId: userProjectId } = userIdentity.value;

const isConstruction = computed(() => userIdentity.value.type === 'CONSTRUCTION_COMPANY'); // 施工身份
const isConstructionCompany = computed(() => userIdentity.value.type === 'CONSTRUCTION'); // 建设身份

const drawerVisible = ref(false);
const dialogVisible = ref(false);
const emit = defineEmits(['obtainList']);
const componentDetails = ref(null);
const model = ref('add'); // add/edit
const textType = ref('');
const loadingBox = ref(false);

const formInfo = ref({});
const formDrill = ref({});
const dataTypes = ref([]);
const orgId = ref(userOrgId);
const projectId = ref(userProjectId);
const objectiveFormRef = ref();
// const id = ref('');

const educationLoading = ref(false);
const specialProjectLoading = ref(false);
const emergencyLoading = ref(false);
const educationTable = ref([]);
const specialProjectTable = ref([]);
const emergencyResponseTable = ref([]);

// 专家论证状态字典
const DiscussStatus = {
  0: { type: 'danger', label: '否' },
  1: { type: 'primary', label: '是' },
};

const dynamicRules = computed(() => {
  const baseRules = {
    name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
    year: [{ required: true, message: '请选择年度', trigger: 'blur' }],
    problemAnalyse: [{ required: true, message: '请输入重难点分析', trigger: 'blur' }],
    safeMeasure: [{ required: true, message: '请输入保障措施', trigger: 'blur' }],
  };
  // 仅施工身份校验安全控制指标
  if (isConstruction.value) {
    baseRules.safeControlQuota = [{ required: true, message: '请输入安全控制指标', trigger: 'blur' }];
  }
  return baseRules;
});

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    options.push({ label: String(year), value: year });
  }
  dataTypes.value = options;
};

const setDefaultYear = () => {
  const currentYear = dayjs().year();
  formInfo.value = {
    ...formInfo.value,
    year: currentYear,
    name: `${currentYear}年度目标`,
    safeControlQuota: '',
    problemAnalyse: '',
    safeMeasure: '',
    mainContent: '',
  };
};

const objectiveDrawerVisible = async (type, params) => {
  drawerVisible.value = true;
  model.value = type;
  textType.value = type;
  generateYearOptions();
  loadingBox.value = true;

  educationLoading.value = true;
  specialProjectLoading.value = isConstruction.value; // 仅施工加载专项方案
  emergencyLoading.value = true;

  try {
    const res = await targetDetail({ id: params?.id });
    const data = res.data || {};
    formInfo.value = {
      id: data.id,
      orgId: data.orgId || userOrgId,
      projectId: data.projectId || userProjectId,
      year: data.year,
      name: data.name,
      projectIntro: data.projectIntro,
      projectSafeTarget: data.projectSafeTarget,
      mainContent: data.mainContent,
      safeControlQuota: data.safeControlQuota,
      problemAnalyse: data.problemAnalyse,
      safeMeasure: data.safeMeasure,
    };

    if (type === 'add') {
      setDefaultYear();
    }

    orgId.value = data.orgId || userOrgId;
    projectId.value = data.projectId || userProjectId;

    await Promise.all([
      // 安全教育培训计划
      bscEducationTrainPage({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
        educationTable.value = res.rows || [];
        educationLoading.value = false;
      }),
      // 应急演练计划
      wrapLoading(async () => {
        const res = await getBscEmergencyPlan({ orgId: orgId.value, projectId: projectId.value });
        emergencyResponseTable.value = res.rows || [];
        emergencyLoading.value = false;
      }),
    ]);

    //  加载建设身份专属数据（项目简介）
    if (isConstructionCompany.value) {
      const res = await obtainGetConstructionDetail(orgId.value);
      formInfo.value.projectIntro = res.data.intro;
      formInfo.value.projectSafeTarget = res.data.safetyManage;
    }

    // 加载施工身份专属数据（专项施工方案）
    if (isConstruction.value) {
      const res = await getBscPreparationPlanList({ orgId: orgId.value, projectId: projectId.value });
      specialProjectTable.value = res.rows || [];
      specialProjectLoading.value = false;
    }
  } catch (error) {
    console.error('数据加载失败:', error);
  } finally {
    loadingBox.value = false;
  }
};

const submitForm = () => {
  objectiveFormRef.value?.validate(async (valid) => {
    if (!valid) return;

    const params = {
      ...formInfo.value,
      orgId: orgId.value,
      projectId: projectId.value,
      status: 'TO_BE_SUBMITTED',
    };

    try {
      if (model.value === 'add') {
        await targetAdd(params);
      } else {
        await targetEdit(params);
      }
      ElMessage.success('操作成功！');
      handleClose();
    } catch (error) {
      ElMessage.error('操作失败：' + error.message);
    }
  });
};

const addPlan = (typeParameter) => {
  switch (typeParameter) {
    // 安全教育培训计划
    case 'eduPlan': {
      const routeData = router.resolve({
        name: 'SAFETY_EDUCATION_PAGE',
      });
      window.open(routeData.href, '_blank');
      break;
    } //
    // 专项施工方案编制计划
    case 'constructionPlan': {
      const routeData = router.resolve({
        name: 'PREPARATIONPLAN',
        query: {
          type: 'second', //专项施工方案编制计划',
        },
      });
      window.open(routeData.href, '_blank');
      break;
    }

    // 应急演练计划
    case 'emergencyDrillPlan':
      {
        const routeData = router.resolve({
          name: 'EMERGENCYDRILL',
        });
        window.open(routeData.href, '_blank');
      }
      break;
    default:
      break;
  }
};

const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  emit('obtainList');
};

const dialogClosed = () => {
  dialogVisible.value = false;
  formDrill.value = {};
};

const handleDetails = (typeParameter, row) => {
  if (!componentDetails.value) return;
  componentDetails.value.dialogOpen(typeParameter, row);
};

defineExpose({
  objectiveDrawerVisible,
});
</script>

<style lang="scss" scoped>
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}
:deep(.w-full) {
  .el-form-item__label {
    width: 100%;
  }
}
</style>
