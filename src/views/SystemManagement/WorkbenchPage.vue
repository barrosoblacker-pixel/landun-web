<script setup>
// 匠道工作台
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { storeToRefs } from 'pinia';
import { ref, onMounted, markRaw, reactive, watch } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
const { routesRegistry } = storeToRefs(usePermissionStore());
import { dayjs } from 'element-plus';
import BasePagination from '@/components/base/BasePagination.vue';
import ProjectReview from './components/ProjectReview.vue';
import SectionAccessReview from './components/SectionAccessReview.vue';
import IdentityVerification from './components/IdentityVerification.vue';
import CustomSelectsPart from './components/CustomSelectsPart.vue';
import CustomSelectsAll from './components/CustomSelectsAll.vue';
import FullPageSwiper from './components/FullPageSwiper.vue';
import { getOrgLogWorkbench, getSelectionAuditInfo } from '@/data/selectionAudit/selectionAuditApi';
import { getProjectLogWorkbench, getProjectAuditInfo } from '@/data/projectAudit/projectAuditApi';
import { identityVerification } from '@/data/IdentityInterface';
import { getPeopleTrends } from '@/data/workbench/workbenchApi';
import { getIdentityWorkbench } from '@/data/userManage/UserManagementInterface';
import { useLoading } from '@/composables/useLoading';
import 'dayjs/locale/zh-cn'; // 引入中文语言包
dayjs.locale('zh-cn');
import AnnouncementBanner from './components/AnnouncementBanner.vue';
const { loading: addLoading, wrapLoading } = useLoading();
const { loading: checkLoading, wrapLoading: checkWrapLoading } = useLoading();

import MessageNoticeList from '@/components/biz/MessageNoticeList.vue';
const dataTypes = ref([]);
const direction = ref('rtl');
const activeName = ref('project');
const componentRef = ref();
const ApplicationList = ref([]);
const componentName = ref(markRaw(ProjectReview));

const greeting = ref('');
const drawer = ref(false);

const personnelDateSelect = reactive({
  year: '',
  date: '',
});
const loading = ref(false); // 给抽屉加载用的状态
const hasMore = ref(true); // 抽屉是否还有更多数据
const openDrawer = async () => {
  drawer.value = true;
  await resetAndLoad();
};

function getSystemModule() {
  const allModule = routesRegistry.value ? routesRegistry.value.filter((item) => item?.meta?.visible) : [];
  ApplicationList.value = allModule;
}
getSystemModule();

const initState = reactive({
  auditStatus: '',
  position: '', // 地区
  projectType: '', // 项目类型
  projectName: '', // 项目名称
  industrySupervise: '', // 行业监管单位
  status: '', // 移除StatusEnum类型约束
  remark: '',
  createTime: '',
  childOrgList: [],
  type: '', // 标段类型
  code: '', // 标段号
  name: '', // 单位名称
  logoFileId: '', //logo图片id
  pageNumber: 1,
  pageSize: 10,
  total: 0,
});

const paginationParams = ref({ pageNumber: 1, pageSize: 100 });
const workbenchArray = ref([]);
const userArray = ref([]);
const activitiesPart = ref([]); // 部分数据
const activitiesAll = ref([]); // 全部数据
// const scrollbarRef = ref();

function handleClose() {
  drawer.value = false;
  hasMore.value = true;
  loading.value = false;
  personnelDateSelect.date = '';
  personnelDateSelect.year = '';
  activitiesAll.value = [];
  paginationParams.value.pageNumber = 1; // 重置页码
}

const getGreeting = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  let currentGreeting = '';

  if ((hours === 5 && minutes >= 0 && minutes <= 29) || hours === 6 || (hours === 7 && minutes >= 0 && minutes <= 29)) {
    currentGreeting = '早上好';
  } else if ((hours === 7 && minutes >= 30 && minutes <= 59) || (hours >= 8 && hours <= 10) || (hours === 10 && minutes >= 0 && minutes <= 59)) {
    currentGreeting = '上午好';
  } else if ((hours === 11 && minutes >= 0 && minutes <= 59) || (hours === 12 && minutes >= 0 && minutes <= 59)) {
    currentGreeting = '中午好';
  } else if ((hours === 13 && minutes >= 0 && minutes <= 59) || (hours >= 14 && hours <= 18) || (hours === 18 && minutes >= 0 && minutes <= 29)) {
    currentGreeting = '下午好';
  } else {
    currentGreeting = '晚上好';
  }

  greeting.value = currentGreeting;
};

const generateYearOptions = () => {
  const currentYear = dayjs().year();
  const options = [];
  for (let i = 0; i <= 10; i++) {
    const year = currentYear - i;
    options.push({
      label: String(year),
      value: year,
    });
  }
  dataTypes.value = options;
};

