<script setup lang="ts">
// 后台身份审核
import { ref, onMounted, watch, reactive, computed } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { defaultPageSizes } from '@/constants/app';
import ExaminationAction from './ExaminationAction.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { examinationOptions, examinationTagsOptions } from '@/enums/examination';
import { deleteExamination, getExaminationList, revokeExamination } from '@/data/examination/examinationApi';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { useTableColStore } from '@/store/tableColStore';
import dayjs from 'dayjs';
import type { examinationGroupVo, examinationListVo } from '@/data/examination/examinationType';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import ExaminationDetail from './ExaminationDetail.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import ExpertOpinion from '../components/ExpertOpinion.vue';
import RevisionRecordDialog from '@/components/biz/RevisionRecordDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
const { loading, wrapLoading } = useLoading();
const { loading: revokeLoading, wrapLoading: revokeWrapLoading } = useLoading();
const { orgList, sectionId } = storeToRefs(useSectionStore());
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const sortOrder = ref<'desc' | 'asc'>('desc');
const ExaminationActionRef = ref<InstanceType<typeof ExaminationAction> | null>(null);
const ExaminationDetailRef = ref<InstanceType<typeof ExaminationDetail> | null>(null);
const ExpertOpinionRef = ref<InstanceType<typeof ExpertOpinion> | null>(null);
const examinationTable = ref<examinationListVo[]>([]);
const selectedRows = ref<examinationListVo[]>([]);

const TABLE_CONFIG_CODE = 'EXAMINATION_BY_LETTER_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});

const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const recordDialogVisible = ref(false);
const recordDialogRef = ref<InstanceType<typeof RevisionRecordDialog> | null>(null);
// 修改记录 查看
const operateRecordsDialogOpen = (id: string, event: Event) => {
  recordDialogRef.value?.handleViewRecord(id, event);
};
// 关闭修改记录弹窗
const closeRecordDialog = () => {
  recordDialogVisible.value = false;
};

// 获取身份审核记录详情
const handleOpenExamination = async (type: string, id?: string) => {
  if (type === 'view') {
    // 详情
    ExaminationDetailRef.value?.open(id ?? '');
  } else if (type === 'change') {
    // 变更
    const rowData = selectedRows.value?.[0];
    // if (rowData.status !== 'NO_START') return ElMessage.warning('请选择未开始的论证!');
    ExaminationActionRef.value?.open(type, rowData?.id ?? '');
  } else {
    // 新增/编辑
    ExaminationActionRef.value?.open(type, id ?? '');
  }
};

const { options } = examinationOptions;

