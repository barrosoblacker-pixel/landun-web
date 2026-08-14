<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-6">
    <SearchForm
      :batch-actions="['会议变更', '取消会议']"
      batch-button-position="original"
      :formConfig="filterConfig"
      :custom-key="'likeName'"
      @search="handleSearch"
      :title="'会议通知'"
      placeholder="会议名称/会议地点">
      <template #buttonGroup>
        <div>
          <el-button
            class="batch-btn"
            v-permission="'system:meetingNotice:send'"
            type="primary"
            plain
            @click="issuedNotice()"
            :disabled="!selectionList?.length"
            v-show="sectionInfo.isOwnSection"
            >通知下发</el-button
          >
          <el-button
            v-permission="'system:meetingNotice:action'"
            type="primary"
            @click="changeMeeting()"
            v-show="sectionInfo.isOwnSection"
            plain
            :disabled="selectionList?.length != 1"
            >会议变更</el-button
          >
          <el-button
            type="primary"
            v-permission="'system:meetingNotice:action'"
            @click="cancelMeeting"
            v-show="sectionInfo.isOwnSection"
            plain
            :disabled="selectionList?.length != 1"
            >取消会议</el-button
          >
          <el-button
            type="primary"
            v-permission="'system:meetingNotice:action'"
            @click="showMeetingNotice(null, 'add')"
            v-show="sectionInfo.isOwnSection"
            >会议通知</el-button
          >
        </div>
      </template>
    </SearchForm>
    <!-- 表格配置加载完成后再渲染，避免历史列宽未恢复时先按默认宽度渲染 -->
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      border
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName') && !jgArray.includes(userIdentity.type)"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName') && !jgArray.includes(userIdentity.type)"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode || 180"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="会议名称" prop="name" :width="colWidths.name || 200" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="会议类型"
        prop="type"
        column-key="type"
        :width="colWidths.type || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ getMeetingConfig(row.type)?.title ?? '-' }}
        </template>
      </el-table-column>

      <el-table-column
        align="left"
        label="时间"
        prop="meetingTime"
        column-key="meetingTime"
        :width="colWidths.meetingTime || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.meetingTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="地点"
        prop="place"
        column-key="place"
        :width="colWidths.place || 240"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.place ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="通知状态"
        prop="notified"
        column-key="notified"
        :width="colWidths.notified || 150"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          <dict-tag effect="light" round :options="objectToTagsEnum(globalNotifiedStatusTagsOptions)" :value="row.notified ?? '-'" />
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建人"
        prop="createBy.name"
        column-key="createByName"
        :width="colWidths.createByName || 150"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="200" :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center">
            <!-- system:meetingNotice:edit -->
            <el-button
              v-show="sectionInfo.isOwnSection"
              :disabled="row.notified == 'NOTIFIED'"
              v-permission="'system:meetingNotice:action'"
              type="primary"
              link
              @click="showMeetingNotice(row, 'edit')">
              编辑
            </el-button>
            <el-button type="primary" link @click="showMeetingNotice(row, 'detail')"> 详情 </el-button>
            <!-- :disabled="row.notified == 'WAIT'" -->
            <el-button v-permission="'system:meetingNotice:del'" v-show="sectionInfo.isOwnSection" type="danger" link @click="deleteDangerFunc(row)">
              删除
            </el-button>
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
    <meetingNoticeDialog ref="meetingNoticeDialogRef" @refreshData="getDataList" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { ref, watch, inject, onMounted, computed } from 'vue';
