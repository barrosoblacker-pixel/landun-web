<template>
  <!-- 接地电阻检测详情 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" @close="closeDrawer" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar>
        <el-form v-loading="addLoading" ref="electricCheckFormRef" :model="form" class="px-40">
          <el-row :gutter="40">
            <el-col :span="8">
              <el-form-item label="项目名称：" prop="checkArea">{{ form.projectName ? form.projectName : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="标段号：" prop="code">{{ form.orgCode ? form.orgCode : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="接地类别：" prop="resistanceType">
                {{ ResistanceTypeOptions.find((option) => option.value === form.resistanceType)?.label }}
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="8">
              <el-form-item label="仪表型号：" prop="instrumentCode">{{ form.instrumentCode }}</el-form-item>
            </el-col>
            <template v-if="form?.resistanceType == 'REPEATED_GROUNDING'">
              <el-col :span="8">
                <el-form-item label="电箱编号：" prop="electricBoxCode">{{ form.electricBoxCode ? form.electricBoxCode : '-' }}</el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="网格区域：" prop="gridName">{{ form.gridName ?? '-' }}</el-form-item>
              </el-col>
            </template>
            <template v-if="form?.resistanceType === 'LIGHTNING_GROUNDING'">
              <el-col :span="8">
                <el-form-item label="区域位置：" prop="regionalLocation">{{ form.areaLocation ? form.areaLocation : '-' }}</el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="检测日期：" prop="checkDate">{{ form.checkDate }}</el-form-item>
              </el-col>
            </template>
            <template v-if="form?.resistanceType === 'WORKING_GROUNDING'">
              <el-col :span="8">
                <el-form-item label="电源位置和编号：" prop="electricityAreaCode">
                  {{ form.electricityPosition ? form.electricityPosition : '-' }}
                </el-form-item>
                <!-- <el-form-item label="电源位置：" prop="electricityPosition">{{
                  form.electricityPosition ? form.electricityPosition : '-'
                }}</el-form-item> -->
              </el-col>
            </template>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="8" v-if="form?.resistanceType !== 'LIGHTNING_GROUNDING'">
              <el-form-item label="检测日期：" prop="checkDate">{{ form.checkDate }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="检测人：" prop="checkPeople">{{ form?.checkPeople ?? '-' }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="检测内容：" prop="contents" style="display: block">
                <el-table class="pt-4" :data="form.contents">
                  <el-table-column label="序号" align="center" width="60" type="index" />
                  <el-table-column label="检测部位" align="center" prop="checkName" min-width="100" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.checkName ? scope.row.checkName : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="规定电阻值（Ω）" align="center" prop="appointResistance" min-width="100" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.appointResistance ? scope.row.appointResistance : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="实测电阻值（Ω）" align="center" prop="actualResistance" min-width="100" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.actualResistance ? scope.row.actualResistance : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="检测结果" align="center" prop="checkResult" min-width="120">
                    <template #default="scope">
                      <el-radio-group disabled v-model="scope.row.checkResult">
                        <el-radio value="1">合格</el-radio>
                        <el-radio value="0">不合格</el-radio>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                  <el-table-column label="整改措施及意见" align="center" prop="idea" min-width="150" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.idea ? scope.row.idea : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="备注" align="center" prop="remark" min-width="150" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.remark ? scope.row.remark : '-' }}</span>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="24">
              <el-form-item label="备注：" prop="content">
                <div class="auto-wrap-text">
                  {{ form.remark ? form.remark : '-' }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { computed, ref } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
import dayjs from 'dayjs';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { detailGroundingDetection } from '@/data/temporaryElectricityUse/groundingResistance/groundingResistance';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useGridOptions } from '@/composables/options/useGridOptions.js';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList } = storeToRefs(useSectionStore());
const initFormData = {
  id: '',
  electricityCode: '',
  regionalLocation: '',
  resistanceType: '',
  instrumentCode: '',
  electricBoxCode: '',
  electricityAreaCode: '',
  remark: '',
  areaLocation: '',
  checkName: '',
  checkPeople: [],
  contents: [],
  actualResistance: '',
  checkDate: dayjs().format('YYYY-MM-DD'),
  selectedPersonName: '',
  insertContents: [],
  deleteContents: [],
  updateContents: [],
  gridName: '',
};
const sortList = ref([]);
const electricCheckFormRef = ref();
const selectedPersonName = ref('');
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const gridOptionParams = computed(() => ({
  orgId,
  projectId,
  orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '').filter(Boolean) : undefined,
}));
const { rawList: gridRawList, refresh: refreshGridOptions } = useGridOptions(gridOptionParams, { immediate: false });
const ResistanceTypeOptions = [
  { value: 'REPEATED_GROUNDING', label: '重复接地' },
  { value: 'LIGHTNING_GROUNDING', label: '防雷接地' },
  { value: 'WORKING_GROUNDING', label: '工作接地' },
];
// 验收内容
const electricCheckContentList = ref([]);

function openDrawer(row) {
  drawerVisible.value = true;
  if (row) {
    handleView(row);
  }
}

const handleView = (row) => {
  updateTrrLoading(async () => {
    const { data } = await detailGroundingDetection(row.id);
    Object.assign(form.value, data);
    form.value.projectName = row.projectName;
    form.value.orgCode = row.orgCode;
    electricCheckContentList.value = data.contentVo;
    const type = ResistanceTypeOptions.find((option) => option.value === form.value.resistanceType)?.value;
    // 重复接地类别
    if (type !== 'REPEATED_GROUNDING') return;
    getCardListData();
  });
};

const getCardListData = async () => {
  try {
    await refreshGridOptions();
    const gridData = gridRawList.value.find((item) => item.id === form.value.areaId);
    form.value.gridName = gridData?.gridName || form.value.gridName || '';
  } catch (error) {
    console.log(error);
  }
};

/** 表单重置 */
const reset = () => {
  selectedPersonName.value = '';
  form.value = { ...initFormData };
  electricCheckFormRef.value?.resetFields();
  electricCheckContentList.value = [];
  sortList.value = [];
};

const closeDrawer = () => {
  reset();
  drawerVisible.value = false;
};

defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-form-item__content) {
  color: #606266 !important;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
:deep(.el-drawer__header) {
  margin-bottom: 26px !important;
}
</style>
