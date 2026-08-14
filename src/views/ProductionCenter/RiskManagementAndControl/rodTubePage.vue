<template>
  <div class="w-full h-full flex flex-col overflow-hidden bg-[#f3f6fb]">
    <div class="flex-1 w-full bg-white rounded-[12px] overflow-hidden flex flex-col p-4">
      <SearchForm title="杆管线交底" :formConfig="filterConfig" :custom-key="'likeName'" @search="handleSearch" placeholder="会议名称/会议地点">
        <template #buttonGroup>
          <div>
            <el-button
              class="batch-btn"
              v-permission="'system:rodtube:export'"
              type="primary"
              @click="exportData"
              plain
              :disabled="!selectionList?.length"
              >台帐导出</el-button
            >
            <el-button
              class="batch-btn"
              type="primary"
              v-permission="'system:meetingRecord:action'"
              @click="goOtherPage('/systemMeeting/meetingRecord')"
              v-show="sectionInfo.isOwnSection"
              >交底记录</el-button
            >
            <el-button
              type="primary"
              v-permission="'system:meetingNotice:action'"
              @click="goOtherPage('/systemMeeting/meetingNotice')"
              v-show="sectionInfo.isOwnSection"
              >交底通知</el-button
            >
          </div>
        </template>
      </SearchForm>
      <el-table
        v-if="tableConfigReady"
        @sort-change="sortChange"
        @header-dragend="handleHeaderDragend"
        :data="tableList"
        v-loading="loading"
        style="flex: 1"
        @selection-change="handleSelectionChange"
        row-key="id"
        class="w-full no-border-table"
        border>
        <el-table-column type="selection" width="55" :resizable="false" />
        <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
        <el-table-column
          align="left"
          v-if="getTitleType('projectName')"
          label="项目名称"
          prop="projectName"
          :width="colWidths.projectName"
          min-width="200"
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
          :width="colWidths.orgCode"
          min-width="180"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.orgCode ?? '-' }}
          </template>
        </el-table-column>

        <el-table-column align="left" label="会议名称" prop="meetingName" :width="colWidths.meetingName" min-width="160" show-overflow-tooltip>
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
          :width="colWidths.meetingTime"
          min-width="160"
          show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.meetingTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="地点" column-key="place" prop="code" :width="colWidths.place" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.place ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column align="left" label="关联通知" column-key="notice" :width="colWidths.notice" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            <div v-if="row?.meetingId" @click="showDetail(row, 'detail')">
              <el-button type="primary" link>查看</el-button>
            </div>
            <el-button v-else type="primary" disabled link>查看</el-button>
          </template>
        </el-table-column>
        <!-- <el-table-column align="left" label="会议记录" prop="code" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <el-popover placement="bottom-start" :width="240" trigger="click">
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
        <el-table-column label="操作" fixed="right" align="left" width="120" :resizable="false">
          <template #default="{ row }">
            <div class="flex items-center">
              <el-button v-permission="'system:rodTube:details'" type="primary" link @click="showRecordDetail(row, 'detail')"> 详情 </el-button>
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
    </div>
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
import meetingDetailDialog from '@/views/ProductionCenter/SafetyEducation/components/meetingDetailDialog.vue';
import meetingRecordDetail from '@/views/ProductionCenter/SafetyEducation/components/meetingRecordDetail.vue';
import { useTableColStore } from '@/store/tableColStore';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList, projectId: sectionProjectId } = storeToRefs(useSectionStore());
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
const TABLE_CONFIG_CODE = 'RODTUBE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const loading = ref(false);
const filterConfig = ref([
  { label: '会议名称', key: 'meetingName', type: 'input', props: { placeholder: '请输入' } },
  // { label: '通知状态', key: 'notifies', type: 'checkbox', options: globalNotifiedStatusOptions.options },
  { label: '会议地点', key: 'place', type: 'input', props: { placeholder: '请输入' } },
]);
const zhbId = ref(null); // 建设单位id
const total = ref(0);
const searchParams = ref({
  type: 'PIPELINE_BRIEFING', //会议类型为杆管线交底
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
const getDataList = async () => {
  loading.value = true;
  const orgIds = [];
  if (orgList.value && orgList.value.length > 0) {
    orgIds.push(...orgList.value.map((item) => item.id).filter((id) => typeof id === 'string' && id));
  }

  const hasSupervisorSection = orgList.value?.some((item) => {
    if (Array.isArray(item.type)) {
      return item.type.includes('SUPERVISOR_SECTION');
    }
    return item.type === 'SUPERVISOR_SECTION' || (typeof item.type === 'string' && item.type.includes('SUPERVISOR_SECTION'));
  });

  if (zhbId.value && !hasSupervisorSection) {
    orgIds.push(zhbId.value);
  }
  const params = {
    ...searchParams.value,
    ...paginationParams.value,
    orgIds: orgIds.length > 0 ? orgIds : undefined,
  };

  const res = await meetingRecordQueryPageForType(params);
  tableList.value = res.data.rows || [];
  selectionList.value = [];
  total.value = res.data.total || 0;

  loading.value = false;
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

// 获取项目信息
const getProjectInfo = async (id) => {
  loading.value = true;
  const targetId = id;
  if (!targetId) return;
  const { data } = await getProjectDetail(targetId);
  if (data.zhbId) {
    zhbId.value = data.zhbId;
    getDataList();
  }
  loading.value = false;
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);
watch(
  () => sectionProjectId,
  (val) => {
    if (val?.value) {
      getProjectInfo(val?.value);
    } else {
      zhbId.value = null;
      getDataList();
    }
  },
  { immediate: true, deep: true }
);
// onMounted(() => {
//   getDataList();
// });
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
});
</script>
<style scoped lang="scss"></style>
