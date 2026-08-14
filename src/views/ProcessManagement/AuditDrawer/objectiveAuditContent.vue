<template>
  <div class="w-full h-full">
    <!-- 目标审核--施工审核 -->
    <div class="mx-40 h-full">
      <div class="flex justify-center">{{ rowData.projectName }}-{{ rowData.orgCode }}</div>
      <el-form ref="objectiveFormRef" :model="formInfo" label-position="top">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="年度" prop="year">
              <el-input v-model="formInfo.year" disabled placeholder="" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称" prop="name">
              <el-input v-model="formInfo.name" disabled placeholder="" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="工程概况" prop="projectIntro">
          <el-input v-model="formInfo.projectIntro" type="textarea" disabled placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <el-form-item label="项目安全管理目标" prop="projectSafeTarget">
          <el-input v-model="formInfo.projectSafeTarget" type="textarea" disabled placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <el-form-item label="主要施工内容" prop="mainContent">
          <el-input
            disabled
            maxlength="10000"
            show-word-limit
            v-model="formInfo.mainContent"
            type="textarea"
            placeholder=""
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <!-- 仅限施工显示 -->
        <el-form-item label="安全控制指标">
          <el-input
            v-model="formInfo.safeControlQuota"
            type="textarea"
            maxlength="800"
            placeholder=""
            :disabled="disableType"
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <el-form-item label="重难点分析">
          <el-input
            v-model="formInfo.problemAnalyse"
            :disabled="disableType"
            type="textarea"
            maxlength="800"
            placeholder=""
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <el-form-item label="保障措施">
          <el-input
            v-model="formInfo.safeMeasure"
            type="textarea"
            :disabled="disableType"
            maxlength="800"
            placeholder=""
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <!-- 安全教育培训计划 -->
        <el-form-item label="安全教育培训计划">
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
        <el-form-item label="危大工程清单">
          <!-- 专项施工方案编制计划  建设单位无此项不显示，仅施工标段-->
          <el-table :data="specialProjectTable" row-key="id" class="w-full">
            <el-table-column align="center" label="序号" width="55" type="index" fixed />
            <el-table-column align="center" label="方案名称" prop="name" min-width="200" show-overflow-tooltip />
            <el-table-column label="是否第三方复核" align="center" prop="threePartyComposite" min-width="120">
              <template #default="scope">
                <span>
                  {{ scope.row.threePartyComposite === '1' ? '是' : scope.row.threePartyComposite === '0' ? '否' : '-' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column align="center" label="类别" prop="typeName" min-width="200" show-overflow-tooltip />
            <el-table-column align="center" label="计划报监日期" prop="month" min-width="120" show-overflow-tooltip>
              <template #default="scope"> {{ scope.row.playDate || '-' }} </template>
            </el-table-column>
            <el-table-column align="center" label="是否组织专家论证" prop="discuss" min-width="120" show-overflow-tooltip>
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
        <el-form-item label="应急演练计划">
          <!-- 应急演练计划 -->
          <el-table :data="emergencyResponseTable" v-loading="loading" row-key="id" class="w-full">
            <el-table-column align="center" label="序号" width="55" type="index" />
            <el-table-column label="年度" align="center" prop="year"> </el-table-column>
            <el-table-column label="计划名称" show-overflow-tooltip align="center" prop="name"> </el-table-column>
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

    <ComponentDetails ref="componentDetails" />
  </div>
</template>

<script setup>
import ComponentDetails from '@/views/ProductionCenter/TargetManagement/component/ComponentDetails.vue';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';
import { bscEducationTrainPage, targetDetail } from '@/data/ManagementSystem/targetManagement';
import { useLoading } from '@/composables/useLoading';
import { ref, computed, onMounted } from 'vue';
const { loading, wrapLoading } = useLoading();
const disableType = ref(true);
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {},
  },
});
const rowData = computed(() => {
  return props.rowData;
});

const componentDetails = ref(null);
const formInfo = ref({
  // projectIntro: '',
  // projectSafeTarget: '',
  // safeControlQuota: '',
  // problemAnalyse: '',
  // safeMeasure: '',
  // status: '',
  // id: '',
  // orgId: '',
  // projectId: '',
});
const objectiveFormRef = ref();
const DiscussStatus = {
  0: { type: 'danger', label: '否' },
  1: { type: 'primary', label: '是' },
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
    orgId: rowData.value.orgId,
    projectId: rowData.value.projectId,
  };
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan(obj);
    emergencyResponseTable.value = res.rows;
  });
};
const objectiveDetail = () => {
  targetDetail({ id: rowData.value.id }).then((res) => {
    formInfo.value.projectIntro = res.data.projectIntro;
    formInfo.value.projectSafeTarget = res.data.projectSafeTarget;
    formInfo.value.mainContent = res.data.mainContent;
    formInfo.value.safeControlQuota = res.data.safeControlQuota;
    formInfo.value.problemAnalyse = res.data.problemAnalyse;
    formInfo.value.safeMeasure = res.data.safeMeasure;
    formInfo.value.status = res.data.status;
    formInfo.value.id = res.data.id;
    formInfo.value.orgId = res.data.orgId;
    formInfo.value.projectId = res.data.projectId;
    formInfo.value.year = res.data.year;
    formInfo.value.name = res.data.name;
  });

  // 仅施工标段
  specialProjectLoading.value = true;
  // 获取专项施工方案编制计划
  getBscPreparationPlanList({ orgId: rowData.value.orgId, projectId: rowData.value.projectId }).then((res) => {
    specialProjectLoading.value = false;
    specialProjectTable.value = res.rows || [];
  });
  getPersonnelList();
  //  仅施工标段 和 建设单位
  educationLoading.value = true;
  // 获取教育培训
  bscEducationTrainPage({ orgId: rowData.value.orgId, projectId: rowData.value.projectId }).then((res) => {
    educationLoading.value = false;
    educationTable.value = res.rows || [];
  });
};

//查看列表详情
const handleDetails = (typeParameter, row) => {
  if (!componentDetails.value) return;
  componentDetails.value.dialogOpen(typeParameter, row);
};

onMounted(() => {
  objectiveDetail();
});
</script>

<style lang="scss" scoped></style>
