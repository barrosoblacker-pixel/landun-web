<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <!-- 建设身份详情 -->
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>

    <div v-loading="loadingBox">
      <el-form ref="objectiveFormRef" :model="formInfo" label-position="right" class="px-40">
        <div class="bg p-5 mb-5">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="年度：" prop="year">
                <el-text>{{ `${formInfo.year}` }} </el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="名称：" prop="name">
                <el-text>{{ formInfo.name }} </el-text>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="项目简介：" prop="projectIntro">
            <el-text>{{ formInfo.projectIntro ? formInfo.projectIntro : '-' }} </el-text>
          </el-form-item>
          <el-form-item label="项目安全管理目标：" prop="projectSafeTarget">
            <el-text>{{ formInfo.projectSafeTarget ? formInfo.projectSafeTarget : '-' }} </el-text>
          </el-form-item>

          <el-form-item label="主要施工内容：" prop="mainContent">
            <el-text>{{ formInfo.mainContent ? formInfo.mainContent : '-' }} </el-text>
          </el-form-item>

          <el-form-item label="重难点分析：" prop="problemAnalyse">
            <el-text>{{ formInfo.problemAnalyse ? formInfo.problemAnalyse : '-' }} </el-text>
          </el-form-item>
          <!-- v-if="type == 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'" -->
          <el-form-item label="保障措施：" prop="safeMeasure">
            <el-text>{{ formInfo.safeMeasure }} </el-text>
          </el-form-item>
        </div>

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

        <el-form-item label="应急演练计划" label-position="top">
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

    <DefaultDialog :lock-scroll="false" title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="700px" @close="dialogClosed">
      <div class="h-300px">
        <el-row :gutter="20">
          <el-col class="mb-4" :span="12">年度：{{ formDrill.year }} </el-col>
          <el-col class="mb-4" :span="12">演练名称：{{ formDrill.name }} </el-col>
          <el-col class="mb-4" :span="12">演练方式：{{ formDrill.method == 0 ? '实战' : '桌面' }} </el-col>
          <el-col class="mb-4" :span="12">演练日期：{{ formDrill.time }} </el-col>
          <el-col class="mb-4" :span="24">备注：{{ formDrill.remark }} </el-col>
        </el-row>
      </div>
    </DefaultDialog>

    <ComponentDetails ref="componentDetails" />
  </DrawerDialog>
</template>

<script setup>
import ComponentDetails from './ComponentDetails.vue';
import dayjs from 'dayjs';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { bscEducationTrainPage, obtainGetConstructionDetail, targetDetail } from '@/data/ManagementSystem/targetManagement';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());

const componentDetails = ref('');
const orgId = ref('');
const projectId = ref('');
const type = ref('');
type.value = userIdentity.value.type;
orgId.value = userIdentity.value.orgId;
projectId.value = userIdentity.value.projectId;
const dataTypes = ref([]);
const drawerVisible = ref(false);
const emit = defineEmits(['obtainList']);
const textType = ref('');
const loadingBox = ref(false);
const objectiveDrawerVisible = async (textTypeHead, id) => {
  formInfo.value = {};
  generateYearOptions();
  const detailId = ref('');
  if (textTypeHead != 'add') {
    loadingBox.value = true;
    detailId.value = id ? id : '';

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
        loadingBox.value = false;
      });
    }
    type.value = formInfo.value.type;
    orgId.value = formInfo.value.orgId;
    projectId.value = formInfo.value.projectId;
  } else {
    setDefaultYear();
  }
  textType.value = textTypeHead ? textTypeHead : '';
  drawerVisible.value = true;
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

const setDefaultYear = () => {
  const currentYearStart = dayjs().startOf('year').valueOf();
  formInfo.value.year = currentYearStart;
  const currentYear = dayjs().year();
  formInfo.value.name = `${currentYear}年度目标`;
};

const formInfo = ref({});

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    const timestamp = dayjs().year(year).startOf('year').valueOf();
    options.push({
      label: String(year),
      value: timestamp,
    });
  }
  dataTypes.value = options;
};

// 获取安全教育培训计划
const educationLoading = ref(false);
const educationTable = ref([]);
// 应急演练计划
const emergencyResponseTable = ref([]);
const handleClose = () => {
  drawerVisible.value = false;
  formInfo.value = {};
  // 刷新列表
  emit('obtainList');
};

const objectiveFormRef = ref();

//查看列表详情
const handleDetails = (typeParameter, row) => {
  componentDetails.value.dialogOpen(typeParameter, row);
};

// 获取简介
const obtainGetConstructionDetailFunc = () => {
  obtainGetConstructionDetail(orgId.value).then((res) => {
    // 建设
    formInfo.value.projectIntro = res.data.intro; //项目简介
    formInfo.value.projectSafeTarget = res.data.safetyManage; //项目安全管理目标
  });
};
// 清空弹框数据
const dialogClosed = () => {
  dialogVisible.value = false;
  formDrill.value = {};
};
// 应急演练计划详情
const dialogVisible = ref(false);
const formDrill = ref({});
// const showDrillDialog = (type, row) => {
//   detaDrillPlan({ id: row.id }).then((res) => {
//     formDrill.value = res.data;
//   });
//   dialogVisible.value = true;
// };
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
