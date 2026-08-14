<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <!-- 施工 -->
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <!--详情 -->
    <div v-loading="loadingBox">
      <div class="mx-40">
        <el-form ref="objectiveFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="年度" prop="year">
                <el-select clearable v-model="formInfo.year" placeholder="请选择" @change="onDataTypeChange">
                  <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="名称" prop="name">
                <el-input clearable v-model="formInfo.name" placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="工程概况" prop="projectIntro">
            <el-input
              maxlength="10000"
              show-word-limit
              v-model="formInfo.projectIntro"
              type="textarea"
              disabled
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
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
          <el-form-item label="主要施工内容" prop="mainContent">
            <el-input
              maxlength="10000"
              show-word-limit
              v-model="formInfo.mainContent"
              type="textarea"
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- 仅限施工显示 -->
          <el-form-item label="安全控制指标" prop="safeControlQuota">
            <el-input
              v-model="formInfo.safeControlQuota"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="重难点分析" prop="problemAnalyse">
            <el-input
              v-model="formInfo.problemAnalyse"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="保障措施" prop="safeMeasure">
            <el-input
              v-model="formInfo.safeMeasure"
              type="textarea"
              maxlength="10000"
              show-word-limit
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- 安全教育培训计划 -->
          <el-form-item label="安全教育培训计划">
            <el-table v-loading="educationLoading" :data="educationTable" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" />
              <!-- <el-table-column align="center" prop="" label="年度" show-overflow-tooltip /> -->
              <el-table-column align="center" prop="trainTitle" min-width="200" label="培训计划名称" show-overflow-tooltip />
              <el-table-column align="center" prop="planMonth" min-width="150" label="计划月份" show-overflow-tooltip>
                <template #default="scope"> {{ dayjs(scope.row.planMonth).format('MM').replace(/^0/, '') }}月 </template>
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
          <el-form-item label="专项施工方案编制计划">
            <!-- 专项施工方案编制计划  建设单位无此项不显示，仅施工标段-->
            <el-table v-loading="specialProjectLoading" :data="specialProjectTable" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" fixed />
              <!-- <el-table-column align="center" label="年度" prop="year" min-width="120" show-overflow-tooltip /> -->
              <el-table-column align="center" label="方案名称" prop="name" min-width="200" show-overflow-tooltip />
              <el-table-column label="是否第三方复核" align="center" key="threePartyComposite" prop="threePartyComposite" min-width="120">
                <template #default="scope">
                  <span type="primary">{{ scope.row.threePartyComposite === '1' ? '是' : scope.row.threePartyComposite === '0' ? '否' : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" label="类别" prop="typeName" min-width="200" show-overflow-tooltip />
              <el-table-column align="center" label="计划报监日期" prop="month" min-width="120" show-overflow-tooltip>
                <template #default="scope"> {{ scope.row.playDate }} </template>
              </el-table-column>
              <el-table-column align="center" label="是否组织专论证" prop="discuss" min-width="120" show-overflow-tooltip>
                <template #default="{ row }">
                  <DictTag round :options="objectToTagsEnum(DiscussStatus)" :value="String(row.discuss ?? '')" />
                </template>
              </el-table-column>
              <el-table-column align="center" label="备注" prop="remark" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <span>{{ row.remark ? row.remark : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" align="center" width="120" class-name="small-padding fixed-width">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleDetails('constructionPlan', row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
          <el-form-item label="应急演练计划">
            <!-- 应急演练计划 -->
            <el-table :data="emergencyResponseTable" v-loading="loading" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" />
              <el-table-column label="年度" align="center" prop="year"> </el-table-column>
              <el-table-column label="演练名称" show-overflow-tooltip align="center" prop="name"> </el-table-column>
              <el-table-column label="演练方式" align="center" prop="method">
                <template #default="scope">
                  <span>{{ scope.row.method == 0 ? '实战' : '桌面' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="演练日期" align="center" prop="time"> </el-table-column>

              <el-table-column label="备注" align="center" prop="remark" show-overflow-tooltip>
                <template #default="scope">
                  <span>{{ scope.row.remark ? scope.row.remark : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleDetails('emergencyDrillPlan', row)">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="drawerVisible = false" :disabled="loading">取 消</el-button>
        <el-button :disabled="loading" type="primary" @click="submitForm">保 存</el-button>
      </div>
    </template>
  </DrawerDialog>
  <ComponentDetails ref="componentDetails" />
</template>

<script setup>
import ComponentDetails from './ComponentDetails.vue';
import dayjs from 'dayjs';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';
import { bscEducationTrainPage, targetDetail, targetAdd, targetEdit } from '@/data/ManagementSystem/targetManagement';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId: userOrgId, projectId: userProjectId } = userIdentity.value;
const dataTypes = ref([]);
// const projectId = ref('');
// const orgId = ref('');
// const id = ref('');
const model = ref('add');
const drawerVisible = ref(false);
const emit = defineEmits(['obtainList']);
// const textType = ref('');
const loadingBox = ref(false);

const componentDetails = ref('');
const objectiveDrawerVisible = async (type, params) => {
  // 基础设置
  drawerVisible.value = true;
  model.value = type;
  generateYearOptions();
  // 重置表单加载状态
  loadingBox.value = true;
  specialProjectLoading.value = true;
  educationLoading.value = true;

  // 提取重复使用的参数
  const requestParams = { orgId: userOrgId, projectId: userProjectId };

  try {
    // 新增模式：设置默认值，无需请求目标详情
    if (type === 'add') {
      setDefaultYear();
      // 只请求其他必要数据
      const [targetDetailRes, preparationPlanRes, educationTrainRes] = await Promise.all([
        targetDetail({ id: params?.id }),
        getBscPreparationPlanList(requestParams),
        bscEducationTrainPage(requestParams),
      ]);
      // 处理目标详情数据
      const { data } = targetDetailRes;
      formInfo.value = {
        ...formInfo.value,
        id: params?.id,
        projectIntro: data.projectIntro,
        projectSafeTarget: data.projectSafeTarget,
      };
      specialProjectTable.value = preparationPlanRes.rows || [];
      educationTable.value = educationTrainRes.rows || [];
    } else {
      const [targetDetailRes, preparationPlanRes, educationTrainRes] = await Promise.all([
        targetDetail({ id: params?.id }),
        getBscPreparationPlanList(requestParams),
        bscEducationTrainPage(requestParams),
      ]);
      const { data } = targetDetailRes;
      formInfo.value = {
        ...formInfo.value,
        id: params?.id,
        projectIntro: data.projectIntro,
        projectSafeTarget: data.projectSafeTarget,
        year: data.year,
        name: data.name,
        // 根据编辑状态设置字段
        safeControlQuota: data.safeControlQuota,
        problemAnalyse: data.problemAnalyse,
        safeMeasure: data.safeMeasure,
      };
      specialProjectTable.value = preparationPlanRes.rows || [];
      educationTable.value = educationTrainRes.rows || [];
    }
  } catch (error) {
    console.error('数据加载失败:', error);
  } finally {
    loadingBox.value = false;
    specialProjectLoading.value = false;
    educationLoading.value = false;
  }

  getPersonnelList();
};
const DiscussStatus = {
  0: { type: 'danger', label: '否' },
  1: { type: 'primary', label: '是' },
};
const formInfo = ref({});
const rules = {
  safeControlQuota: [{ required: true, message: '请输入安全控制指标', trigger: 'blur' }],
  problemAnalyse: [{ required: true, message: '请输入重难点分析', trigger: 'blur' }],
  safeMeasure: [{ required: true, message: '请输入保障措施', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  year: [{ required: true, message: '请选择年度', trigger: 'blur' }],
};
// 专项施工方案编制计划
const specialProjectLoading = ref(false);
const specialProjectTable = ref([]);
// 获取安全教育培训计划
const educationLoading = ref(false);
const educationTable = ref([]);
// 应急演练计划
const emergencyResponseTable = ref([]);
const getPersonnelList = () => {
  let obj = {
    orgId: userOrgId,
    projectId: userProjectId,
  };
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan(obj);
    emergencyResponseTable.value = res.rows;
  });
};

const submitForm = () => {
  objectiveFormRef.value?.validate(async (valid) => {
    if (valid) {
      loadingBox.value = true;
      const params = {
        orgId: userOrgId,
        projectId: userProjectId,
        ...formInfo.value,
        year: formInfo.value.year,
      };
      try {
        const res = model.value === 'add' ? await targetAdd(params) : await targetEdit(params);
        if (res) {
          const { code } = res;
          if (code === 200) {
            ElMessage.success('操作成功');
            handleClose();
          }
        }
      } catch (error) {
        ElMessage.warning(`${error}`);
        loadingBox.value = false;
      }
    }
  });
};

// 设置默认年份和名称
const setDefaultYear = () => {
  const currentYear = dayjs().year();
  formInfo.value = {
    ...formInfo.value,
    year: currentYear,
    name: `${currentYear}年度目标`,
    // 新增时重置其他可能的字段
    safeControlQuota: '',
    problemAnalyse: '',
    safeMeasure: '',
  };
};

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    options.push({
      label: String(year),
      value: year,
    });
  }
  dataTypes.value = options;
};

const onDataTypeChange = () => {};

const handleClose = () => {
  drawerVisible.value = false;
  if (!objectiveFormRef.value) return;
  objectiveFormRef.value.resetFields();
  formInfo.value = {};
  // 刷新列表
  emit('obtainList');
};

const objectiveFormRef = ref();

//查看列表详情
const handleDetails = (typeParameter, row) => {
  const modelType = typeParameter;
  switch (typeParameter) {
    // 安全教育培训计划
    case 'eduPlan':
      break;
    // 专项施工方案编制计划
    case 'constructionPlan':
      break;
    // 应急演练计划
    case 'emergencyDrillPlan':
      break;
    default:
      break;
  }
  if (!componentDetails.value) return;
  componentDetails.value.dialogOpen(modelType, row);
};

defineExpose({
  objectiveDrawerVisible,
});
</script>

<style lang="scss" scoped>
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}
</style>
