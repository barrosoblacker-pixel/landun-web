<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 演练计划 -->
    <SearchForm
      :form-config="formConfig"
      @search="handleSearch"
      placeholder="计划名称"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'systemCenter:drillPlanAddOrEdit'" type="primary" v-show="sectionInfo.isOwnSection" @click="showDrillDialog('add')"
            >新增计划</el-button
          >
          <el-button class="batch-btn" v-permission="'systemCenter:drillPlanExport'" type="primary" plain @click="exportExcel">台账导出</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'years', order: 'ascending' }"
      :data="tableData"
      v-loading="loading">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="100"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="100"
        show-overflow-tooltip
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="年度" align="left" prop="year" :width="colWidths.year" min-width="100"> </el-table-column>
      <el-table-column label="计划名称" show-overflow-tooltip align="left" prop="name" :width="colWidths.name" min-width="150"> </el-table-column>
      <el-table-column label="演练方式" align="left" prop="method" :width="colWidths.method" min-width="120" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.methodString }}</span>
        </template>
      </el-table-column>
      <el-table-column label="演练日期" align="left" prop="time" :width="colWidths.time" min-width="120"> </el-table-column>
      <el-table-column label="创建人" align="left" prop="createBy" :width="colWidths.createBy" min-width="120">
        <template #default="{ row }">
          {{ row.createBy.name }}
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="left" prop="createTime" sortable="createTime" :width="colWidths.createTime" min-width="100">
      </el-table-column>
      <el-table-column label="备注" align="left" prop="remark" :width="colWidths.remark" min-width="150" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.remark ? scope.row.remark : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button
              link
              type="primary"
              v-permission="'systemCenter:drillPlanAddOrEdit'"
              v-show="sectionInfo.isOwnSection"
              @click="showDrillDialog('edit', row)"
              >编辑</el-button
            >
            <el-button link type="primary" v-permission="'systemCenter:drillPlanDetail'" @click="showDrillDialog('detail', row)">详情</el-button>
            <el-button
              link
              type="danger"
              v-permission="'systemCenter:drillPlanDelete'"
              v-show="sectionInfo.isOwnSection"
              @click="deleteDangerFunc(row)"
              >删除</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getPersonnelList()"
      v-show="totals > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals">
    </BasePagination>
    <!-- 新增 编辑 详情 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="titleMap[dialogType]"
      v-model="dialogVisible"
      destroy-on-close
      append-to-body
      width="700px"
      @close="dialogClosed">
      <div v-loading="addLoading">
        <div v-if="dialogType == 'detail'" class="h-500px">
          <el-row :gutter="20">
            <el-col class="mb-4" :span="12">演练日期：{{ formDrill.time }} </el-col>
            <!-- <el-col class="mb-4" :span="12">年度：{{ formDrill.year }} </el-col> -->
            <el-col class="mb-4" :span="12">演练名称：{{ formDrill.name }} </el-col>
            <el-col class="mb-4" :span="12">演练方式：{{ formDrill.methodString }} </el-col>
            <el-col class="mb-4" :span="12">创建人：{{ formDrill.createBy?.name }} </el-col>
            <el-col class="mb-4" :span="24">创建时间：{{ formDrill.createTime }} </el-col>
            <el-col class="mb-4" :span="24">备注：{{ formDrill.remark }} </el-col>
          </el-row>
        </div>
        <el-form v-else ref="deptFormRef" :model="formDrill" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="演练日期" prop="time">
                <el-date-picker
                  class="!w-full"
                  :disabled-date="disableBeforeCurrentMonth"
                  v-model="formDrill.time"
                  value-format="YYYY-MM"
                  type="month"
                  placeholder="请选择" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="演练名称" prop="name">
                <el-input v-model="formDrill.name" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="演练方式" prop="method">
                <el-select multiple clearable v-model="formDrill.method" placeholder="请选择">
                  <el-option v-for="item in methodList" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input type="textarea" :rows="5" v-model="formDrill.remark" maxlength="800" :show-word-limit="true" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div style="text-align: center; margin-bottom: 20px" v-if="dialogType != 'detail'">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :disabled="addLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { dictList } from '@/data/commonApi/index';