// 查看人员动态详情
const load = async () => {
  // 防止重复请求
  if (loading.value || !hasMore.value) return;

  loading.value = true;
  paginationParams.value.pageNumber++;

  try {
    const newData = await getPeopleTrendList({
      pageNumber: paginationParams.value.pageNumber,
      pageSize: paginationParams.value.pageSize,
      year: personnelDateSelect.year,
      date: personnelDateSelect.date,
    });
    activitiesAll.value = [...activitiesAll.value, ...(newData || [])];

    if (!newData || newData.length === 0) {
      hasMore.value = false;
    }
  } catch (error) {
    console.error('加载更多数据失败', error);
    paginationParams.value.pageNumber--;
  } finally {
    loading.value = false;
  }
};

const handleClick = (tab) => {
  if (tab.paneName === 'project') {
    getProjectLogWorkbenchList();
    componentName.value = markRaw(ProjectReview);
  } else if (tab.paneName === 'lot') {
    getLotAuditList();
    componentName.value = markRaw(SectionAccessReview);
  } else {
    getIdentityWorkbenchList();
    componentName.value = markRaw(IdentityVerification);
  }
};

const handleYearChange = async (year) => {
  if (year) {
    personnelDateSelect.year = year;
  } else {
    personnelDateSelect.year = '';
  }
  await resetAndLoad();
};

const handleDateChange = async (date) => {
  if (date) {
    personnelDateSelect.date = dayjs(date).format('YYYY-MM-DD');
  } else {
    personnelDateSelect.date = '';
    personnelDateSelect.year = '';
  }
  await resetAndLoad();
};

const getChangePageData = () => {
  switch (activeName.value) {
    case 'lot':
      getLotAuditList();
      break;
    case 'identity':
      getIdentityWorkbenchList();
      break;
    default:
      getProjectLogWorkbenchList();
  }
};

const handleStatusChange = async (status, item, type) => {
  const id = item?.id || item;
  const currentPage = initState.pageNumber;
  if (type === 'project') {
    getProjectAuditInfo({ status: status, id: id }).then(() => {
      getProjectLogWorkbenchList(currentPage);
      ElMessage.success('操作成功');
    });
  } else if (type === 'lot') {
    getSelectionAuditInfo({ status: status, id: id }).then(() => {
      getLotAuditList(currentPage);
      ElMessage.success('操作成功');
    });
  } else {
    const params = {
      ...item,
      approveStatus: status,
    };
    identityVerification({ ...params }).then(() => {
      getIdentityWorkbenchList(currentPage);
      ElMessage.success('操作成功');
    });
  }
};

const getLotAuditList = async () => {
  wrapLoading(async () => {
    const { rows, total } = await getOrgLogWorkbench({ ...initState });
    workbenchArray.value = rows;
    initState.total = total;
  });
};

const getProjectLogWorkbenchList = async () => {
  wrapLoading(async () => {
    const { rows, total } = await getProjectLogWorkbench({ ...initState });
    workbenchArray.value = rows;
    initState.total = total;
  });
};

const getIdentityWorkbenchList = async () => {
  wrapLoading(async () => {
    const { rows, total } = await getIdentityWorkbench({ ...initState });
    userArray.value = rows;
    initState.total = total;
  });
};

const getPeopleTrendList = async (val) => {
  const params = val?.pageSize !== undefined ? { ...val } : { ...val, pageNumber: 1, pageSize: 10 }; // 侧边栏默认查10条
  return checkWrapLoading(async () => {
    const { data } = await getPeopleTrends(params);
    if (data) {
      if (drawer.value) {
        return data.list;
      } else {
        activitiesPart.value = JSON.parse(JSON.stringify(data.list));
        return [];
      }
    }
    return [];
  });
};

const resetAndLoad = async () => {
  loading.value = true;
  paginationParams.value.pageNumber = 1;
  hasMore.value = true;
  try {
    const data = await getPeopleTrendList({
      pageNumber: 1,
      pageSize: paginationParams.value.pageSize,
      year: personnelDateSelect.year,
      date: personnelDateSelect.date,
    });
    activitiesAll.value = data || [];
    if (!data?.length) hasMore.value = false;
  } finally {
    loading.value = false;
  }
};

watch(
  () => personnelDateSelect.date,
  async (newVal) => {
    if (newVal) {
      const selectedYear = new Date(newVal).getFullYear().toString();
      personnelDateSelect.year = selectedYear;
      await resetAndLoad();
    }
  }
);

onMounted(() => {
  getGreeting();
  getProjectLogWorkbenchList();
  getPeopleTrendList();
  generateYearOptions();
});
</script>