const filterConfig: Array<SearchFormConfig> = reactive([
  { label: '名称', key: 'reviewName', type: 'input', props: { placeholder: '请输入' } },
  { label: '专家组长', key: 'expertLeader', type: 'input', props: { placeholder: '请输入' } },
  { label: '专家组员', key: 'expertMember', type: 'input', props: { placeholder: '请输入' } },
  { label: '论证状态', key: 'statusName', type: 'checkbox', options: options, props: { placeholder: '请输入' } },
  {
    label: '论证日期',
    key: 'expertDate',
    type: 'date',
    props: { placeholder: '请输入', type: 'daterange', startPlaceholder: '开始时间', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
// 论证撤销操作
const handleRevoke = () => {
  // if (selectedRows.value.some((item) => item.status !== 'NO_START')) return ElMessage.warning('请选择未开始的论证!');
  const ids = selectedRows.value.map((item) => item.id ?? '');
  revokeWrapLoading(async () => {
    await revokeExamination(ids).then(() => {
      ElMessage.success('撤销成功');
      getList();
    });
  });
};

// 删除操作
const handleDelete = async (row?: examinationListVo) => {
  ElMessageBox.confirm('是否确认删除?', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => {
    wrapLoading(async () => {
      await deleteExamination([row?.id ?? '']).then(() => {
        ElMessage.success('删除成功');
        getList();
      });
    });
  });
};

// 查看专家意见数据
const handleViewOpinion = (row: examinationListVo) => {
  ExpertOpinionRef.value?.openDrawer('expert', row.id ?? '');
};

/** 查询用户列表 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getList = (val?: Record<string, any>) => {
  wrapLoading(async () => {
    let obj = {};
    if (val) {
      const { expertDate = [], ...other } = val;
      obj = {
        ...other,
        startTime: expertDate?.[0] ? dayjs(expertDate[0]).format('YYYY-MM-DD') : undefined,
        endTime: expertDate?.[1] ? dayjs(expertDate[1]).format('YYYY-MM-DD') : undefined,
      };
    }
    const params = {
      ...paginationParams.value,
      orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : undefined,
      sort: sortOrder.value, // 使用排序状态
      ...obj,
    };
    await getExaminationList(params).then((res) => {
      examinationTable.value = res?.rows ?? [];
      total.value = res?.total ?? 0;
    });
  });
};

const handleSelected = (selection: examinationListVo[]) => {
  selectedRows.value = selection ?? [];
};

// 处理排序变化
const handleSortChange = ({ prop, order }: { prop: string; order: string | null }) => {
  if (prop === 'createTime') {
    if (order === 'ascending') {
      sortOrder.value = 'asc';
    } else if (order === 'descending') {
      sortOrder.value = 'desc';
    } else {
      sortOrder.value = 'desc'; // 默认倒序
    }
    // 重新获取数据
    getList();
  }
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});

watch(
  () => orgList.value,
  () => {
    getList();
  }
);

const handleSearch = (params: Record<string, FormValueType> | undefined) => {
  getList(params);
};
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm title="在线论证" :formConfig="filterConfig" placeholder="名称/姓名" @search="handleSearch">
      <template #buttonGroup>
        <div v-if="sectionId">
          <WithPermission :menuCode="'system:examination:put'">
            <el-button class="batch-btn" type="primary" :disabled="selectedRows.length !== 1" @click="() => handleOpenExamination('change')"
              >论证变更</el-button
            >
          </WithPermission>
          <WithPermission :menuCode="'system:examination:revoke'">
            <el-button class="batch-btn" type="primary" :disabled="!selectedRows.length" :loading="revokeLoading" @click="() => handleRevoke()"
              >论证撤销</el-button
            >
          </WithPermission>
          <WithPermission :menuCode="'system:examination:add'">
            <el-button type="primary" @click="() => handleOpenExamination('add')">发起论证</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      :data="examinationTable"
      v-loading="loading"
      style="flex: 1"
      row-key="id"
      header
      @selection-change="handleSelected"
      @sort-change="handleSortChange"
      @header-dragend="handleHeaderDragend"
      border
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        prop="projectName"
        show-overflow-tooltip
        v-if="getTitleType('projectName')"
        min-width="180"
        :width="colWidths.projectName">
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        prop="orgName"
        show-overflow-tooltip
        v-if="getTitleType('bidSectionName')"
        min-width="120"
        :width="colWidths.orgName">
        <template #default="scope">
          <span>{{ scope.row?.orgCode ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="名称" align="left" prop="reviewName" show-overflow-tooltip min-width="160" :width="colWidths.reviewName">
        <template #default="scope">
          <span>{{ scope.row.reviewName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="专家组长" align="left" prop="experts" show-overflow-tooltip min-width="120" :width="colWidths.experts">
        <template #default="scope">
          <span>{{ scope.row.experts ? scope.row.experts?.[0]?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="专家组员" align="left" prop="expertMembers" show-overflow-tooltip min-width="160" :width="colWidths.expertMembers">
        <template #default="{ row }">
          <span>{{ row.expertMembers?.length ? row.expertMembers?.map((item: examinationGroupVo) => item.name)?.join(',') : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="论证状态" align="left" min-width="120" prop="status" show-overflow-tooltip :width="colWidths.status">
        <template #default="{ row }">
          <DictTag round v-if="row.status" :options="objectToTagsEnum(examinationTagsOptions)" :value="row?.status" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="开始日期"
        align="left"
        min-width="120"
        column-key="startTime"
        prop="createTime"
        show-overflow-tooltip
        :width="colWidths.startTime">
        <template #default="scope">
          <span>{{ scope.row.startTime ? dayjs(scope.row.startTime).format('YYYY-MM-DD') : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="结束日期"
        align="left"
        min-width="120"
        column-key="endTime"
        prop="createTime"
        show-overflow-tooltip
        :width="colWidths.endTime">
        <template #default="scope">
          <span>{{ scope.row.endTime ? dayjs(scope.row.endTime).format('YYYY-MM-DD') : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建人"
        align="left"
        column-key="createBy"
        prop="reviewName"
        show-overflow-tooltip
        min-width="100"
        :width="colWidths.createBy">
        <template #default="scope">
          <span>{{ scope.row.createBy?.name ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="left" label="修改记录" prop="name" min-width="100" :width="colWidths.name" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-[#409EFF] cursor-pointer" @click="(event) => operateRecordsDialogOpen(row.id, event)"> 查看 </span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        min-width="160"
        prop="createTime"
        show-overflow-tooltip
        sortable="custom"
        :sort-orders="['descending', 'ascending']"
        default-sort="descending"
        :width="colWidths.createTime">
        <template #default="scope">
          <span>{{ scope.row.createTime ? dayjs(scope.row.createTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="200" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <el-button link type="primary" @click="() => handleViewOpinion(row)">专家意见</el-button>
          <WithPermission :menuCode="'system:examination:update'">
            <el-button
              link
              type="primary"
              :disabled="row.status && !['NO_START', 'ALREADY_CANCEL'].includes(row.status)"
              @click="handleOpenExamination('edit', row.id)"
              >编辑</el-button
            >
          </WithPermission>
          <WithPermission :menuCode="'system:examination:view'">
            <el-button link type="primary" @click="handleOpenExamination('view', row.id)">详情</el-button>
          </WithPermission>
          <WithPermission :menuCode="'system:examination:delete'">
            <el-button link type="danger" :disabled="row.status && !['ALREADY_END', 'ALREADY_CANCEL'].includes(row.status)" @click="handleDelete(row)"
              >删除</el-button
            >
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      :page-sizes="defaultPageSizes"
      @change="() => getList()">
    </BasePagination>

    <ExaminationAction ref="ExaminationActionRef" @init-data="getList" />
    <ExaminationDetail ref="ExaminationDetailRef" />
    <ExpertOpinion ref="ExpertOpinionRef" />
    <!-- 修改记录弹窗 -->
    <RevisionRecordDialog ref="recordDialogRef" v-model="recordDialogVisible" @close="closeRecordDialog" />
  </div>
</template>

<style scoped></style>