import dayjs from 'dayjs';
import { getTitleType } from '@/utils/titleTypeShow';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { objectToTagsEnum } from '@/utils/utils';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { getMeetingNoticeService, delMeetingNoticeService, cancelMeetingNoticeService, sendMeetingNoticeService } from '@/data/systemMeeting/index';
import meetingDetailDialog from '@/views/ProductionCenter/SafetyEducation/components/meetingDetailDialog.vue';
import { globalNotifiedStatusTagsOptions, globalNotifiedStatusOptions } from '@/enums/global';
import { globalMeetingTypeOptions } from '@/enums/meeting';
import meetingNoticeDialog from './components/meetingNoticeDialog.vue';
import { useUserStore } from '@/store/userStore';
import { getMeetingConfig, MEETING_CONFIG_IDENTITY } from '../constants';
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
let jgArray = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
const sectionInfo = ref(getCurOrgAndProjectId(2));
let { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const filterConfig = ref([
  { label: '会议名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '会议地点', key: 'place', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '会议时间',
    key: 'meetingTime',
    type: 'date',
    props: { startPlaceholder: '开始', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
  { label: '会议类型', key: 'types', type: 'select', options: createMeetingTypeOpts(), props: { multiple: true } },
  { label: '通知状态', key: 'notifies', type: 'checkbox', options: globalNotifiedStatusOptions.options },
]);
//构建当前身份可选会议类型
function createMeetingTypeOpts() {
  let config = MEETING_CONFIG_IDENTITY.find((i) => i.identityType.includes(userIdentity.value.type))?.meetingType || [];
  return globalMeetingTypeOptions.options.filter((i) => config.includes(i.value));
}
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
// 会议通知列表表格的唯一配置编码，用于持久化本页面列宽。
const TABLE_CONFIG_CODE = 'MEETING_NOTICE_TABLE';
// 表格列宽配置是否初始化完成，完成后再显示表格。
const tableConfigReady = ref(false);
// 表格列宽 store，复用 DepartmentResponsibility.vue 的列宽拖拽持久化方式。
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

// 表头列宽拖拽结束事件：记录最新列宽并保存到后端配置。
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { meetingTime } = params || {};
  let startTime = meetingTime ? dayjs(meetingTime[0]).valueOf() : null;
  let endTime = meetingTime ? dayjs(meetingTime[1]).valueOf() : null;
  searchParams.value = { ...params, startTime, endTime };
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
  if (jgArray.includes(userIdentity?.value?.type)) {
    searchParams.value.supervisionId = sectionInfo.value.supervisionId;
  } else {
    searchParams.value.orgIds = orgList.value.map((item) => item.id);
  }
  getMeetingNoticeService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows;
      selectionList.value = [];
      total.value = res.data.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 会议通知-dialog
const meetingDetailDialogRef = ref(null);
const meetingNoticeDialogRef = ref(null);
function showMeetingNotice(row, type) {
  if (type == 'detail') {
    meetingDetailDialogRef.value.showDialog(row?.id || null);
  } else {
    meetingNoticeDialogRef.value.showDialog(row?.id || null, type);
  }
}
// 变更会议
function changeMeeting() {
  let row = selectionList.value[0];
  const meetingTime = new Date(row.meetingTime.replace(' ', 'T'));
  const currentTime = new Date();
  if (row.notified != 'NOTIFIED') {
    ElMessage.warning('仅支持已通知的会议进行变更!');
    return;
  }
  if (currentTime > meetingTime) {
    ElMessage.warning('会议时间已过，不允许变更!');
    return;
  }
  meetingNoticeDialogRef.value.showDialog(selectionList.value[0]?.id || null, 'change');
}
// 通知下发
function issuedNotice() {
  let ids = selectionList.value.map((item) => item.id);
  sendMeetingNoticeService(ids).then(() => {
    loading.value = true;
    ElMessage.success('操作成功!');
    getDataList();
  });
}
// 取消会议
function cancelMeeting() {
  ElMessageBox.confirm('确定要取消吗?', '提示', { type: 'warning' }).then(async () => {
    await cancelMeetingNoticeService({ id: selectionList.value[0]?.id }).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
}
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delMeetingNoticeService(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getDataList();
  },
  { deep: true }
);
onMounted(async () => {
  // 先加载历史列宽配置，再渲染表格并查询列表数据。
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDataList();
});
</script>
<style scoped lang="scss">
:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
