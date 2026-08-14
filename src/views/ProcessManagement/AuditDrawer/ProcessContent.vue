<template>
  <div class="w-full h-full" v-if="renderNodeType === 'default'">
    <template v-if="fileUrl">
      <PdfPreview open :url="fileUrl?.filePath" v-if="fileType(fileUrl?.filePath) !== 'docx'" />
      <OnlyOfficeEditor v-else ref="OnlyOfficeEditorRef" />
    </template>
    <el-empty v-else class="w-full h-full" />
  </div>
  <div class="w-full h-full" v-else-if="renderNodeType === 'editor'">
    <el-input type="textarea" disabled v-model="fileUrl" class="w-full h-full" />
  </div>
  <div class="w-full h-full" v-else>
    <!-- 船机设备-待审内容 -->
    <deviceAuditContent
      :deviceId="data.id"
      v-if="modeName == ApprovalFlowModuleEnum.SHIP_MACHINERY_EQUIPMENT"
      :typeId="data.nameId"
      :orgId="data.orgId"
      :projectId="data.projectId" />
    <!-- 人员-待审内容 -->
    <personnelAuditContent :personnelId="data.id" v-if="modeName == ApprovalFlowModuleEnum.STAFF_MANAGEMENT"></personnelAuditContent>
    <!-- 目标管理施工 -待审内 -->
    <objectiveAuditContent :rowData="data" v-if="modeName == ApprovalFlowModuleEnum.GOAL_MANAGEMENT && props.data.type == 'CONSTRUCTION_COMPANY'" />
    <!-- 目标管理非施工-待审 -->
    <nonObjectiveAuditContent :rowData="data" v-if="modeName == ApprovalFlowModuleEnum.GOAL_MANAGEMENT && props.data.type !== 'CONSTRUCTION_COMPANY'">
    </nonObjectiveAuditContent>
    <!-- 相关方管理 -待审 -->
    <relevantPartiesAuditContent :rowData="data" v-if="modeName == ApprovalFlowModuleEnum.STAKEHOLDER_MANAGEMENT"></relevantPartiesAuditContent>
    <!-- 项目动态 -待审 -->
    <IndustryNewsAuditContent :rowData="data" v-if="modeName == ApprovalFlowModuleEnum.PROJECT_UPDATES"></IndustryNewsAuditContent>
    <!-- 动态辨识/较大以上风险 -->
    <DynamicRiskAuditContent
      :rowData="data"
      :modeName="modeName"
      v-if="modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION || modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IMPORT" />
  </div>
</template>

<script setup>
// import { watch } from 'vue';
import IndustryNewsAuditContent from './IndustryNewsAuditContent.vue';
import OnlyOfficeEditor from '@/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue';
import DynamicRiskAuditContent from './DynamicRiskAuditContent.vue';
import PdfPreview from '@/components/biz/PdfPreview.vue';
import { ApprovalFlowModuleEnum } from '@/enums/global';
import { defile } from '@/utils/jsencrypt';
import { computed, onMounted, ref } from 'vue';
import deviceAuditContent from './deviceAuditContent.vue';
import personnelAuditContent from './personnelAuditContent.vue';
import objectiveAuditContent from './objectiveAuditContent.vue';
import nonObjectiveAuditContent from './nonObjectiveAuditContent.vue';
import relevantPartiesAuditContent from './relevantPartiesAuditContent.vue';
const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  modeName: {
    type: String,
    default: () => '',
  },
  hasError: {
    // 标记是否有错误
    type: Boolean,
    default: false,
  },
});

const OnlyOfficeEditorRef = ref(null);
// 文件预览或者文本域内容展示
const fileUrl = computed({
  get: () => {
    switch (props.modeName) {
      case ApprovalFlowModuleEnum.MANAGEMENT_SYSTEM:
        return props.data?.makeFiles?.[0];
      case ApprovalFlowModuleEnum.OPERATING_PROCEDURES:
        return props.data?.content;
      case ApprovalFlowModuleEnum.SPECIAL_CONSTRUCTION_PLAN:
        return props.data?.schemeFile;
      case ApprovalFlowModuleEnum.CONSTRUCTION_ORGANIZATION_DESIGN:
      case ApprovalFlowModuleEnum.TEMPORARY_ELECTRICITY_DESIGN:
      case ApprovalFlowModuleEnum.FIRE_PREVENTION_PLAN:
      case ApprovalFlowModuleEnum.DYNAMIC_REVIEW:
        return props.data?.files?.[0];
      case ApprovalFlowModuleEnum.SPECIAL_WORK:
        return props.data?.attachmentFile?.[0] || props.data?.wordFile?.[0];
      case ApprovalFlowModuleEnum.SPECIAL_RISK_ASSESSMENT:
        return props.data?.attachment;
      case ApprovalFlowModuleEnum.SUPERVISION_REGULATIONS:
        return props.data?.fileList?.[0];
      case ApprovalFlowModuleEnum.SPECIAL_EMERGENCY_PLAN:
        return props.data?.compileFiles?.[0];
      case ApprovalFlowModuleEnum.EMERGENCY_RESPONSE_CARD:
      case ApprovalFlowModuleEnum.COMPREHENSIVE_EMERGENCY_PLAN:
      case ApprovalFlowModuleEnum.SITE_DISPOSAL_PLAN:
        return props.data?.compileFiles?.length ? props.data?.compileFiles?.[0] : props.data?.files?.[0];
      case ApprovalFlowModuleEnum.DYNAMIC_RISK_IMPORT:
        return props.data?.sysFile || {};
      case ApprovalFlowModuleEnum.MANAGE_USER_DETAIL:
        return props.data?.[0] || {};
      default:
        return '';
    }
  },
  set: () => {},
});

// 模块对应预览内容render类型
const renderNodeType = computed(() => {
  switch (props.modeName) {
    case ApprovalFlowModuleEnum.OPERATING_PROCEDURES:
      return 'editor';
    case ApprovalFlowModuleEnum.SHIP_MACHINERY_EQUIPMENT:
    case ApprovalFlowModuleEnum.STAFF_MANAGEMENT:
    case ApprovalFlowModuleEnum.GOAL_MANAGEMENT:
    case ApprovalFlowModuleEnum.PROJECT_UPDATES:
    case ApprovalFlowModuleEnum.STAKEHOLDER_MANAGEMENT:
    case ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION:
      return 'custom';
    case ApprovalFlowModuleEnum.DYNAMIC_RISK_IMPORT:
      //根据风险类型区分审核内容
      return props.data.riskType == 0 ? 'custom' : 'default';
    case ApprovalFlowModuleEnum.MANAGE_USER_DETAIL:
      return 'default';
    default:
      return 'default';
  }
});

const fileType = (url) => {
  const type = defile(url).match(/\.([^.]*)$/)?.[1] || '';
  return (type ?? '').toLocaleLowerCase();
};

onMounted(() => {
  if (OnlyOfficeEditorRef.value) {
    OnlyOfficeEditorRef.value.initDocxConfig({ fileInfo: fileUrl.value, model: 'view' });
  }
});
// // 定义事件
// const emits = defineEmits(['update:data']);

// // 外部传递进来的数据变化
// watch(
//   [() => props.data, () => props.modeName],
//   ([newValue]) => {
//     // 如果需要，可以在这里实现更复杂的数据同步逻辑
//     if (newValue) {
//       emits('update:data', newValue);
//     }
//   },
//   { deep: true }
// );
</script>
<style scoped lang="scss">
:deep(.el-textarea) {
  .el-textarea__inner {
    height: 100%;
  }
}
</style>
