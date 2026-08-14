<script setup lang="ts">
// 参见三方工作台
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { useGetSectionFilterConfig } from '@/data/permissionData';
import { useSectionStore } from '@/store/sectionStore';
// import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ref, onMounted, onUnmounted, reactive, watch } from 'vue';
// import { defile } from '@/utils/jsencrypt';
// import defaultBgUrl from '@/assets/images/loginBackground.png?url';
import { usePermissionStore } from '@/store/permissionStore';
import { dayjs } from 'element-plus';
// import SvgIcon from '@/components/base/SvgIcon.vue';
import { type RouteRecordRaw } from 'vue-router';
// import { searchWeatherService } from '@/data/OperationManage/dataManage';
// import AnnouncementBanner from './components/AnnouncementBanner.vue';
// import { getExpertWorkList } from '@/data/examination/examinationApi';
// import { useLoading } from '@/composables/useLoading';
import PendingApproval from './components/PendingApproval.vue';
import CheckProblem from './components/CheckProblem.vue';
import MySchedule from './components/MySchedule.vue';
import ConstructionUpdates from './components/ConstructionUpdates.vue';
import 'dayjs/locale/zh-cn'; // 引入中文语言包
dayjs.locale('zh-cn');
import FullPageSwiper from './components/FullPageSwiper.vue';
// interface WeatherData {
//   currentDate?: string;
//   province?: string;
//   city?: string;
//   distinguish?: string;
//   temperature?: string;
//   weather?: string;
//   maxTemperature?: string;
//   minTemperature?: string;
// }
const { routesRegistry } = storeToRefs(usePermissionStore());
// 天气
// const weatherData = ref<WeatherData>({
//   weather: '',
// });
// const { loading, wrapLoading } = useLoading();
const greeting = ref<string>('');
// const userStore = useUserStore();
// const { userAccount } = storeToRefs(userStore);

const messageList = ref<NoticeInfoType[]>([]);
const personnelDateSelect = reactive({
  year: '',
  date: '',
});
// const searchWord = ref<string>('');

import { getMyNoticeSend } from '@/data/globalData';
import { uniqBy } from 'lodash';
import MessageNoticeList from '@/components/biz/MessageNoticeList.vue';
// import NotepadLoading from '../Home/components/NotepadLoading.vue';
// import { router } from '@/router';
const ApplicationList = ref<RouteRecordRaw[]>([]);
// const { mapper } = examinationOptions;
const getMessageList = async () => {
  await getMyNoticeSend({ pageNumber: 1, pageSize: 10 }).then(async (res) => {
    const list = (res.rows as Array<NoticeInfoType>).map((item: NoticeInfoType) => {
      return { ...item, isDown: true };
    });
    messageList.value = uniqBy(list ?? [], 'id');
  });
};

function getSystemModule() {
  const allModule = routesRegistry.value ? routesRegistry.value.filter((item) => item?.meta?.visible) : [];
  ApplicationList.value = allModule;
}
getSystemModule();
// const handleSearchUp = () => {
//   router.push({
//     name: 'publicSearch',
//     query: {
//       keyWord: searchWord.value,
//     },
//   });
// };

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

// const queryExpertList = () => {
//   wrapLoading(async () => {
//     await getExpertWorkList(userIdentity.value?.id ?? '').then((res) => {
//       exportList.value = res?.data ?? [];
//     });
//   });
// };

// 获取天气数据
// function getWeatherData() {
//   searchWeatherService().then((res: ApiResult) => {
//     weatherData.value = res?.data || {
//       weather: '',
//     };
//   });
// }

watch(
  () => personnelDateSelect.date,
  async (newVal) => {
    if (newVal) {
      const selectedYear = new Date(newVal).getFullYear().toString();
      personnelDateSelect.year = selectedYear;
    }
  }
);

// tab相关
const activeTab = ref(0);
const TABS = [
  {
    label: '待我审核',
    value: 0,
  },
  {
    label: '整改中问题', // 原 - 待整改问题
    value: 1,
  },
  {
    label: '施工动态',
    value: 2,
  },
];
// const handleTabChange = () => {
//   if (activeTab.value === 1) {
//     // 获取 检查问题
//     // getCheckQuestionList();
//   } else {
//     // 获取 我参与的论证
//     queryExpertList();
//   }
// };

// 项目名称 选项
const projectOptions = ref<{ value: string; label: string }[]>([]);
// 标段号 选项
const sectionOptions = ref<{ value: string; label: string }[]>([]);
// 初始化时 显示所有项目、标段选项
const initeOptions = () => {
  projectOptions.value = projectList.value?.map((item) => ({ label: item.name, value: item.id })) || [];
  // 初始化时不设置标段选项，等待用户选择项目后再设置
  sectionOptions.value = [];
};
// 筛选数据
const sectionStore = useSectionStore();
const { sectionList, projectList } = storeToRefs(sectionStore);