<template>
  <div class="w-full h-full overflow-hidden flex flex-col bg-[#f5f6fb]">
    <!-- 头部组件 -->
    <AppLayoutHeader />
    <div class="common-layout flex flex-col flex flex-1 overflow-hidden">
      <div class="h-auto pt-4">
        <!-- 公告 -->
        <AnnouncementBanner class="pb-3" />
      </div>
      <div class="px-5 flex gap-3 flex-1 overflow-hidden mb-[20px]">
        <div class="w-1/4 flex flex-col gap-3 bg-transparent">
          <div class="rounded-lg min-h-0 card">
            <!-- 轮播 -->
            <FullPageSwiper />
          </div>
          <!-- 消息通知 -->
          <MessageNoticeList />
          <!-- 人员动态 - 查看部分 -->
          <div class="rounded-lg flex-1 min-h-0 bg-[#fff] px-[12px] py-[16px]" shadow="never">
            <div class="flex justify-between items-center pb-2">
              <div class="font-medium text-sm">人员动态</div>
              <div class="view-more cursor-pointer" @click="openDrawer">查看更多</div>
            </div>
            <CustomSelectsPart :activities="activitiesPart" v-if="activitiesPart?.length > 0" />
            <el-text v-else type="info" class="flex justify-center text-sm">暂无人员动态</el-text>

            <!-- 人员动态 - 查看全部 -->
            <el-drawer v-model="drawer" title="人员动态详情" :direction="direction" :before-close="handleClose" class="overflow-hidden" width="650px">
              <div class="flex gap-4 items-center pb-6">
                <el-select clearable class="w-1/3" v-model="personnelDateSelect.year" placeholder="请选择年份" @change="handleYearChange">
                  <el-option v-for="item in dataTypes" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-date-picker
                  @change="handleDateChange"
                  class="w-1/3"
                  v-model="personnelDateSelect.date"
                  type="date"
                  placeholder="选择日期"></el-date-picker>
              </div>
              <div v-loading="checkLoading" class="w-full">
                <CustomSelectsAll :activities="activitiesAll" :has-more="hasMore" :loading="loading" @load="load" v-if="activitiesAll?.length > 0" />
                <el-empty description="暂无人员动态数据" v-else :image-size="120" class="py-10" />
              </div>
            </el-drawer>
          </div>
        </div>
        <!-- 项目/标段/身份审核区域 -->
        <div class="bg-white rounded-lg flex flex-1 flex-col">
          <div class="flex justify-center px-[12px] py-[16px]">
            <el-tabs class="flex justify-center h-12" v-model="activeName" type="card" @tab-click="handleClick">
              <el-tab-pane label="项目审核" name="project"> </el-tab-pane>
              <el-tab-pane label="标段接入审核" name="lot"></el-tab-pane>
              <el-tab-pane label="身份审核" name="identity"></el-tab-pane>
            </el-tabs>
          </div>
          <el-scrollbar v-loading="addLoading">
            <component
              class="flex-1 overflow-auto overflow-x-hidden"
              :data="workbenchArray"
              ref="componentRef"
              @handleStatusChange="handleStatusChange"
              :is="componentName"
              :userData="userArray"
              :userArray
              :activeName="activeName"></component>
          </el-scrollbar>

          <BasePagination
            class="pt-6 flex justify-end"
            v-model:page="initState.pageNumber"
            v-model:limit="initState.pageSize"
            :total="initState.total"
            @change="getChangePageData" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.common-layout {
  background-color: #f5f6fb;
  height: calc(100vh - 60px);
  :deep(.el-drawer__header) {
    margin-bottom: 0 !important;
  }
  :deep(.el-card) {
    border: none;
  }
  :deep(.el-card__body) {
    height: 100%;
    padding: 15px;
  }
  /* 抽屉样式优化：适配滚动组件 */
  :deep(.el-drawer__body) {
    padding: 20px;
    overflow: hidden;
  }
  :deep(.el-drawer__wrapper) {
    width: 650px !important; // 匹配抽屉宽度
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__nav) {
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgba(242, 242, 242, 1);
    border: none;
    width: 350px;
    height: 45px;
    padding: 8px;
    border-radius: 5px;
    line-height: 24px;
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
    border: none;
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
    font-weight: bold;
    background-color: white;
    border-radius: 5px;
    height: 30px;
  }
  .view-more {
    color: #3d81e5;
    font-size: 13px;
  }
  .read,
  .el-tag.el-tag--success.is-hit {
    border-color: #ff8726 !important;
  }
  .unread,
  .el-tag.el-tag--success.is-hit {
    border-color: #4690ff !important;
  }
}
</style>
