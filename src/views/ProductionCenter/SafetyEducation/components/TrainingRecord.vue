<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm title="培训记录" :formConfig="filterConfig" :custom-key="'likeName'" @search="handleSearch" placeholder="会议名称/会议地点">
      <template #buttonGroup>
        <div>
          <el-button
            class="batch-btn"
            type="primary"
            v-permission="'system:trainRecord:export'"
            @click="exportData"
            plain
            :disabled="!selectionList?.length"
            >台账导出</el-button
          >
          <el-button
            type="primary"
            v-permission="'system:meetingRecord:action'"
            class="batch-btn"
            @click="goOtherPage('/systemMeeting/meetingRecord')"
            v-show="sectionInfo.isOwnSection"
            >培训记录</el-button
          >
          <el-button
            type="primary"
            v-permission="'system:meetingNotice:action'"
            @click="goOtherPage('/systemMeeting/meetingNotice')"
            v-show="sectionInfo.isOwnSection"
            >培训通知</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      @sort-change="sortChange"
      :data="tableList"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full flex-1 no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        min-width="180"
        :width="colWidths.projectName"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        min-width="120"
        :width="colWidths.orgCode"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="关联培训计划" prop="fileName" min-width="160" :width="colWidths.fileName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.fileName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="会议名称" column-key="meetingName" min-width="140" :width="colWidths.meetingName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.meetingName ?? '-' }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="left" label="通知状态" prop="code" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <dict-tag effect="light" round :options="objectToTagsEnum(globalNotifiedStatusTagsOptions)" :value="row.notified ?? '-'" />
        </template>
      </el-table-column> -->
      <el-table-column
        align="left"
        sortable="custom"
        label="时间"
        column-key="meetingTime"
        prop="signLetterDate"
        min-width="160"
        :width="colWidths.meetingTime"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.meetingTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="地点" column-key="place" min-width="160" :width="colWidths.place" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.place ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="关联通知"
        column-key="meetingNotice"
        min-width="100"
        :width="colWidths.meetingNotice"
        show-overflow-tooltip>
        <template #default="{ row }">
          <div v-if="row?.meetingId" @click="showDetail(row, 'detail')">
            <el-button type="primary" link>查看</el-button>
          </div>
          <el-button v-else type="primary" disabled link>查看</el-button>
        </template>
      </el-table-column>
      <!-- <el-table-column align="left" label="会议记录" prop="code" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-popover placement="bottom-start" :width="260" trigger="click">
            <template #reference>
              <div style="color: #008fe1; cursor: pointer">{{ row?.meetingRecords?.length ?? 0 }}</div>
            </template>
            <el-timeline>
              <el-timeline-item
                placement="bottom"
                @click="showRecordDetail(activity)"
                v-for="(activity, index) in row?.meetingRecords || []"
                :key="index"
                :timestamp="''">
                <div style="font-size: 12px; cursor: pointer">
                  <el-text class="w-200px" truncated> {{ activity?.createTime }}会议记录 </el-text>
                </div>
              </el-timeline-item>
            </el-timeline>
          </el-popover>
        </template>
      </el-table-column> -->
      <!-- <el-table-column align="left" label="创建人" prop="code" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column> -->
      <!-- <el-table-column align="left" label="创建时间" prop="signLetterDate" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column> -->
      <el-table-column label="操作" fixed="right" align="left" min-width="100" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <el-button v-permission="'system:trainRecord:view'" type="primary" link @click="showRecordDetail(row, 'detail')"> 详情 </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <meetingDetailDialog ref="meetingDetailDialogRef" />
    <meetingRecordDetail ref="meetingRecordDetailRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, watch, inject, computed, onMounted } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { meetingRecordQueryPageForType } from '@/data/systemMeeting/index';
import meetingDetailDialog from './meetingDetailDialog.vue';
import meetingRecordDetail from './meetingRecordDetail.vue';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const TABLE_CONFIG_CODE = 'TRAINING_RECORD_CHECK_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

const initTableConfig = async () => {
  if (tableConfigReady.value) return;
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
};

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const filterConfig = ref([
  { label: '会议名称', key: 'meetingName', type: 'input', props: { placeholder: '请输入' } },
  // { label: '通知状态', key: 'notifies', type: 'checkbox', options: globalNotifiedStatusOptions.options },
  { label: '会议地点', key: 'place', type: 'input', props: { placeholder: '请输入' } },
]);
const total = ref(0);
const searchParams = ref({
  type: 'SAFETY_EDUCATION_TRAINING', //会议类型为安全教育培训
  sortColumn: 'meeting_time', //默认按创建时间排序
});
let SORT_MAP = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortType = SORT_MAP[data.order];
  getDataList();
}
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { type, sortColumn } = searchParams.value;
  searchParams.value = { ...params, type, sortColumn };
  getDataList();
};
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  meetingRecordQueryPageForType({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows;
      selectionList.value = [];
      total.value = res.data.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 详情
const meetingDetailDialogRef = ref(null);
function showDetail(row) {
  meetingDetailDialogRef.value.showDialog(row?.meetingId || null);
}
// 会议记录详情
const meetingRecordDetailRef = ref(null);
function showRecordDetail(row) {
  meetingRecordDetailRef.value.showDrawer(row?.id || null);
}
// 导出
async function exportData() {
  ElMessage.warning('开发中!');
  // let ids = selectionList.value.map((item) => item.id);
  // await download('/system/managerRoster/export', { ids });
}
function goOtherPage(path) {
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'SYSTEM_MEETING');
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);
async function initTabData() {
  await initTableConfig();
  getDataList();
}
onMounted(initTableConfig);
defineExpose({
  initTabData,
});
</script>
<style scoped lang="scss"></style>
