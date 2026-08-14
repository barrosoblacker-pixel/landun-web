<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <el-tabs v-model="activeName" @tab-change="tabChange">
      <div style="margin-right: 10px; box-sizing: border-box; height: 52vh">
        <el-tab-pane v-for="pane in tabPanes" :key="pane.name" :label="pane.label" :name="pane.name"> </el-tab-pane>
        <component ref="componentRef" :is="componentName" :activeName="activeName" :fatherPersonnelId="peopleIdNo"></component>
      </div>
    </el-tabs>
  </div>
</template>
<script setup>
import { provide, ref, markRaw } from 'vue';
import PersonnelConstruction from '../../PersonnelConstruction.vue'; //施工队伍（班组）信息
import PersonnelCertificateInformation from '../../PersonnelCertificateInformation.vue'; //持证信息
import PersonnelWorkDisclosure from '../../PersonnelWorkDisclosure.vue'; //工种交底
import PersonnelGoods from '../../PersonnelGoods.vue'; //物品发放
import PersonnelRiskInformation from '../../PersonnelRiskInformation.vue'; //风险告知书
import PersonnelSafetyDutyBook from '../../PersonnelSafetyDutyBook.vue'; //安全生产责任书
import PersonnelContractInformation from '../../PersonnelContractInformation.vue'; //合同信息
import PersonnelExaminationReport from '../../PersonnelExaminationReport.vue'; //体检报告
import PersonnelSalaryCard from '../../PersonnelSalaryCard.vue'; //工资卡信息
import PersonnelOtherAttachment from '../../PersonnelOtherAttachment.vue'; //其他附件
import PersonneIdentityPhoto from '../../PersonneIdentityPhoto.vue'; // 身份证照片
import PersonnelUrgentContact from '../../PersonnelUrgentContact.vue'; // 紧急联系人
// import PersonnelEducation from '../../PersonnelEducation.vue'; //岗前教育
import PersonnelEducation from '../../PersonnelEducationList.vue'; //岗前教育
import { getDeviceDocumentService } from '@/data/ManMachineManage/deviceManage';
const textType = ref('archives');
provide('textType', textType);
defineProps({
  peopleIdNo: {
    type: String,
    default: null,
  },
});

const tabPanes = [
  { name: 'personnelConstruction', label: '作业信息' },
  { name: 'personnelCertificateInformation', label: '持证信息' },
  { name: 'personnelWorkDisclosure', label: '工种交底' },
  { name: 'personnelEducation', label: '岗前教育' },
  { name: 'personnelGoods', label: '劳保防护用品' },
  { name: 'personnelRiskInformation', label: '风险告知书' },
  { name: 'personnelSafetyDutyBook', label: '安全生产责任书' },
  { name: 'personnelContractInformation', label: '合同信息' },
  { name: 'personnelExaminationReport', label: '体检报告' },
  { name: 'personnelUrgentContact', label: '紧急联系人' },
  { name: 'personnelSalaryCard', label: '工资卡信息' },
  { name: 'personneIdentityPhoto', label: '身份证照片' },
  { name: 'personnelOtherAttachment', label: '其他附件' },
];

const fileData = ref([]);
const activeName = ref('personnelConstruction');
function getDeviceFile() {
  getDeviceDocumentService({ code: peopleIdNo.value }).then((res) => {
    fileData.value = res?.data || [];
  });
}

// 初始化组件数据
function initComponentData() {
  getDeviceFile();
}

const componentName = ref(markRaw(PersonnelConstruction));
function tabChange(tabName) {
  activeName.value = tabName;
  switch (tabName) {
    case 'personnelConstruction':
      componentName.value = markRaw(PersonnelConstruction);
      break;
    case 'personnelCertificateInformation':
      componentName.value = markRaw(PersonnelCertificateInformation);
      break;
    case 'personnelWorkDisclosure':
      componentName.value = markRaw(PersonnelWorkDisclosure);
      break;
    case 'personnelGoods':
      componentName.value = markRaw(PersonnelGoods);
      break;
    case 'personnelRiskInformation':
      componentName.value = markRaw(PersonnelRiskInformation);
      break;
    case 'personnelSafetyDutyBook':
      componentName.value = markRaw(PersonnelSafetyDutyBook);
      break;
    case 'personnelContractInformation':
      componentName.value = markRaw(PersonnelContractInformation);
      break;
    case 'personnelExaminationReport':
      componentName.value = markRaw(PersonnelExaminationReport);
      break;
    case 'personnelSalaryCard':
      componentName.value = markRaw(PersonnelSalaryCard);
      break;
    case 'personnelOtherAttachment':
      componentName.value = markRaw(PersonnelOtherAttachment);
      break;
    case 'personneIdentityPhoto':
      componentName.value = markRaw(PersonneIdentityPhoto);
      break;
    case 'personnelUrgentContact':
      componentName.value = markRaw(PersonnelUrgentContact);
      break;
    case 'personnelEducation':
      componentName.value = markRaw(PersonnelEducation);
      break;
    default:
      componentName.value = markRaw(PersonnelConstruction);
  }
}

defineExpose({
  initComponentData,
});
</script>
<style scoped lang="scss"></style>
