<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 岗前教育 人员档案专用 -->
    <div class="pb-4">
      <el-button :disabled="selectionList?.length != 1" type="primary" plain @click="customExport">自定义导出</el-button>
    </div>
    <el-table v-loading="eduTableLoading" :data="eduTable" style="flex: 1" row-key="id" class="w-full" @selection-change="planningSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" />
      <el-table-column align="center" label="标段号" prop="orgCode" />
      <el-table-column align="center" label="建卡日期" prop="filingDate">
        <template #default="{ row }">
          {{ !row.filingDate ? '-' : dayjs(row.filingDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="得分" prop="score" />
      <el-table-column align="center" label="项目部意见" prop="opinion">
        <template #default="{ row }">
          {{ !row.opinion ? '不同意上岗' : '同意上岗' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="总学时" prop="totalPeriod" />
      <el-table-column align="center" label="考核人" prop="fullName" />
      <el-table-column align="center" label="考核日期" prop="checkDate">
        <template #default="{ row }">
          {{ !row.checkDate ? '-' : dayjs(row.checkDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="eduDrawerVisible(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 自定义导出 菜单的id跟自定义导出有关，因为自定义导出挂到了人员管理上面，所以只能写死参数 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'PREJOB_EDUCATION'" :customMenuId="'0a66ac0711a1f5af4f8d5ba52074c121'" />

    <!-- 详情抽屉 -->
    <DrawerDialog v-model="drawerVisible" header-class="personnelheader" :show-close="false">
      <template #header>
        <div class="title cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8" class="">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
        </div>
      </template>
      <!-- 岗前教育 -->
      <PersonnelEducation :fatherPersonnelId="rowPersonnelId"></PersonnelEducation>
    </DrawerDialog>
  </div>
</template>

<script lang="ts" setup>
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import { queryPrejobEducationList } from '@/data/ManMachineManage/personnelFile';

import { ref, onMounted, computed, provide, type Ref } from 'vue';
import dayjs from 'dayjs';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import PersonnelEducation from './PersonnelEducation.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';

const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const selectionList: Ref<unknown[]> = ref([]);
const planningSelectionChange = (selection: unknown[]) => {
  selectionList.value = selection;
};
// 自定义导出
const customExportDialogRef = ref<InstanceType<typeof customExportDialog> | null>(null);
const customExport = () => {
  customExportDialogRef.value?.showDialog(selectionList.value);
};

// 详情抽屉相关
const textType = ref('');
const drawerVisible = ref(false);
const rowPersonnelId = ref('');
const eduDrawerVisible = (row: { personId: string }) => {
  textType.value = 'details';
  rowPersonnelId.value = row.personId;
  drawerVisible.value = true;
};
const handleClose = () => {
  drawerVisible.value = false;
};
provide('textType', textType);

// 查询人员岗前教育数据 -
const personnelId = computed(() => props.fatherPersonnelId);
const eduTableLoading = ref(false);
const eduTable: Ref<unknown[]> = ref([]);
const queryPrejobEducationListFunc = async () => {
  try {
    eduTableLoading.value = true;
    const resp = (await queryPrejobEducationList(personnelId.value as string)) as { code?: number; data?: unknown[] };
    if (resp?.code === 200) {
      eduTable.value = resp?.data || [];
    }
  } catch (error) {
    console.log(error);
  } finally {
    eduTableLoading.value = false;
  }
};

onMounted(() => {
  // 获取列表
  queryPrejobEducationListFunc();
});
</script>

<style lang="scss" scoped></style>
