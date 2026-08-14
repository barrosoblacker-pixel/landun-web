<template>
  <!-- 绝缘电阻检测详情 -->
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
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="项目名称：" prop="checkArea">{{ form.projectName ? form.projectName : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="标段号：" prop="code">{{ form.orgCode ? form.orgCode : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仪表名称：" prop="ircName">
                {{ form.ircName }}
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="仪表型号：" prop="ircCode">{{ form.ircCode }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="检测日期：" prop="checkDate">{{ form.checkDate }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="检测人：" prop="selectedPersonName">{{ form.selectedPersonName }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="检查内容：" prop="contents" style="display: block">
                <el-table class="pt-4" :data="form.contents">
                  <el-table-column label="序号" align="center" width="60" type="index" min-width="150" show-overflow-tooltip />
                  <el-table-column label="设备名称" align="center" prop="equipmentName" min-width="150" show-overflow-tooltip />
                  <el-table-column label="设备编号" align="center" prop="equipmentCode" min-width="150" show-overflow-tooltip />
                  <el-table-column label="AB" align="center" prop="iecAb">
                    <template #default="scope">
                      <span>{{ scope.row.iecAb ? scope.row.iecAb : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="BC" align="center" prop="iecBc">
                    <template #default="scope">
                      <span>{{ scope.row.iecBc ? scope.row.iecBc : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="CA" align="center" prop="iecCa">
                    <template #default="scope">
                      <span>{{ scope.row.iecCa ? scope.row.iecCa : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="BO" align="center" prop="iecBo">
                    <template #default="scope">
                      <span>{{ scope.row.iecBo ? scope.row.iecBo : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="CO" align="center" prop="iecCo">
                    <template #default="scope">
                      <span>{{ scope.row.iecCo ? scope.row.iecCo : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="A地" align="center" prop="iecAPlace">
                    <template #default="scope">
                      <span>{{ scope.row.iecAPlace ? scope.row.iecAPlace : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="B地" align="center" prop="iecBPlace">
                    <template #default="scope">
                      <span>{{ scope.row.iecBPlace ? scope.row.iecBPlace : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="C地" align="center" prop="iecCPlace">
                    <template #default="scope">
                      <span>{{ scope.row.iecCPlace ? scope.row.iecCPlace : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="测试结果" align="center" prop="checkResult" min-width="160">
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
              <el-form-item label="问题及处理意见：" prop="idea">
                <div class="auto-wrap-text">{{ form.idea ? form.idea : '-' }}</div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="备注：" prop="remark">
                <div class="auto-wrap-text">{{ form.remark ? form.remark : '-' }}</div>
              </el-form-item>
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
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { detailIrcResults } from '@/data/temporaryElectricityUse/insulationResistance/insulationResistance';
const initFormData = {
  id: '',
  selectedPersonName: '',
  ircName: '',
  ircCode: '',
  insertContents: [],
  deleteContents: [],
  updateContents: [],
  checkDate: '',
};
const sortList = ref([]);
const electricCheckFormRef = ref();
const form = ref({ ...initFormData });
const drawerVisible = ref(false);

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
    const { data } = await detailIrcResults(row.id);
    Object.assign(form.value, data);
    form.value.projectName = row.projectName;
    form.value.orgCode = row.orgCode;
    if (data.checkPeople && Array.isArray(data.checkPeople)) {
      const [x] = data.checkPeople;
      form.value.selectedPersonName = x.name;
    } else {
      form.value.selectedPersonName = data.checkPeople;
    }
    electricCheckContentList.value = data.contentVo;
  });
};

/** 表单重置 */
const reset = () => {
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
