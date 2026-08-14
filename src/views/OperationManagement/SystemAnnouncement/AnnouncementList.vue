<script setup lang="ts">
import { AnnouncementListInjectKey } from './composable';
import EditAnnouncement from './EditAnnouncement.vue';
import { computed, onMounted, provide, ref } from 'vue';
import {
  AnnouncementStatus,
  announcementStatusOptions,
  pushTypeOptions,
  useGetAnnouncementList,
  useUpdateAnnouncement,
  useDeleteAnnouncementBatch,
  type AnnouncementItem,
  rangeTypeOptions,
  type GetAnnouncementListParams,
} from '@/data/system/announcement';
import { SortType } from '@/enums/common';
import dayjs from 'dayjs';
import { StatusTag } from '@/components/base';
import { ElMessage, ElMessageBox } from 'element-plus';
import AnnouncementDetail from './AnnouncementDetail.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import type { ComponentProps } from 'vue-component-type-helpers';
import WithPermission from '@/components/base/WithPermission.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { defaultPageSizes } from '@/constants/app';
const isEditing = ref(false);
const editMode = ref<'add' | 'edit'>('add');
const editingId = ref<string>();
const navIndex = ref(0);
const selectedRows = ref<AnnouncementItem[]>([]);
const { getAnnouncementListResult, getAnnouncementListLoading, getAnnouncementList, refreshAnnouncementList } = useGetAnnouncementList();
const { updateAnnouncement, updateAnnouncementLoading } = useUpdateAnnouncement({
  onSuccess(data) {
    ElMessage.success(data.msg);
    refreshAnnouncementList();
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});
const { deleteAnnouncementBatch, deleteAnnouncementBatchLoading } = useDeleteAnnouncementBatch({
  onSuccess() {
    ElMessage.success('删除成功！');
    refreshAnnouncementList();
  },
  onError(error) {
    ElMessage.error(error.message);
  },
});

const pagination = ref<{
  pageNumber?: number;
  pageSize?: number;
  sort?: SortType;
}>({
  pageNumber: 1,
  pageSize: 10,
  sort: SortType.DESC,
});

provide(AnnouncementListInjectKey, {
  navIndex,
  isEditing,
  editMode,
  editingId,
});

function openEditAnnounce(id?: string) {
  isEditing.value = true;
  if (id) {
    editMode.value = 'edit';
    editingId.value = id;
  } else {
    editMode.value = 'add';
    editingId.value = undefined;
  }
  navIndex.value = 1;
}

const isLoading = computed(() => getAnnouncementListLoading.value || updateAnnouncementLoading.value || deleteAnnouncementBatchLoading.value);

onMounted(() => {
  getAnnouncementList({ ...pagination.value });
});

function handleSortChange({ order }: { prop: string; order: 'ascending' | 'descending' }) {
  pagination.value.sort = order === 'ascending' ? SortType.ASC : SortType.DESC;
  getAnnouncementList({ ...pagination.value });
}

function handleSwitchFlagChange(row: AnnouncementItem) {
  updateAnnouncement({ id: row.id, switchFlag: row.switchFlag });
}

async function handleDelete(id: string) {
  await ElMessageBox.confirm('确定要删除该公告吗？', '提示', { type: 'warning' });
  deleteAnnouncementBatch({ ids: [id] });
}

function openDetail(id: string) {
  editingId.value = id;
  shouldShowDetail.value = true;
}

function handleSelectionChange(rows: AnnouncementItem[]) {
  selectedRows.value = rows;
}

async function handleDeleteBatch() {
  await ElMessageBox.confirm('确定要删除选中的公告吗？', '提示', { type: 'warning' });

  deleteAnnouncementBatch({ ids: selectedRows.value.map((row) => row.id!) });
}

async function handleCancelPublish() {
  await ElMessageBox.confirm('确定要撤销发布选中的公告吗？', '提示', { type: 'warning' });

  updateAnnouncement({ ids: selectedRows.value.map((row) => row.id!) });
}

const statusTypeMap = {
  [AnnouncementStatus.Draft]: 'secondary',
  [AnnouncementStatus.Released]: 'success',
  [AnnouncementStatus.Retracted]: 'info',
  [AnnouncementStatus.Waiting]: 'warning',
} as const;

const shouldShowDetail = ref(false);

const formConfig = [
  {
    label: '标题',
    key: 'title',
    type: 'input',
  },
  {
    label: '推送范围',
    key: 'rangeTypes',
    type: 'checkbox',
    options: rangeTypeOptions.options,
  },
  {
    label: '推送方式',
    key: 'pushList',
    type: 'checkbox',
    options: pushTypeOptions.options,
  },
  {
    label: '状态',
    key: 'statuses',
    type: 'checkbox',
    options: announcementStatusOptions.options,
  },
  {
    label: '推送时间',
    key: 'pushDateRange',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
] as ComponentProps<typeof SearchForm>['formConfig'];

function handleQuery(data: Record<string, FormValueType>) {
  const { pushDateRange, ...other } = data;
  const params: GetAnnouncementListParams = { ...pagination.value, ...other, startDate: pushDateRange?.[0], endDate: pushDateRange?.[1] };
  getAnnouncementList(params);
}
</script>

<template>
  <div v-if="!isEditing" class="flex flex-col w-full h-full p-24px">
    <SearchForm class="w-full" :customKey="'keyWord'" :form-config="formConfig" @search="handleQuery" placeholder="标题/推送人">
      <template #buttonGroup>
        <div class-name="small-padding fixed-width">
          <WithPermission :menu-code="'system:announcement:add'">
            <el-button type="primary" plain @click="openEditAnnounce()">新增</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:announcement:revoke'">
            <el-button type="primary" plain :disabled="selectedRows.length === 0" @click="handleCancelPublish">撤销发布</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:announcement:del'">
            <el-button type="danger" plain :disabled="selectedRows.length === 0" @click="handleDeleteBatch">批量删除</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      style="flex: 1"
      v-loading="isLoading"
      :data="getAnnouncementListResult?.rows"
      @sort-change="handleSortChange"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="center" width="60">
        <template #default="{ $index }">
          {{ $index + 1 }}
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" align="center" min-width="300" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.title ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="push" label="通知类型" align="center" width="100">
        <template #default="{ row }"> {{ pushTypeOptions.mapper[row.push] }} </template>
      </el-table-column>
      <el-table-column prop="createBy.name" label="状态" align="center" width="120">
        <template #default="{ row }">
          <StatusTag class="w-14" round :type="statusTypeMap[row.status as AnnouncementStatus]">{{
            announcementStatusOptions.mapper[row.status]
          }}</StatusTag>
        </template>
      </el-table-column>
      <el-table-column prop="switchFlag" label="显示时效开关" align="center" width="110">
        <template #default="{ row }">
          <el-switch v-model="row.switchFlag" @change="handleSwitchFlagChange(row)" :disabled="row.status !== AnnouncementStatus.Released" />
        </template>
      </el-table-column>
      <el-table-column prop="createBy.name" label="推送人" align="center" width="100">
        <template #default="{ row }">
          {{ row?.createBy.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="推送时间" sortable="custom" align="center" width="220">
        <template #default="{ row }"> {{ dayjs(row.pushDate).format('YYYY-MM-DD HH:mm:ss') }} </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" align="center" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.remark ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160" fixed="right">
        <template #default="{ row }">
          <div class="flex items-center">
            <WithPermission :menu-code="'system:announcement:edit'">
              <el-button type="primary" link @click="openEditAnnounce(row.id)">编辑</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:announcement:detail'">
              <el-button type="primary" link @click="openDetail(row.id)">详情</el-button>
            </WithPermission>
            <WithPermission :menu-code="'system:announcement:del'">
              <el-button type="danger" link @click="handleDelete(row.id)">删除</el-button>
            </WithPermission>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="pagination.pageNumber"
      v-model:limit="pagination.pageSize"
      :page-sizes="defaultPageSizes"
      :total="getAnnouncementListResult?.total ?? 0"
      @change="() => getAnnouncementList({ ...pagination })" />
  </div>
  <EditAnnouncement v-if="navIndex === 1" :mode="editMode" @refresh="() => getAnnouncementList({})" />
  <el-dialog title="详情" v-model="shouldShowDetail" destroy-on-close>
    <AnnouncementDetail @refresh="refreshAnnouncementList()" />
  </el-dialog>
</template>
