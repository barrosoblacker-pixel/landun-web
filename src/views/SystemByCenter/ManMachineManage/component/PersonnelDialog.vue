<template>
  <DrawerDialog :before-close="handleBeforeClose" v-model="drawerVisible" header-class="personnelheader" :show-close="false">
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8" class="">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
      </div>
    </template>
    <el-row class="h-full">
      <el-col :span="3" class="h-full">
        <div class="w-[100%] h-full">
          <el-menu :default-active="selectValue" @select="handleSelect">
            <el-menu-item :index="item.value" v-for="(item, index) in PersonnelEnum" :key="item.value" :disabled="index != 0 && personnelId == ''">
              {{ item.label }}
            </el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col :span="21" class="pl-[20px]">
        <!-- 人员信息 -->
        <PersonnelInformation v-if="selectValue === '0'" @personnelId="gopersonnelIdFunc" :fatherPersonnelId="personnelId"></PersonnelInformation>
        <!--施工队伍班组信息  -->
        <PersonnelConstruction v-if="selectValue === '1'" :fatherPersonnelId="personnelId"></PersonnelConstruction>
        <!-- 持证信息 -->
        <PersonnelCertificateInformation v-if="selectValue === '2'" :fatherPersonnelId="personnelId"></PersonnelCertificateInformation>
        <!-- 工种交底 -->
        <PersonnelWorkDisclosure v-if="selectValue === '3'" :fatherPersonnelId="personnelId"></PersonnelWorkDisclosure>
        <!-- 岗前教育 -->
        <PersonnelEducation v-if="selectValue === '4'" :fatherPersonnelId="personnelId" :fatherPersonnelInTime="personnelInTime"></PersonnelEducation>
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
  </DrawerDialog>
</template>

<script setup>
import { ref, provide } from 'vue';
import PersonnelEntryOrExitLog from './PersonnelEntryOrExitLog.vue';
import PersonnelOtherAttachment from './PersonnelOtherAttachment.vue';
import PersonnelSalaryCard from './PersonnelSalaryCard.vue';
import PersonnelExaminationReport from './PersonnelExaminationReport.vue';
import PersonnelContractInformation from './PersonnelContractInformation.vue';
import PersonnelSafetyDutyBook from './PersonnelSafetyDutyBook.vue';
import PersonnelRiskInformation from './PersonnelRiskInformation.vue';
import PersonnelGoods from './PersonnelGoods.vue';
import PersonnelEducation from './PersonnelEducation.vue';
import PersonnelWorkDisclosure from './PersonnelWorkDisclosure.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import PersonnelCertificateInformation from './PersonnelCertificateInformation.vue';
import PersonnelConstruction from './PersonnelConstruction.vue';
import PersonnelInformation from './PersonnelInformation.vue';
import { PersonnelEnum } from './PersonnelEnum';
// import { Back } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const emit = defineEmits(['obtainList']);
const textType = ref(''); //编辑or新增editor/details

// const textValue = {
//   editor: '编辑',
//   add: '新增',
// };
const personnelId = ref(''); //人员ID
const personnelInTime = ref(0); //人员进场时间戳
const drawerVisible = ref(false);
const handleDrawerVisible = (row, type, activeTab = '0') => {
  selectValue.value = activeTab;
  personnelId.value = '';
  if (type != 'add') {
    personnelId.value = row?.id || '';
    // 转换为时间戳
    personnelInTime.value = Number(row?.inTime) || 0;
  }

  textType.value = type ? type : '';
  drawerVisible.value = true;
};

provide('textType', textType);
const handleBeforeClose = (done) => {
  // 刷新列表等关闭后需要执行的操作
  emit('obtainList');
  // 确认关闭
  done();
};

const handleClose = () => {
  drawerVisible.value = false;
  // 刷新列表
  emit('obtainList');
};
// 赋值人员ID
const gopersonnelIdFunc = (val) => {
  personnelId.value = val;
};
// 选中的菜单
const selectValue = ref('0');
const handleSelect = (item) => {
  selectValue.value = item;
};

defineExpose({
  handleDrawerVisible,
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
</style>
