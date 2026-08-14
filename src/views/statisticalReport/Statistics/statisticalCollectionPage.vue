<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-6">
    <SearchForm :formConfig="[]" :custom-key="'name'" @search="handleSearch" placeholder="统计报表名称">
      <template #buttonGroup>
        <div>
          <el-button class="batch-btn" v-permission="'system:statistics:export'" type="primary" plain @click="handleExport">台帐导出</el-button>
        </div>
      </template>
    </SearchForm>

    <!-- 表格配置加载完成后再渲染，避免列宽配置未恢复时出现默认宽度闪动 -->
    <el-table
      v-if="tableConfigReady"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      row-key="id"
      border
      class="w-full no-border-table">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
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
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode || 180"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="统计报表名称" prop="name" :width="colWidths.name" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="text-[#409eff] cursor-pointer" @click="showDeviceArchives(row)">
            {{ row.name ?? '-' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="left" label="填报截止日期" prop="deadline" :width="colWidths.deadline" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <div :class="timeFunc(row.deadline)">
            {{ row.deadline ?? '-' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建人"
        prop="创建"
        column-key="createByName"
        :width="colWidths.createByName"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createBy?.name || '-' }}
        </template>
      </el-table-column>

      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime ?? '-' }}
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getConfigurationList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
  </div>
</template>

<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import dayjs from 'dayjs';
import { download } from '@/utils/utils';
import { getTitleType } from '@/utils/titleTypeShow';
import { srReportConfigList } from '@/data/statisticalReport/theConfiguration';
import { reactive, ref, watch, onMounted, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
import { useSectionStore } from '@/store/sectionStore';
// const { orgList, projectId } = storeToRefs(useSectionStore());
const { orgList } = storeToRefs(useSectionStore());

const tableList = ref([]);
const loading = ref(false);
// 统计汇总列表表格的唯一配置编码，用于持久化本页面列宽。
const TABLE_CONFIG_CODE = 'STAT_COLLECTION_TABLE';
// 表格列宽配置是否初始化完成，完成后再显示表格。
const tableConfigReady = ref(false);
// 表格列宽 store，按照 DepartmentResponsibility.vue 的方式保存拖拽后的列宽。
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

// 表头列宽拖拽结束事件：记录最新列宽并保存到后端配置。
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const searchParams = ref({
  name: '',
  projectId: userIdentity.value?.projectId,
});
const paginationParams = reactive({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
const getConfigurationList = async () => {
  loading.value = true;
  const res = await srReportConfigList({
    ...paginationParams,
    ...searchParams.value,
    orgIds: userIdentity.value.identityType !== 'PROJECT_MANAGER' ? orgList.value.map((item) => item.id) : [],
    // orgIds: orgList.value.map((item) => item.id),
  });
  if (res.code === 200) {
    tableList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  }
  loading.value = false;
};

// 对比时间，先判断时间如果超出传入时间不给颜色，如果没有超出就判断间隔是不是小于等于3
const timeFunc = (time) => {
  if (!time) return '';
  const targetTime = dayjs(time);
  const nowTime = dayjs();
  // 计算距离截止日期的天数差异（正数表示还剩多少天）
  const daysUntilDeadline = targetTime.diff(nowTime, 'day');

  // 只有当距离截止日期不足3天时（1天或2天）才显示红色
  // 当天(daysUntilDeadline === 0)也应该显示红色
  if (daysUntilDeadline >= 0 && daysUntilDeadline < 3) {
    return 'timeRed';
  }

  // 其他情况（未超出但间隔>3天）返回空
  return '';
};

// 数据填报
function showDeviceArchives(row) {
  //截止时间是否超出当前时间 true 超出 false 未超出
  let deadline = !dayjs(row.deadline).isSameOrAfter(dayjs(), 'day');
  // let projectsIds = row.projects?.map((item) => item.projectId) || [];
  //当前登录的账号是不是下发的项目或者管辖这当前项目的 或者是超管
  // if (projectsIds.includes(userIdentity.value?.projectId ? userIdentity.value?.projectId : projectId.value) || userIdentity.value.type === 'ADMIN') {
  let path = '/dataFilling';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('configId', row?.id || null);
  url.searchParams.append('headerTitle', row.name || null);
  url.searchParams.append('deadline', deadline || false); //截止时间是否超出当前时间true 超出 false 未超出
  url.searchParams.append('fromPath', '/statisticalReport/Statistics/statisticalCollectionPage');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href);
  // }
}
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
// 导出
const handleExport = async () => {
  const params = {
    ...searchParams.value,
    projectId: userIdentity.value?.projectId,
    orgIds: userIdentity.value.identityType !== 'PROJECT_MANAGER' ? orgList.value.map((item) => item.id) : [],
    ids: selectedUsers.value.map((item) => {
      return item.id;
    }),
  };

  await download('/srReportConfig/export', params);
};

onMounted(async () => {
  // 先加载历史列宽配置，再渲染表格并查询列表数据。
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getConfigurationList();
});
//搜索
const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getConfigurationList();
};
watch(
  () => orgList.value,
  () => {
    getConfigurationList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.timeRed {
  color: red;
}

:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
