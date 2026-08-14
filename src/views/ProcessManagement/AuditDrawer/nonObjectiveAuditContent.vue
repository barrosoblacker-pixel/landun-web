<template>
  <div class="w-full h-full">
    <div class="mx-40 h-full">
      <!-- 目标管理--建设审核 -->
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
        <el-form-item label="项目简介">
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
        <el-form-item label="重难点分析">
          <el-input
            v-model="formInfo.problemAnalyse"
            :disabled="textType == 'detail'"
            type="textarea"
            maxlength="800"
            placeholder=""
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <!-- v-if="type == 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'" -->
        <el-form-item label="保障措施">
          <el-input
            v-model="formInfo.safeMeasure"
            type="textarea"
            :disabled="textType == 'detail'"
            maxlength="800"
            placeholder=""
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item>
        <!-- 安全教育培训计划  v-if="type === 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'"-->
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
        <el-form-item label="应急演练计划">
          <!-- 应急演练计划 -->
          <el-table :data="emergencyResponseTable" row-key="id" class="w-full">
            <el-table-column align="center" label="序号" width="55" type="index" />
            <el-table-column align="center" label="年度" prop="year" />
            <el-table-column align="center" label="演练名称" prop="name" show-overflow-tooltip />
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
                <div class="flex justify-center items-center">
                  <el-button link type="primary" @click="handleDetails('emergencyDrillPlan', row)">详情</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
      </el-form>
    </div>
  </div>
  <ComponentDetails ref="componentDetails" />
</template>

<script setup>
import ComponentDetails from '@/views/ProductionCenter/TargetManagement/component/ComponentDetails.vue';
import { bscEducationTrainPage, obtainGetConstructionDetail, targetDetail } from '@/data/ManagementSystem/targetManagement';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { computed, ref, onMounted } from 'vue';
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {},
  },
});
const rowData = computed(() => {
  return props.rowData;
});
const componentDetails = ref('');
const textType = ref('detail');
const objectiveFormRef = ref();
const formInfo = ref({
  // projectIntro: '',
  // projectSafeTarget: '',
  // safeControlQuota: '',
  // problemAnalyse: '',
  // safeMeasure: '',
});
const orgId = ref('');
const projectId = ref('');
const type = ref('');
const educationLoading = ref(false);
const educationTable = ref([]);
// 应急演练计划
const emergencyResponseTable = ref([]);
const objectiveDrawerVisible = async () => {
  formInfo.value = {};
  const detailId = ref('');
  // if (textTypeHead != 'add') {
  // loadingBox.value = true;
  detailId.value = rowData.value.id;
  if (detailId.value) {
    await targetDetail({ id: detailId.value }).then((res) => {
      // formInfo.value = res.data || {};
      formInfo.value.projectIntro = res.data.projectIntro;
      formInfo.value.safeControlQuota = res.data.safeControlQuota;
      formInfo.value.problemAnalyse = res.data.problemAnalyse;
      formInfo.value.safeMeasure = res.data.safeMeasure;
      formInfo.value.id = res.data.id;
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.year = res.data.year;
      formInfo.value.name = res.data.name;
      formInfo.value.mainContent = res.data.mainContent;
      // loadingBox.value = false;
    });
  }
  type.value = formInfo.value.type;
  orgId.value = formInfo.value.orgId;
  projectId.value = formInfo.value.projectId;
  // }
  // textType.value = textTypeHead ? textTypeHead : '';
  // drawerVisible.value = true;
  educationLoading.value = true;
  // 获取教育培训
  bscEducationTrainPage({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
    educationLoading.value = false;
    educationTable.value = res.rows || [];
  });
  getBscEmergencyPlan({ orgId: orgId.value, orgIds: [orgId.value], projectId: projectId.value }).then((res) => {
    emergencyResponseTable.value = res.rows || [];
  });
  obtainGetConstructionDetailFunc();
};
// 获取简介
const obtainGetConstructionDetailFunc = () => {
  obtainGetConstructionDetail(orgId.value).then((res) => {
    // 建设
    formInfo.value.projectIntro = res.data.intro; //项目简介
    formInfo.value.projectSafeTarget = res.data.safetyManage; //项目安全管理目标
  });
};

//查看列表详情
const handleDetails = (typeParameter, row) => {
  if (!componentDetails.value) return;
  componentDetails.value.dialogOpen(typeParameter, row);
};
onMounted(() => {
  objectiveDrawerVisible('detail');
});
</script>

<style lang="scss" scoped></style>
