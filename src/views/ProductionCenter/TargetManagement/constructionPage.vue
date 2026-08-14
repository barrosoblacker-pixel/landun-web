<template>
  <div class="w-full h-full" v-loading="loadingBox">
    <!-- 施工 -->
    <div class="flex items-center justify-between">
      <div class="text-[18px] mt-[-7px] pt-4 pb-4">年度目标</div>
      <div class="flex items-center gap-2">
        <el-button
          type="primary"
          plain
          @click="disableType = false"
          v-if="disableType && formInfo.status !== 'IN_REVIEW'"
          v-permission="'system:objective:edit'"
          >编辑</el-button
        >
        <el-button type="primary" plain @click="customExport" v-permission="'system:objective:export'">自定义导出</el-button>
        <!-- <div class="flex" v-if="!disableType"> -->
        <!-- <el-button type="primary" plain @click="submitForm('saveAndAudit')">保存并审核</el-button> -->
        <!-- </div> -->
        <InitiateApprovalButton
          v-permission="'system:construction:review'"
          type="primary"
          :disabled="formInfo.status == 'IN_REVIEW' || formInfo.status == 'PASSED'"
          :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
          :callback="callback"
          @submit-success="objectiveDetail">
        </InitiateApprovalButton>

        <RevokeApprovalButton
          v-permission="'system:construction:review'"
          type="primary"
          :disabled="formInfo.status == 'IN_REVIEW'"
          :modelName="ApprovalFlowModuleEnum.GOAL_MANAGEMENT"
          :callback="callback"
          @submit-success="objectiveDetail">
        </RevokeApprovalButton>
        <el-button v-if="!disableType" type="primary" plain @click="submitForm('save')">保存</el-button>
      </div>
    </div>
    <el-divider class="divider-full-width" />
    <div class="max-h-[calc(100vh-160px)] overflow-auto">
      <div class="mx-40">
        <el-form ref="objectiveFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-form-item label="工程概况" prop="projectIntro">
            <el-input v-model="formInfo.projectIntro" type="textarea" disabled placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="项目安全管理目标" prop="projectSafeTarget">
            <el-input v-model="formInfo.projectSafeTarget" type="textarea" disabled placeholder="" :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <!-- 仅限施工显示 -->
          <el-form-item label="安全控制指标" prop="safeControlQuota">
            <el-input
              v-model="formInfo.safeControlQuota"
              type="textarea"
              maxlength="800"
              placeholder=""
              :disabled="disableType"
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="重难点分析" prop="problemAnalyse">
            <el-input
              v-model="formInfo.problemAnalyse"
              :disabled="disableType"
              type="textarea"
              maxlength="800"
              placeholder=""
              :autosize="{ minRows: 8, maxRows: 8 }" />
          </el-form-item>
          <el-form-item label="保障措施" prop="safeMeasure">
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
              <el-table-column align="center" prop="" label="年度" />
              <el-table-column align="center" prop="trainTitle" label="培训主题" />
              <el-table-column align="center" prop="planMonth" label="时间">
                <template #default="scope"> {{ scope.row.planMonth }}月 </template>
              </el-table-column>
              <el-table-column align="center" prop="trainMethod" label="培训方式" />
              <el-table-column align="center" prop="trainObject" label="培训对象" />
              <el-table-column align="center" prop="id" label="操作">
                <template #default>
                  <el-button link type="primary" @click="handleDetails('xxxx')">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
          <el-form-item label="专项施工方案编制计划" v-if="type === 'CONSTRUCTION_COMPANY'">
            <!-- 专项施工方案编制计划  建设单位无此项不显示，仅施工标段-->
            <el-table v-loading="specialProjectLoading" :data="specialProjectTable" row-key="id" class="w-full">
              <el-table-column align="center" label="序号" width="55" type="index" />
              <el-table-column align="center" label="年度" prop="year" />
              <el-table-column align="center" label="方案名称" prop="name" />
              <el-table-column align="center" label="类别" prop="typeName" />
              <el-table-column align="center" label="计划上报日期" prop="month">
                <template #default="scope"> {{ scope.row.month }}月 </template>
              </el-table-column>
              <el-table-column align="center" label="是否组织专论证" prop="discuss">
                <template #default="{ row }">
                  <DictTag round :options="objectToTagsEnum(DiscussStatus)" :value="String(row.discuss ?? '')" />
                </template>
              </el-table-column>
              <el-table-column align="center" label="备注" prop="remark">
                <template #default="{ row }">
                  <span>{{ row.remark ? row.remark : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
                <template #default>
                  <el-button link type="primary" @click="handleDetails('second')">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
          <el-form-item label="应急演练计划" v-if="type === 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION'">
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
                <template #default>
                  <el-button link type="primary" @click="handleDetails('emergencyDrill')">详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'TARGETMANAGEMENTPAGE_SG'" />
  </div>
</template>

<script setup>
import { objectToTagsEnum } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { getBscEmergencyPlan } from '@/data/EmergencyResources/drillPlan';
import { useLoading } from '@/composables/useLoading';
import { getBscPreparationPlanList } from '@/data/majorHazardousProjects/planPreparationSchedule';
import { bscEducationTrainPage, targetDetail, targetEdit } from '@/data/ManagementSystem/targetManagement';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import InitiateApprovalButton from '@/components/biz/InitiateApprovalButton.vue';
import RevokeApprovalButton from '@/components/biz/RevokeApprovalButton.vue';
import { ApprovalFlowModuleEnum } from '@/enums/global';
const { loading, wrapLoading } = useLoading();
const router = useRouter();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type } = userIdentity.value;
const disableType = ref(true);
const loadingBox = ref(false);
const objectiveDetail = () => {
  loadingBox.value = true;
  targetDetail().then((res) => {
    formInfo.value.projectIntro = res.data.projectIntro;
    formInfo.value.projectSafeTarget = res.data.projectSafeTarget;
    formInfo.value.safeControlQuota = res.data.safeControlQuota;
    formInfo.value.problemAnalyse = res.data.problemAnalyse;
    formInfo.value.safeMeasure = res.data.safeMeasure;
    formInfo.value.status = res.data.status;
    formInfo.value.id = res.data.id;
    formInfo.value.orgId = res.data.orgId;
    formInfo.value.projectId = res.data.projectId;
    loadingBox.value = false;
  });

  // 仅施工标段
  specialProjectLoading.value = true;
  // 获取专项施工方案编制计划
  getBscPreparationPlanList({ orgId: orgId, projectId: projectId }).then((res) => {
    specialProjectLoading.value = false;
    specialProjectTable.value = res.rows || [];
  });
  getPersonnelList();
  //  仅施工标段 和 建设单位
  if (type === 'CONSTRUCTION_COMPANY' || type == 'CONSTRUCTION') {
    educationLoading.value = true;
    // 获取教育培训
    bscEducationTrainPage({ orgId: orgId, projectId: projectId }).then((res) => {
      educationLoading.value = false;
      educationTable.value = res.rows || [];
    });
  }
  // obtainGetConstructionDetailFunc();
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
    orgId: orgId,
    projectId: projectId,
  };
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan(obj);
    emergencyResponseTable.value = res.rows;
  });
};

