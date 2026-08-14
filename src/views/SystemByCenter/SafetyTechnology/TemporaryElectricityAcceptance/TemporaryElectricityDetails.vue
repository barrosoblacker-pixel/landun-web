<template>
  <!-- 临时用电验收详情 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar>
        <el-form v-loading="addLoading" ref="electricCheckFormRef" :model="form" class="px-40">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="项目名称：" prop="checkArea">{{ form.projectName ? form.projectName : '-' }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标段号：" prop="code">{{ form.orgCode ? form.orgCode : '-' }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收类型：" prop="checkType">
                {{ AcceptanceTypeOptions.find((option) => option.value === form.checkType)?.label }}
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="电源类型：" prop="powerSupplyType">
                {{ PowerTypeOptions.find((option) => option.value === form.powerSupplyType)?.label }}
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收区域或对象：" prop="checkArea">{{ form.checkArea ? form.checkArea : '-' }}</el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.checkType === 'TEMPORARY_POWER'">
              <el-form-item label="总配电箱编号：" prop="code">{{ form.code }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12" v-if="form.checkType === 'TEMPORARY_POWER'">
              <el-form-item label="分配电箱数：" prop="electricBoxNumber">{{ form.electricBoxNumber }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="验收内容：" prop="contents" style="display: block">
                <el-table class="pt-4" :data="electricCheckContentList">
                  <el-table-column label="序号" width="55" align="center" type="index" />
                  <el-table-column label="验收项目" align="center" prop="checkName" min-width="150" />
                  <el-table-column label="验收内容" prop="content" min-width="300" />
                  <el-table-column label="验收结果" align="center" prop="checkResult" min-width="100">
                    <template #default="scope">
                      <el-radio-group disabled v-model="scope.row.checkResult">
                        <el-radio value="1">合格</el-radio>
                        <el-radio value="0">不合格</el-radio>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="专项施工方案中相关要求及其他补充验收内容：">
                <div class="auto-wrap-text">
                  {{ form.supplementaryContent ? form.supplementaryContent : '-' }}
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="验收意见：" prop="checkIdea">
                <div class="auto-wrap-text">{{ form.checkIdea ? form.checkIdea : '-' }}</div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收人：" prop="checkPeople">{{ selectedPersonName ? selectedPersonName : '-' }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="验收日期：" prop="checkDate">{{ form.checkDate }}</el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { detailElectricCheck } from '@/data/temporaryElectricityUse/temporaryElectricityAcceptance/temporaryElectricityAcceptance';
const initFormData = {
  orgId: '',
  id: '',
  checkType: '',
  powerSupplyType: '',
  checkArea: '',
  code: '',
  electricBoxNumber: null,
  checkIdea: '',
  supplementaryContent: '',
  checkPeople: [],
  checkDate: dayjs().format('YYYY-MM-DD'),
  insertContents: [], //新增检查内容
  deleteContents: [], //删除检查内容
  updateContent: [], //修改检查内容
};
const sortList = ref([]);
const electricCheckFormRef = ref();
const selectedPersonName = ref('');
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const AcceptanceTypeOptions = [
  { value: 'TEMPORARY_POWER', label: '临时用电验收' },
  { value: 'POWER_SUPPLY', label: '供配电验收' },
];

const PowerTypeOptions = [
  {
    value: 'EXTERNAL_POWER',
    label: '外电',
  },
  {
    value: 'TRANSFORMER',
    label: '变压器',
  },
  {
    value: 'GENERATOR',
    label: '发电机',
  },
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
    const { data } = await detailElectricCheck(row.id);
    Object.assign(form.value, data);
    form.value.checkId = row.id;
    if (data.checkPeople) {
      const [x] = data.checkPeople;
      selectedPersonName.value = x.name;
    }
    electricCheckContentList.value = data.contentVo;
  });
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
:deep(.el-table .el-table__inner-wrapper .el-table__header .el-table__cell) {
  text-align: center;
}
</style>
