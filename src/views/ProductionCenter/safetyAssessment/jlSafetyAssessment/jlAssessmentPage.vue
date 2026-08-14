<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <!--监理页面 -->
    <SearchForm
      :formConfig="[]"
      :showSearchInput="true"
      placeholder="名称"
      title="平安工地考核"
      :customKey="'name'"
      @search="handleSearch"
      @reset="handleReset">
      <template #buttonGroup>
        <el-button class="batch-btn" type="primary" plain @click="exportList" :disabled="!selectionData?.length">台账导出</el-button>
        <el-button
          type="primary"
          v-show="sectionInfo.isOwnSection"
          @click="UnderTheEvaluation"
          v-permission="'system:constructionAssessmentScore:UnderTheAdd'"
          >下级考核</el-button
        >
        <el-button type="primary" v-show="sectionInfo.isOwnSection" @click="handleAdd" v-permission="'system:constructionAssessmentScore:add'"
          >自评考核</el-button
        >
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      v-loading="loading"
      class="flex-1 no-border-table"
      :data="assessmentList"
      border
      row-key="id"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        prop="projectName"
        :width="colWidths.projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="标段号" align="left" prop="code" :width="colWidths.code" show-overflow-tooltip v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row?.code ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="名称" align="left" prop="name" :width="colWidths.name" show-overflow-tooltip />
      <el-table-column label="考评类型" align="left" prop="assessmentType" :width="colWidths.assessmentType">
        <template #default="scope">
          <span>{{
            scope.row.assessmentType == 'SELF_ASSESSMENT' ? '自评考核' : scope.row.assessmentType == 'SUBORDINATE_EVALUATION' ? '下级考核' : '-'
          }}</span>
        </template>
      </el-table-column>
      <el-table-column label="考评月份" align="left" prop="assessmentMonth" :width="colWidths.assessmentMonth" />

      <el-table-column label="得分" align="left" prop="supervisionScore" :width="colWidths.supervisionScore">
        <template #default="scope">
          <el-button
            @click="handlejlAssessmentDetail(scope.row)"
            link
            type="primary"
            v-if="scope.row.supervisionScore && scope.row.assessmentType == 'SELF_ASSESSMENT'"
            >{{ scope.row.supervisionScore }}</el-button
          >
          <span v-if="!scope.row.supervisionScore && scope.row.assessmentType == 'SELF_ASSESSMENT'">{{ '-' }}</span>
          <el-button link type="primary" v-if="scope.row.assessmentType == 'SUBORDINATE_EVALUATION'" @click="handleOpen('2', scope.row)"
            >评分查看</el-button
          >
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" column-key="createByName" :width="colWidths.createByName">
        <template #default="scope">
          {{ scope.row.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="left" prop="createTime" :width="colWidths.createTime" />
      <el-table-column label="操作" align="left" width="200" :resizable="false">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleOpen('1', scope.row)"
            v-permission="'system:constructionAssessmentScore:edit'"
            v-show="sectionInfo.isOwnSection"
            >考核</el-button
          >
          <el-button
            link
            type="primary"
            @click="handleEdit(scope.row)"
            v-permission="'system:constructionAssessmentScore:edit'"
            v-show="sectionInfo.isOwnSection"
            >编辑</el-button
          >
          <el-button link type="primary" @click="handleDetail(scope.row)" v-permission="'system:constructionAssessmentName:query'">详情</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)" v-permission="'system:constructionAssessmentName:remove'">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="paginationParams.pageNum"
      v-model:limit="paginationParams.pageSize"
      @change="() => getList()" />
    <!-- 新增自评考核对话框 -->
    <selfAssessmentdialog ref="selfAssessmentdialogRef" @refresh-list="getList"></selfAssessmentdialog>
    <!-- 新增下级考核对话框 -->
    <subordinateDialog ref="subordinateialogRef" @refresh-list="getList"></subordinateDialog>
    <!--监理自评考核  -->
    <jlAssessmentFormDrawerDialog ref="jlAssessmentFormDrawerDialogRef" @refresh-list="getList"></jlAssessmentFormDrawerDialog>
    <!-- 下级考核的考核框  -->
    <nextAssessment ref="nextAssessmentRef" @refresh-list="getList"></nextAssessment>
  </div>
</template>

<script setup>
import { download } from '@/utils/utils';
import nextAssessment from '../components/nextAssessment.vue';
import jlAssessmentFormDrawerDialog from './components/jlAssessmentFormDrawerDialog.vue';
import subordinateDialog from '../components/subordinateDialog.vue';
import { assessmentNnameList, assessmentNnameDelete } from '@/data/safetyAssessment/index.js';
import selfAssessmentdialog from '../components/selfAssessmentdialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, watch, onMounted, inject, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getTitleType } from '@/utils/titleTypeShow';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'JLTRANSFER_ASSESSMENT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const jlAssessmentFormDrawerDialogRef = ref(null);
const nextAssessmentRef = ref(null);
const keyWord = ref('');
const handleSearch = (params) => {
  keyWord.value = params.name || '';
  paginationParams.value.pageNum = 1;
  getList();
};
const handleReset = () => {
  keyWord.value = '';
  paginationParams.value.pageNum = 1;
  getList();
};
const loading = ref(false);
const selectionData = ref([]);
const total = ref(0);
const paginationParams = ref({
  pageNum: 1,
});
const assessmentList = ref([]);
/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  selectionData.value = selection ?? [];
};

