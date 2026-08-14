<template>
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
                <el-form-item label="年度：" prop="year">
                  <el-text>{{ formInfo.year || '-' }} </el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="名称：" prop="name">
                  <el-text>{{ formInfo.name || '-' }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>

            <el-col :span="24">
              <el-form-item
                :label="isConstruction ? '工程概况：' : '项目简介：'"
                prop="projectIntro"
                :class="{ 'auto-wrap-text': formInfo.projectIntro }">
                <el-text class="line-break-text">{{ formInfo.projectIntro || '-' }} </el-text>
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="项目安全管理目标：" prop="projectSafeTarget" :class="{ 'auto-wrap-text': formInfo.projectSafeTarget }">
                <el-text class="line-break-text">{{ formInfo.projectSafeTarget || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="主要施工内容：" :class="{ 'auto-wrap-text': formInfo.mainContent }">
                <el-text class="line-break-text">{{ formInfo.mainContent || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="isConstruction">
              <el-form-item label="安全控制指标：" prop="safeControlQuota" :class="{ 'auto-wrap-text': formInfo.safeControlQuota }">
                <el-text>{{ formInfo.safeControlQuota || '-' }} </el-text>
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="重难点分析：" prop="problemAnalyse" :class="{ 'auto-wrap-text': formInfo.problemAnalyse }">
                <el-text class="line-break-text">{{ formInfo.problemAnalyse || '-' }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="保障措施：" prop="safeMeasure" :class="{ 'auto-wrap-text': formInfo.safeMeasure }">
                <el-text class="line-break-text">{{ formInfo.safeMeasure || '-' }} </el-text>
              </el-form-item>
            </el-col>
          </div>

          <!-- 公共：安全教育培训计划 -->
          <el-form-item label="安全教育培训计划" label-position="top">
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

          <!-- 仅施工标段显示专项施工方案编制计划 -->
          <el-form-item v-if="isConstruction" label="危大工程清单" label-position="top">
            <el-table v-loading="specialProjectLoading" :data="specialProjectTable" row-key="id" class="w-full">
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

          <!-- 公共：应急演练计划 -->
          <el-form-item label="应急演练计划" label-position="top">
            <el-table :data="emergencyResponseTable" v-loading="emergencyLoading" row-key="id" class="w-full">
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
                  <span>{{ scope.row.remark || '-' }}</span>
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

    <!-- 详情弹窗组件 -->
    <ComponentDetails ref="componentDetails" />
  </div>
</template>

<script setup>
import ComponentDetails from './component/ComponentDetails.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { objectToTagsEnum } from '@/utils/utils';

import { targetDetail, bscEducationTrainPage } from '@/data/ManagementSystem/targetManagement';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';

const { loading, wrapLoading } = useLoading();
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore); // 身份信息（建设/施工）

// 身份判断（核心：区分建设/施工）
const isConstruction = computed(() => userIdentity.value.type === 'CONSTRUCTION_COMPANY'); // 施工身份

const drawerVisible = ref(false);
const emit = defineEmits(['obtainList']);
const componentDetails = ref(null);

const formInfo = ref({});
const projectId = ref('');
const orgId = ref('');
const id = ref('');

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

const objectiveDrawerVisible = async (type, params) => {
  drawerVisible.value = true;

  projectId.value = params.projectId;
  orgId.value = params.orgId;
  id.value = params.id;
  await targetDetail({ id: params.id }).then((res) => {
    const data = res.data || {};
    formInfo.value = {
      projectIntro: data.projectIntro,
      projectSafeTarget: data.projectSafeTarget,
      safeControlQuota: data.safeControlQuota,
      problemAnalyse: data.problemAnalyse,
      safeMeasure: data.safeMeasure,
      status: data.status,
      id: data.id,
      orgId: data.orgId,
      projectId: data.projectId,
      name: data.name,
      year: data.year,
      mainContent: data.mainContent,
    };
  });

  // 公共表格数据
  loadPublicTableData();

  //  加载施工身份数据
  if (userIdentity.value.type === 'CONSTRUCTION_COMPANY') {
    loadConstructionTableData();
  }
};

// 加载（安全教育+应急演练）数据
const loadPublicTableData = () => {
  // 安全教育培训计划
  educationLoading.value = true;
  bscEducationTrainPage({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
    educationLoading.value = false;
    educationTable.value = res.rows || [];
  });

  // 应急演练计划
  emergencyLoading.value = true;
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan({ orgId: orgId.value, projectId: projectId.value });
    emergencyLoading.value = false;
    emergencyResponseTable.value = res.rows || [];
  });
};

// 加载施工身份数据（专项施工方案）数据
const loadConstructionTableData = () => {
  specialProjectLoading.value = true;
  getBscPreparationPlanList({ orgId: orgId.value, projectId: projectId.value }).then((res) => {
    specialProjectLoading.value = false;
    specialProjectTable.value = res.rows || [];
  });
};

const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  emit('obtainList');
};

//查看列表详情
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
.line-break-text {
  white-space: pre-line;
  line-height: 1.6;
}
</style>
