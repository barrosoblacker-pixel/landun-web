<template>
  <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <!-- 建设 -->
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <!--详情 -->
    <!-- <div v-if="textType == 'detail'" v-loading="loadingBox">详情</div> -->
    <div v-loading="loadingBox">
      <div class="mx-40">
        <el-form ref="objectiveFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="年度" prop="year">
                <el-select clearable v-model="formInfo.year" placeholder="请选择">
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
          <el-form-item label="项目简介" prop="projectIntro">
            <el-input v-model="formInfo.projectIntro" type="textarea" disabled placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="项目安全管理目标" prop="projectSafeTarget">
            <el-input
              v-model="formInfo.projectSafeTarget"
              type="textarea"
              maxlength="10000"
              disabled
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="主要施工内容" prop="mainContent">
            <el-input
              show-word-limit
              v-model="formInfo.mainContent"
              type="textarea"
              maxlength="10000"
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- 仅限施工显示 -->
          <!-- <el-form-item v-if="type === 'CONSTRUCTION_COMPANY'" label="安全控制指标" prop="safeControlQuota">
          <el-input
            v-model="formInfo.safeControlQuota"
            type="textarea"
            maxlength="800"
            placeholder=""
            :disabled="textType == 'detail'"
            :autosize="{ minRows: 8, maxRows: 8 }" />
        </el-form-item> -->
          <el-form-item label="重难点分析" prop="problemAnalyse">
            <el-input
              v-model="formInfo.problemAnalyse"
              show-word-limit
              :disabled="textType == 'detail'"
              type="textarea"
              maxlength="10000"
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- v-if="type == 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'" -->
          <el-form-item label="保障措施" prop="safeMeasure">
            <el-input
              v-model="formInfo.safeMeasure"
              type="textarea"
              show-word-limit
              :disabled="textType == 'detail'"
              maxlength="10000"
              placeholder="请输入"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- 安全教育培训计划  v-if="type === 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'"-->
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
                    <el-button link type="primary" @click="showDrillDialog('detail', row)">详情</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="submitForm('save')">保存</el-button>
      </div>
    </template>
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
import { getBscEmergencyPlan, detaDrillPlan } from '@/data/EmergencyResources/drillPlan';
import { bscEducationTrainPage, obtainGetConstructionDetail, targetAdd, targetDetail, targetEdit } from '@/data/ManagementSystem/targetManagement';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());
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
const componentDetails = ref(null);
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
  const currentYear = dayjs().year();
  formInfo.value.year = currentYear;
  formInfo.value.name = `${currentYear}年度目标`;
};

const formInfo = ref({});
const rules = {
  safeControlQuota: [{ required: true, message: '请输入安全控制指标', trigger: 'blur' }],
  problemAnalyse: [{ required: true, message: '请输入重难点分析', trigger: 'blur' }],
  safeMeasure: [{ required: true, message: '请输入保障措施', trigger: 'blur' }],
};

// 获取10年之内的年份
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
function submitForm(typeSubm) {
  //提交
  objectiveFormRef.value?.validate((valid) => {
    if (valid) {
      // submitLoading.value = true;
      let params = {
        ...formInfo.value,
        projectId: projectId.value,
        orgId: orgId.value,
      };
      console.log(params);
      // return;
      if (typeSubm == 'save') {
        params.status = 'TO_BE_SUBMITTED'; //待提交
      }
      if (typeSubm == 'saveAndAudit') {
        params.status = 'IN_REVIEW'; //审核中
      }
      if (textType.value == 'add') {
        addTarget(params);
      } else if (textType.value == 'edit') {
        editTarget(params);
      }
    }
  });
}
const addTarget = (params) => {
  targetAdd(params).then(() => {
    ElMessage.success('操作成功！');
    handleClose();
  });
};
const editTarget = (params) => {
  targetEdit(params).then(() => {
    ElMessage.success('操作成功！');
    handleClose();
  });
};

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
const showDrillDialog = (type, row) => {
  detaDrillPlan({ id: row.id }).then((res) => {
    formDrill.value = res.data;
  });
  dialogVisible.value = true;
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
