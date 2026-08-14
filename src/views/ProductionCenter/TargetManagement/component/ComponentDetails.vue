<template>
  <div>
    <DrawerDialog v-model="dialogVisible" :show-close="false" :append-to-body="true" :lock-scroll="false" @close="dialogVisible = false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa; z-index: 10">{{ '返回' }}</div>
        </div>
      </template>
      <div class="max-w-[70%] m-auto">
        <el-row :gutter="40" class="flex justify-content">
          <!-- 安全教育培训计划 -->
          <template v-if="modelType === 'eduPlan'">
            <!-- <el-col :span="12">
              <el-text>项目名称：{{ detailInfo.projectName || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>标段号：{{ detailInfo.orgCode || '-' }}</el-text>
            </el-col> -->
            <el-col :span="24">
              <el-text>培训计划名称：{{ detailInfo.trainTitle || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>计划月份：{{ detailInfo.planMonth || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <div class="row">
                <el-text>培训方式：{{ detailInfo.trainMethod || '-' }}</el-text>
              </div>
            </el-col>
            <el-col :span="12">
              <el-text>培训对象：{{ detailInfo.trainObject || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>创建人：{{ detailInfo.createBy?.name || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>创建时间：{{ detailInfo.createTime || '-' }}</el-text>
            </el-col>
            <el-col :span="24">
              <el-text>备注：{{ detailInfo.remark || '-' }}</el-text>
            </el-col>
          </template>
          <!-- 专项施工方案编制计划 -->
          <template v-else-if="modelType === 'constructionPlan'">
            <el-col :span="12">
              <el-text>方案名称：{{ detailInfo.name || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>计划报监日期：{{ detailInfo.month || '-' }}</el-text>
            </el-col>
            <el-col :span="24">
              <el-text>类别：{{ detailInfo.typeName || '-' }}</el-text>
            </el-col>
            <el-col :span="24">
              <el-text>关联分部分项：{{ unitName || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>是否组织专家论证：{{ displayStatus || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>是否为第三方复核：{{ displayType || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>创建人：{{ detailInfo.createBy?.name || '-' }}</el-text>
            </el-col>
            <el-col :span="12">
              <el-text>创建时间：{{ detailInfo.createTime || '-' }}</el-text>
            </el-col>
            <el-col :span="24">
              <el-text>备注：{{ detailInfo.remark || '-' }}</el-text>
            </el-col>
          </template>
          <!-- 应急演练计划 -->
          <template v-else-if="modelType === 'emergencyDrillPlan'">
            <el-col class="mb-4" :span="12">
              <el-text>演练日期：{{ detailInfo.time || '-' }}</el-text>
            </el-col>
            <el-col class="mb-4" :span="12">
              <el-text>演练名称：{{ detailInfo.name || '-' }}</el-text>
            </el-col>
            <el-col class="mb-4" :span="12">
              <el-text>演练方式：{{ detailInfo.methodString || '-' }}</el-text>
            </el-col>
            <el-col class="mb-4" :span="12">
              <el-text>创建人：{{ detailInfo.createBy?.name || '-' }}</el-text>
            </el-col>
            <el-col class="mb-4" :span="24">
              <el-text>创建时间：{{ detailInfo.createTime || '-' }}</el-text>
            </el-col>
            <el-col class="mb-4" :span="24">
              <el-text>备注：{{ detailInfo.remark || '-' }}</el-text>
            </el-col>
          </template>
        </el-row>
      </div>
    </DrawerDialog>
  </div>
</template>

<script setup>
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { detailEduPlanService } from '@/data/safetyEducation/index';
import { getBscPreparationPlanDetail } from '@/data/majorHazardousProjects/planPreparationSchedule';
import { detaDrillPlan } from '@/data/EmergencyResources/drillPlan';
import { ref, computed } from 'vue';
let detailInfo = ref({});
const modelType = ref('');
const unitName = ref('');

// 打开弹窗
const dialogVisible = ref(false);
const dialogOpen = (type, data) => {
  modelType.value = type;
  dialogVisible.value = true;
  getDataDetail(type, data.id);
};

// 获取详情
function getDataDetail(type, id) {
  switch (type) {
    // 安全教育培训计划
    case 'eduPlan':
      getEduPlanDetail(id);
      break;
    // 专项施工方案编制计划
    case 'constructionPlan':
      getConstructionPlanDetail(id);
      break;
    case 'emergencyDrillPlan':
      // 应急演练计划
      getEmergencyDrillPlanDetail(id);
      break;
    default:
      break;
  }
}

// 获取安全教育培训计划详情
const getEduPlanDetail = (id) => {
  detailEduPlanService({ id }).then((res) => {
    detailInfo.value = res?.data || {};
    detailInfo.value.operatorId = detailInfo.value.operatorId.split(',');
  });
};

// 获取专项施工方案编制计划详情
const getConstructionPlanDetail = (id) => {
  getBscPreparationPlanDetail(id).then(({ data }) => {
    Object.assign(detailInfo.value, data);
    detailInfo.value.month = data.playDate;
    if (Array.isArray(data.planUnitList)) {
      unitName.value = data.planUnitList.map((item) => item.name).join(',');
    }
  });
};

// 获取应急演练计划详情
const getEmergencyDrillPlanDetail = (id) => {
  detaDrillPlan({ id }).then((res) => {
    detailInfo.value = res.data;
    detailInfo.value.method = detailInfo.value.method?.split(',') || [];
  });
};

const displayStatus = computed(() => {
  return detailInfo?.value.discuss === '1' ? '是' : '否';
});

const displayType = computed(() => {
  return detailInfo?.value.threePartyComposite === '1' ? '是' : '否';
});

defineExpose({
  dialogOpen,
});
</script>

<style lang="scss" scoped>
:deep(.el-col) {
  padding: 10px 0;
}
:deep(.el-text) {
  font-size: 15px;
}
</style>
