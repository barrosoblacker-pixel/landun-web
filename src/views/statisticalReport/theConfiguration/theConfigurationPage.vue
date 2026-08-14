<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-6">
    <SearchForm :formConfig="[]" :custom-key="'name'" @search="handleSearch" placeholder="统计报表名称">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'system:theConfiguration:addEditor'" type="primary" @click="handleAddConfiguration">新增</el-button>
        </div>
      </template>
    </SearchForm>

    <!-- 表格配置加载完成后再渲染，确保刷新页面后仍使用用户拖拽保存的列宽 -->
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      row-key="id"
      border
      class="w-full no-border-table"
      @header-dragend="handleHeaderDragend">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed :resizable="false" />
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
          {{ row.name ?? '-' }}
          <!-- <div class="text-[#409eff] cursor-pointer" @click="showDeviceArchives(row)">
            {{ row.name ?? '-' }}
          </div> -->
        </template>
      </el-table-column>
      <el-table-column align="left" label="填报截止日期" prop="deadline" :width="colWidths.deadline || 200" min-width="100" show-overflow-tooltip>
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
      <el-table-column align="left" label="操作" prop="fullName" width="150" :resizable="false">
        <template #default="{ row }">
          <el-button link type="primary" v-permission="'system:theConfiguration:addEditor'" @click="handleEditor(row)">编辑</el-button>
          <el-button link type="primary" v-permission="'system:theConfiguration:detail'" @click="handleDetails(row)">详情</el-button>
          <el-button link type="danger" v-permission="'system:theConfiguration:delete'" @click="handleDelete(row)">删除</el-button>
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
    <!-- 新增和编辑 详情 -->
    <ConfigurationDrawer ref="configurationDrawerRef" @saveSuccess="getConfigurationList" />
  </div>
</template>

<script setup>
import ConfigurationDrawer from './components/configurationDrawer.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import dayjs from 'dayjs';
import { srReportConfigDelete, srReportConfigList } from '@/data/statisticalReport/theConfiguration';
import { reactive, ref, watch, onMounted, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());

const tableList = ref([]);
const loading = ref(false);
// 报表配置列表表格的唯一配置编码，用于持久化本页面列宽。
const TABLE_CONFIG_CODE = 'STAT_REPORT_CONFIG_TABLE';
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
//identityType=PROJECT_MANAGER 是项目管理员 参见三方的总称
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
  });
  if (res.code === 200) {
    tableList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  }
  loading.value = false;
};
const configurationDrawerRef = ref(null);
// 新增
const handleAddConfiguration = () => {
  configurationDrawerRef.value?.showDialog('add');
};
// 编辑
const handleEditor = (row) => {
  configurationDrawerRef.value?.showDialog('edit', row);
};
// 详情
const handleDetails = (row) => {
  configurationDrawerRef.value?.showDialog('detail', row);
};
// 删除
const handleDelete = async (row) => {
  const confirm = await ElMessageBox.confirm('确定删除该字段吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  });
  if (confirm) {
    srReportConfigDelete([row.id]).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        getConfigurationList();
      } else {
        ElMessage.error(res.msg || '删除失败');
      }
    });
  }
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

  // 其他情况（已过期或距离截止日期等于或超过3天）返回空字符串
  return '';
};
// 数据填报
// function showDeviceArchives(row) {
//   let projectsIds = row.projects?.map((item) => item.projectId) || [];
//   if (projectsIds.includes(userIdentity.value?.projectId)) {
//     let path = '/dataFilling';
//     // 创建一个新的URL对象，指定目标路由
//     const url = new URL(path, window.location.origin);
//     // 携带窗口参数
//     url.searchParams.append('configId', row?.id || null);
//     url.searchParams.append('headerTitle', row.name || null);
//     url.searchParams.append('fromPath', '/statisticalReport/Statistics/statisticalCollectionPage');
//     // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
//     window.open(url.href);
//   }
// }
//搜索
const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getConfigurationList();
};
onMounted(async () => {
  // 先加载历史列宽配置，再渲染表格并查询列表数据。
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getConfigurationList();
});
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