import { ref, reactive, onMounted, inject, watch, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { download } from '@/utils/utils';
import dayjs from 'dayjs';
import { addDrillPlan, getBscEmergencyPlan, detaDrillPlan, editDrillPlan, deleteDrillPlan } from '@/data/EmergencyResources/drillPlan';
import { useLoading } from '@/composables/useLoading';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { userIdentity } = storeToRefs(useUserStore());
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateDrillLoading } = useLoading();
const TABLE_CONFIG_CODE = 'DRILL_PLAN_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const methodList = ref([]);

const formConfig = reactive([
  { label: '计划名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '演练方式',
    key: 'method',
    type: 'select',
    props: { multiple: true },
    options: computed(() => methodList.value),
  },
  {
    label: '演练日期',
    key: 'outCreateTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'monthrange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM' },
  },
]);
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
const dictListFunc = async () => {
  const res = await dictList({ dictCode: 'drill_method' });
  methodList.value = res.data.map((item) => ({ label: item.name, value: item.code }));
};
// 排序
const sortChange = (data) => {
  exportParams.value.sort = SORT_MAP[data.order];
  getPersonnelList();
};
const handleSearch = (params) => {
  let { sort, orgIds, orgId, projectId } = exportParams.value;
  exportParams.value = { sort, ...params, orgIds, orgId, projectId };
  exportParams.value.startTime = params.outCreateTime ? params.outCreateTime[0] : null;
  exportParams.value.endTime = params.outCreateTime ? params.outCreateTime[1] : null;
  delete exportParams.value.outCreateTime;
  getPersonnelList();
};
//搜索字段
const exportParams = ref({
  orgIds: [],
  orgId: userIdentity.value.orgId,
  projectId: userIdentity.value.projectId,
});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableData = ref([]);
const totals = ref(0);
const getPersonnelList = () => {
  const params = {
    ...exportParams.value,
    ...paginationParams.value,
  };
  params.orgIds = orgList.value.map((item) => item.id);
  if (params.orgIds.length > 0) {
    delete params.orgId;
  }
  params.method = params.method?.join(',') || '';
  wrapLoading(async () => {
    const res = await getBscEmergencyPlan(params);
    tableData.value = res.rows;
    totals.value = res.total;
  });
};
const exportExcel = async () => {
  await download('/system/bscEmergencyPlan/export', { ...exportParams.value, ids: selectedUsers.value.map((item) => item.id) });
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteDrillPlan(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功');
      getPersonnelList();
    });
  });
};
const dialogVisible = ref(false);
const dialogType = ref('');
const titleMap = {
  edit: '编辑演练计划',
  add: '新增演练计划',
  detail: '详情',
};
const deptFormRef = ref(null);
const formDrill = ref({});
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  method: [{ required: true, message: '请选择演练方式', trigger: 'change' }],
  time: [{ required: true, message: '请选择演练日期', trigger: 'change' }],
};
// 清空弹框数据
const dialogClosed = () => {
  dialogVisible.value = false;
  formDrill.value = {};
};
const showDrillDialog = (type, row) => {
  dialogType.value = type;
  if (type == 'detail' || type == 'edit') {
    updateDrillLoading(async () => {
      await detaDrillPlan({ id: row.id }).then((res) => {
        formDrill.value = res.data;
        formDrill.value.method = formDrill.value.method?.split(',') || [];
      });
    });
  }
  dialogVisible.value = true;
};
// 禁用当前年月之前的月份（使用dayjs）
const disableBeforeCurrentMonth = (date) => {
  // 获取当前年月的第一天
  const currentMonthFirstDay = dayjs().startOf('month').toDate();

  // 日期小于当前年月的第一天则禁用
  return dayjs(date).isBefore(currentMonthFirstDay);
};
const submitForm = () => {
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      formDrill.value.projectId = userIdentity.value.projectId;
      formDrill.value.orgId = userIdentity.value.orgId;
      formDrill.value.method = formDrill.value.method?.join(',') || '';
      updateDrillLoading(async () => {
        if (formDrill.value.id) {
          await editDrillPlan({ ...formDrill.value }).then(() => {
            ElMessage.success('操作成功');
            dialogClosed();
            getPersonnelList();
          });
        } else {
          await addDrillPlan({ ...formDrill.value }).then(() => {
            ElMessage.success('操作成功');
            dialogClosed();
            getPersonnelList();
          });
        }
      });
    }
  });
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getPersonnelList();
  },
  { deep: true }
);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  dictListFunc();
  getPersonnelList();
});
</script>

<style lang="scss" scoped>
.el-overlay.is-message-box .el-overlay-message-box {
  padding: 0px !important;
}
</style>
