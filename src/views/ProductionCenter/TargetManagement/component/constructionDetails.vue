<template>
  <!-- 详情 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false" :lock-scroll="false" :before-close="handleClose" :destroy-on-close="true">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleClose">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="loading">
        <el-form ref="formRef" :model="formInfo" label-position="right" class="px-40">
          <div class="bg p-5 mb-5">
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="年度：" prop="checkName">
                  <el-text>{{ `${formInfo.year}` }} </el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="名称：" prop="name">
                  <el-text>{{ formInfo.name }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="工程概况：" prop="projectIntro">
                  <el-text>{{ formInfo.projectIntro ? formInfo.projectIntro : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="项目安全管理目标：" prop="projectSafeTarget">
                  <el-text>{{ formInfo.projectSafeTarget ? formInfo.projectSafeTarget : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="主要施工内容：">
                  <el-text>{{ formInfo.mainContent ? formInfo.mainContent : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="安全控制指标：" prop="safeControlQuota">
                  <el-text>{{ formInfo.safeControlQuota ? formInfo.safeControlQuota : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="重难点分析：" prop="problemAnalyse">
                  <el-text>{{ formInfo.problemAnalyse ? formInfo.problemAnalyse : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="保障措施：" prop="safeMeasure">
                  <el-text>{{ formInfo.safeMeasure ? formInfo.safeMeasure : '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <!-- 安全教育培训计划 -->
          <el-form-item label="安全教育培训计划" label-position="top">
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
          <el-form-item label="专项施工方案编制计划" label-position="top">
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

          <el-form-item label="应急演练计划" label-position="top">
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
      </el-scrollbar>
    </DrawerDialog>
    <!-- 详情页 -->
    <ComponentDetails ref="componentDetails" />
  </div>
</template>
<script setup>
import ComponentDetails from './ComponentDetails.vue';
import dayjs from 'dayjs';
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';
import { bscEducationTrainPage, targetDetail } from '@/data/ManagementSystem/targetManagement';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { ref } from 'vue';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId: userOrgId, projectId: userProjectId } = userIdentity.value;

const projectId = ref('');
const orgId = ref('');
const id = ref('');

const drawerVisible = ref(false);
const emit = defineEmits(['obtainList']);
// const textType = ref('');
const loadingBox = ref(false);
const componentDetails = ref(null);
const objectiveDrawerVisible = async (type, params) => {
  drawerVisible.value = true;
  projectId.value = params.projectId;
  orgId.value = params.orgId;
  id.value = params.id;
  targetDetail({ id: params.id }).then((res) => {
    formInfo.value.projectIntro = res.data.projectIntro;
    formInfo.value.projectSafeTarget = res.data.projectSafeTarget;
    formInfo.value.safeControlQuota = res.data.safeControlQuota;
    formInfo.value.problemAnalyse = res.data.problemAnalyse;
    formInfo.value.safeMeasure = res.data.safeMeasure;
    formInfo.value.status = res.data.status;
    formInfo.value.id = res.data.id;
    formInfo.value.orgId = res.data.orgId;
    formInfo.value.projectId = res.data.projectId;
    formInfo.value.name = res.data.name;
    formInfo.value.year = res.data.year;
    formInfo.value.mainContent = res.data.mainContent;
    loadingBox.value = false;
  });

  // 仅施工标段
  specialProjectLoading.value = true;
  // 获取专项施工方案编制计划
  getBscPreparationPlanList({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
    specialProjectLoading.value = false;
    specialProjectTable.value = res.rows || [];
  });
  getPersonnelList();
  educationLoading.value = true;
  // 获取教育培训
  bscEducationTrainPage({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
    educationLoading.value = false;
    educationTable.value = res.rows || [];
  });
};
const DiscussStatus = {
  0: { type: 'danger', label: '否' },
  1: { type: 'primary', label: '是' },
};
const formInfo = ref({});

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
    orgId: orgId.value,
    projectId: projectId.value,
  };
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan(obj);
    emergencyResponseTable.value = res.rows;
  });
};

const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  // 刷新列表
  emit('obtainList');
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
.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
}
</style>