if (!sectionList.value || sectionList.value?.length === 0) {
  // API调用
  const { getSectionFilterConfigResult } = useGetSectionFilterConfig({
    onSuccess() {
      // areaList.value = getSectionFilterConfigResult.value?.data?.areaList; // 地区list
      // supervisionList.value = getSectionFilterConfigResult.value?.data?.sysSupervisionBOList; // 监管单位list
      const newProjectList = getSectionFilterConfigResult.value?.data?.sysProjectVOList || [];
      const newSectionList = getSectionFilterConfigResult.value?.data?.sysOrgVOList || [];
      // 同步到 store 中
      sectionStore.projectList = newProjectList;
      sectionStore.sectionList = newSectionList;
      // 同时本地引用
      projectList.value = newProjectList;
      sectionList.value = newSectionList;
    },
  });
} else {
  initeOptions();
}
// useGetSectionFilterConfig 获取数据后 触发初始化
watch(projectList, () => {
  initeOptions();
});

// 防抖
let updateSectionOptionsTimer: NodeJS.Timeout | null = null;

onMounted(() => {
  getGreeting();
  getMessageList();
  // getWeatherData();
});

onUnmounted(() => {
  // 清理定时器
  if (updateSectionOptionsTimer) {
    clearTimeout(updateSectionOptionsTimer);
    updateSectionOptionsTimer = null;
  }
});
</script>
<template>
  <div class="w-full h-full overflow-hidden pb-24px flex flex-col bg-[#f5f6fb]">
    <AppLayoutHeader :header-title="'工作台'" />
    <el-container class="common-layout flex flex-col flex flex-1 overflow-hidden pt-4">
      <!-- <el-header class="h-auto pt-4">
        <div class="flex items-center justify-between pb-4">
          <div class="flex items-center gap-3">
            <el-avatar :size="38" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" />
            <div>
              <div class="font-bold pb-2">{{ userAccount?.accountName }},{{ greeting }}</div>
              <div class="text-[13px] text-[#999]">{{ dayjs(weatherData?.currentDate).format('YYYY年M月DD日 dddd') }} 南京 天气多云</div>
            </div>
          </div>
          <el-input
            v-model="searchWord"
            @keydown.enter.stop="handleSearchUp"
            class="w-96 h-10 search-box cursor-pointer"
            size="large"
            placeholder="请输入...">
            <template #suffix>
            </template>
          </el-input>
        </div>
      </el-header> -->
      <el-container class="px-5 flex gap-3 flex-1 overflow-hidden">
        <div class="w-1/3 min-w-300px flex flex-col gap-3 bg-transparent m-0 overflow-hidden">
          <div class="grow-0 rounded-lg">
            <div class="w-full overflow-hidden">
              <FullPageSwiper />
              <!-- <el-scrollbar class="w-full bg-[#fff] rounded-10px p-24px flex items-center gap-x-6">
                <div class="flex items-center">
                  <div
                    v-for="(item, index) in ApplicationList"
                    :key="index"
                    class="flex flex-col items-center justify-center h-full cursor-pointer min-w-[70px]"
                    @click="item.path ? $router.push(item.path) : () => {}">
                    <SvgIcon :icon="item?.meta?.icon as string" :size="40" />
                    <p class="text-[12px] truncate pt-3">{{ item?.meta?.title }}</p>
                  </div>
                </div>
              </el-scrollbar> -->
              <!-- <div class="w-300px">
                <NotepadLoading />
              </div> -->
            </div>
          </div>
          <!-- 我的日程 -->
          <MySchedule class="grow-2" />
          <!-- 消息通知 -->
          <MessageNoticeList class="grow-1" />
        </div>
        <el-main class="bg-white rounded-lg flex flex-1 flex-col">
          <!-- tab切换 -->
          <el-tabs class="customTabs" v-model="activeTab" type="card">
            <el-tab-pane v-for="item in TABS" :key="item.value" :label="item.label" :name="item.value"></el-tab-pane>
          </el-tabs>
          <!-- 待我审核 -->
          <div class="w-full h-full overflow-hidden flex flex-col" v-if="activeTab === 0">
            <PendingApproval />
          </div>
          <!-- 待整改问题 -->
          <div class="w-full h-full overflow-hidden flex flex-col" v-if="activeTab === 1">
            <CheckProblem />
          </div>
          <div class="w-full h-full overflow-hidden flex flex-col" v-if="activeTab === 2">
            <!-- 施工动态 -->
            <ConstructionUpdates />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>
<style scoped lang="scss">
.common-layout {
  //font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
  height: calc(100vh - 60px);
  .username {
    font-weight: 650;
    font-style: normal;
    font-size: 15px;
  }
  .weather {
    font-weight: 400;
    font-style: normal;
    font-size: 13px;
    color: #999999;
  }
  .search-box {
    :deep(.el-input__wrapper) {
      box-shadow: none;
    }
  }
  :deep(.el-card) {
    border: none;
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

.card_header {
  height: 30px;
  background: linear-gradient(to bottom, #ffb163, #ff8873);
  font-size: 14px;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-container {
  padding: 0 16px;
}

.operate-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translate(-20px, -50%);
}

.rest-w {
  width: calc(100% - 80px);
}

.pad-lef-16 {
  padding-left: 16px;
}

.check-question-item {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translate(0, -50%);
}
</style>
