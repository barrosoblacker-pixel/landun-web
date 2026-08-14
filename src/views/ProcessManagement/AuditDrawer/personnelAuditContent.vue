<template>
  <!-- 人员审核内容 -->
  <el-row class="h-full">
    <el-col :span="3" class="h-full">
      <div class="w-[100%] h-full">
        <el-menu :default-active="selectValue" @select="handleSelect">
          <el-menu-item :index="item.value" v-for="(item, index) in PersonnelEnum" :key="item.value" :disabled="index != 0 && !personnelId">
            {{ item.label }}
          </el-menu-item>
        </el-menu>
      </div>
    </el-col>
    <el-col :span="21" class="pl-[20px]">
      <!-- 人员信息 -->
      <PersonnelInformation v-if="selectValue === '0'" :fatherPersonnelId="personnelId"></PersonnelInformation>
      <!--施工队伍班组信息  -->
      <PersonnelConstruction v-if="selectValue === '1'" :fatherPersonnelId="personnelId"></PersonnelConstruction>
      <!-- 持证信息 -->
      <PersonnelCertificateInformation v-if="selectValue === '2'" :fatherPersonnelId="personnelId"></PersonnelCertificateInformation>
      <!-- 工种交底 -->
      <PersonnelWorkDisclosure v-if="selectValue === '3'" :fatherPersonnelId="personnelId"></PersonnelWorkDisclosure>
      <!-- 岗前教育 -->
      <PersonnelEducation v-if="selectValue === '4'" :fatherPersonnelId="personnelId"></PersonnelEducation>
      <!-- 物品发放记录 -->
      <PersonnelGoods v-if="selectValue === '5'" :fatherPersonnelId="personnelId"></PersonnelGoods>
      <!-- 风险告知书 -->
      <PersonnelRiskInformation v-if="selectValue === '6'" :fatherPersonnelId="personnelId"></PersonnelRiskInformation>
      <!-- 安全生产责任书 -->
      <PersonnelSafetyDutyBook v-if="selectValue === '7'" :fatherPersonnelId="personnelId"></PersonnelSafetyDutyBook>
      <!-- 合同信息 -->
      <PersonnelContractInformation v-if="selectValue === '8'" :fatherPersonnelId="personnelId"></PersonnelContractInformation>
      <!-- 体检报告 -->
      <PersonnelExaminationReport v-if="selectValue === '9'" :fatherPersonnelId="personnelId"></PersonnelExaminationReport>
      <!-- 工资卡信息 -->
      <PersonnelSalaryCard v-if="selectValue === '10'" :fatherPersonnelId="personnelId"></PersonnelSalaryCard>
      <!-- 其他附件 -->
      <PersonnelOtherAttachment v-if="selectValue === '11'" :fatherPersonnelId="personnelId"></PersonnelOtherAttachment>
      <!-- 进/退场记录  -->
      <PersonnelEntryOrExitLog v-if="selectValue === '12'" :fatherPersonnelId="personnelId"></PersonnelEntryOrExitLog>
    </el-col>
  </el-row>
</template>

<script setup>
import { ref, onMounted, provide } from 'vue';
import PersonnelInformation from '@/views/SystemByCenter/ManMachineManage/component/PersonnelInformation.vue';
import PersonnelConstruction from '@/views/SystemByCenter/ManMachineManage/component/PersonnelConstruction.vue';
import PersonnelCertificateInformation from '@/views/SystemByCenter/ManMachineManage/component/PersonnelCertificateInformation.vue';
import PersonnelWorkDisclosure from '@/views/SystemByCenter/ManMachineManage/component/PersonnelWorkDisclosure.vue';
import PersonnelEducation from '@/views/SystemByCenter/ManMachineManage/component/PersonnelEducation.vue';
import PersonnelContractInformation from '@/views/SystemByCenter/ManMachineManage/component/PersonnelContractInformation.vue';
import PersonnelExaminationReport from '@/views/SystemByCenter/ManMachineManage/component/PersonnelExaminationReport.vue';
import PersonnelGoods from '@/views/SystemByCenter/ManMachineManage/component/PersonnelGoods.vue';
import PersonnelSafetyDutyBook from '@/views/SystemByCenter/ManMachineManage/component/PersonnelSafetyDutyBook.vue';
import PersonnelRiskInformation from '@/views/SystemByCenter/ManMachineManage/component/PersonnelRiskInformation.vue';
import PersonnelSalaryCard from '@/views/SystemByCenter/ManMachineManage/component/PersonnelSalaryCard.vue';
import PersonnelOtherAttachment from '@/views/SystemByCenter/ManMachineManage/component/PersonnelOtherAttachment.vue';
import PersonnelEntryOrExitLog from '@/views/SystemByCenter/ManMachineManage/component/PersonnelEntryOrExitLog.vue';

import { PersonnelEnum } from '@/views/SystemByCenter/ManMachineManage/component/PersonnelEnum.js';
defineProps({
  personnelId: {
    type: String,
    default: '',
  },
});
// 选中的菜单
const selectValue = ref('0');
const handleSelect = (item) => {
  selectValue.value = item;
};
const textType = ref('details');

provide('textType', textType);
onMounted(() => {
  selectValue.value = '0';
});
</script>

<style lang="scss" scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
        background-color: var(--el-color-primary-light-9);
      } */
}
.el-menu {
  border-radius: 10px;
  height: 100%;
  background-color: #f6f6f6;
  border-right: 0px;
}
:global(.personnelheader.el-drawer__header) {
  margin-bottom: 0 !important;
}

:global(.personnelClass .idCardBox) {
  margin-left: 200px;
}
</style>