const exportList = async () => {
  const ids = selectionData.value.map((item) => item.id);
  const params = {
    ids: ids,
  };
  await download('/construction/assessment/name/export', params);
};

// 调用接口获取列表数据
const getList = () => {
  loading.value = true;
  // 模拟接口调用
  assessmentNnameList({
    pageNum: paginationParams.value.pageNum,
    pageSize: paginationParams.value.pageSize,
    name: keyWord.value,
    orgIds: orgList.value?.map((item) => item?.id ?? ''),
  }).then((res) => {
    assessmentList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  });
};
// 新增自评考核
// 获取当前年份和月份
// const year = ref(new Date().getFullYear());
// const month = ref(new Date().getMonth() + 1);
const selfAssessmentdialogRef = ref(null);
const handleAdd = async () => {
  // 判断月份
  // const monthList = assessmentList.value.filter((item) => item.assessmentType == 'SELF_ASSESSMENT').map((item) => item.assessmentMonth.split('-')[1]);
  // let res = monthList.filter((item) => Number(item) == Number(month.value));
  // if (res[0]) {
  //   ElMessage({
  //     message: '当月已有考核！',
  //     type: 'warning',
  //   });
  //   return;
  // }
  selfAssessmentdialogRef.value.openDrawer('新增自评考核', null);
};
// 删除自评考核
const handleDelete = async (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await assessmentNnameDelete({ id: row.id }).then(() => {
      loading.value = true;
      ElMessage.success('操作成功');
      getList();
    });
  });
};
// 编辑
const handleEdit = (row) => {
  if (row.assessmentType == 'SELF_ASSESSMENT') {
    selfAssessmentdialogRef.value.openDrawer('编辑自评考核', row);
  } else {
    subordinateialogRef.value.openDrawer('编辑下级考核', row);
  }
};
// 详情
const handleDetail = (row) => {
  if (row.assessmentType == 'SELF_ASSESSMENT') {
    selfAssessmentdialogRef.value.openDrawer('详情', row);
  } else {
    subordinateialogRef.value.openDrawer('详情', row);
  }
};

const subordinateialogRef = ref(null);
// 下级考核
const UnderTheEvaluation = () => {
  subordinateialogRef.value.openDrawer('新增下级考核', null);
};
// 考核 如果是自评考核就直接打开 如果是下级考核就打开弹框
const handleOpen = (type, row) => {
  if (row.assessmentType == 'SUBORDINATE_EVALUATION') {
    // 下级考核
    nextAssessmentRef.value.openDrawer(type, row);
  } else {
    jlAssessmentFormDrawerDialogRef.value.openDrawer('1', row);
  }
};
//查看详情 监理自检考核
const handlejlAssessmentDetail = (row) => {
  jlAssessmentFormDrawerDialogRef.value.openDrawer('3', row);
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);

    getList();
  }
);
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