const objectiveFormRef = ref();
function submitForm(typeSubm) {
  //提交
  objectiveFormRef.value?.validate((valid) => {
    if (valid) {
      // submitLoading.value = true;
      let params = {
        ...formInfo.value,
        projectId: projectId,
        orgId: orgId,
      };
      if (typeSubm == 'save') {
        params.status = 'TO_BE_SUBMITTED'; //待提交
      }
      if (typeSubm == 'saveAndAudit') {
        params.status = 'IN_REVIEW'; //审核中
      }
      editTarget(params);
    }
  });
}

const editTarget = (params) => {
  targetEdit(params).then(() => {
    ElMessage.success('操作成功！');
    disableType.value = true;
    objectiveDetail();
  });
};

const handleDetails = (typeParameter) => {
  // 详情preparationPlan
  if (typeParameter == 'second') {
    router.push({
      name: 'PREPARATIONPLAN',
      query: {
        type: 'second', //专项施工方案编制计划',
      },
    });
  } else if (typeParameter == 'emergencyDrill') {
    router.push({
      name: 'EMERGENCYDRILL',
    });
  } else {
    router.push({
      name: 'SAFETY_EDUCATION_PAGE',
    });
    // ElMessage({
    //   message: '暂未对接跳转',
    //   type: 'warning',
    // });
  }
};
// 获取简介
// const obtainGetConstructionDetailFunc = () => {
//   obtainGetConstructionDetail(orgId).then((res) => {
//     formInfo.value.projectIntro = res.intro; //项目简介
//     formInfo.value.projectSafeTarget = res.safetyManage; //项目安全管理目标
//   });
// };
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog([formInfo.value]);
};
const callback = () => {
  return [formInfo.value.id];
};
onMounted(() => {
  // obtainGetConstructionDetailFunc();
  objectiveDetail();
});
</script>

<style lang="scss" scoped>
.divider-full-width {
  margin: 0 -10px; // 抵消父元素的左右内边距
  position: relative;
  left: -10px;
  width: calc(100% + 40px); // 左右各扩展10px
  margin-bottom: 12px;
}
</style>
