<template>
  <!-- 接地电工巡查详情 -->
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
            <el-col :span="8">
              <el-form-item label="项目名称：" prop="checkArea">{{ form.projectName ? form.projectName : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="标段号：" prop="code">{{ form.orgCode ? form.orgCode : '-' }}</el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="巡查日期：" prop="patrolDate">
                {{ form.patrolDate }}
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="8">
              <el-form-item label="巡查人：" prop="patrolPeople">{{ form.patrolPeople }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="巡查内容：" prop="contents" style="display: block">
                <el-table class="pt-4" :data="form.contents">
                  <el-table-column label="序号" align="center" width="60" type="index" />
                  <el-table-column label="项目" align="center" prop="patrolName" min-width="150" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.patrolName ? scope.row.patrolName : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="巡查内容" align="center" prop="patrolContent" min-width="200" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.patrolContent ? scope.row.patrolContent : '-' }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="发现隐患" align="center" prop="patrolResult" min-width="100" show-overflow-tooltip>
                    <template #default="scope">
                      <el-radio-group disabled v-model="scope.row.patrolResult" @change="() => handleCheckResultChange(scope.row)">
                        <el-radio value="1">有</el-radio>
                        <el-radio value="0">无</el-radio>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                  <el-table-column label="隐患描述" align="center" prop="description" min-width="150" show-overflow-tooltip>
                    <template #default="scope">
                      <span>{{ scope.row.description ? scope.row.description : '-' }}</span>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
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
import { ref } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { detailElecInspection } from '@/data/temporaryElectricityUse/electricianPatrols/electricianPatrols';
const initFormData = {
  id: '',
  patrolPeople: null,
  patrolDate: dayjs().format('YYYY-MM-DD'),
  selectedPersonName: '',
  insertContents: [],
  deleteContents: [],
  updateContents: [],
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
    const { data } = await detailElecInspection(row.id);
    Object.assign(form.value, data);
    const getName = JSON.parse(data.patrolPeople);
    form.value.patrolPeople = getName.map((item) => item.name).join(',');
    form.value.orgCode = row.orgCode;
    form.value.projectName = row.projectName;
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
