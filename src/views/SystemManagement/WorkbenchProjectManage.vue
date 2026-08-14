<script setup lang="ts">
// 参见三方工作台
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { useGetSectionFilterConfig } from '@/data/permissionData';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
const sectionStore = useSectionStore();
const { sectionList, projectList, orgList } = storeToRefs(sectionStore);
import { ref, onMounted, onUnmounted, reactive, watch } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { dayjs } from 'element-plus';
import { type RouteRecordRaw } from 'vue-router';
import MySchedule from './components/MySchedule.vue';
import 'dayjs/locale/zh-cn'; // 引入中文语言包
dayjs.locale('zh-cn');
import ToDoList from './components/ToDoList.vue';
import FullPageSwiper from './components/FullPageSwiper.vue';
import RiskSourcesPie from './components/RiskSourcesPie.vue'; // 风险源动态辨识
import ConstructionSchedule from './components/ConstructionSchedule.vue';
import ReminderMatters from './components/reminderMatters.vue';
const { routesRegistry } = storeToRefs(usePermissionStore());

const greeting = ref<string>('');
const messageList = ref<NoticeInfoType[]>([]);
const personnelDateSelect = reactive({
  year: '',
  date: '',
});
const requestParams = ref({});
import { getMyNoticeSend } from '@/data/globalData';
import { uniqBy } from 'lodash';
import MessageNoticeList from '@/components/biz/MessageNoticeList.vue';

const ApplicationList = ref<RouteRecordRaw[]>([]);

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

watch(
  () => personnelDateSelect.date,
  async (newVal) => {
    if (newVal) {
      const selectedYear = new Date(newVal).getFullYear().toString();
      personnelDateSelect.year = selectedYear;
    }
  }
);
// 项目名称 选项
const projectOptions = ref<{ value: string; label: string }[]>([]);
// 标段号 选项
const sectionOptions = ref<{ value: string; label: string }[]>([]);

// 初始化时 显示所有项目、标段选项
const initeOptions = () => {
  projectOptions.value = projectList.value?.map((item) => ({ label: item.name, value: item.id })) || [];
  sectionOptions.value = [];
};

if (!sectionList.value || sectionList.value?.length === 0) {
  const { getSectionFilterConfigResult } = useGetSectionFilterConfig({
    onSuccess() {
      // areaList.value = getSectionFilterConfigResult.value?.data?.areaList; // 地区list
      // supervisionList.value = getSectionFilterConfigResult.value?.data?.sysSupervisionBOList; // 监管单位list
      const newProjectList = getSectionFilterConfigResult.value?.data?.sysProjectVOList || [];
      const newSectionList = getSectionFilterConfigResult.value?.data?.sysOrgVOList || [];

      sectionStore.projectList = newProjectList;
      sectionStore.sectionList = newSectionList;
      projectList.value = newProjectList;
      sectionList.value = newSectionList;
    },
  });
} else {
  initeOptions();
}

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
    <div class="common-layout flex flex-col flex flex-1 overflow-hidden pt-4">
      <div class="px-5 flex gap-3 flex-1 overflow-hidden">
        <div class="w-2/8 shrink-0 flex flex-col gap-3 bg-transparent overflow-hidden">
          <div class="grow-0 rounded-lg">
            <div class="w-full overflow-hidden">
              <!-- 轮播 -->
              <FullPageSwiper />
            </div>
          </div>
          <!-- 我的会议 -->
          <MySchedule class="grow-2" />
          <!-- 消息通知 -->
          <MessageNoticeList class="grow-1" />
        </div>
        <div class="flex flex-1 flex-col gap-3 overflow-hidden">
          <!-- 提醒事项 -->
          <ReminderMatters />
          <div class="bg-white rounded-lg flex flex-1 flex-col overflow-hidden">
            <!-- 施工计划 -->
            <ConstructionSchedule />
          </div>
        </div>

        <div class="w-2/8 shrink-0 flex flex-col gap-3 bg-transparent overflow-hidden">
          <!-- 待办事项 -->
          <div class="grow-0 rounded-lg h-50% to-DoList overflow-hidden py-[12px] px-[16px]">
            <ToDoList class="flex-1 min-h-0 overflow-hidden" />
          </div>
          <!-- 风险源动态辨识 -->
          <div class="grow-0 rounded-lg h-50% bg-[#fff]">
            <div style="flex-shrink: 0" class="flex flex-col flex-1 h-[80%]">
              <RiskSourcesPie :orgCode="orgList?.map((item) => item.code).join(',')" :bar-Data="requestParams" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.common-layout {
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
.to-DoList {
  background: linear-gradient(180deg, rgba(223, 229, 255, 1) 1%, rgba(255, 255, 255, 1) 21%);
}
.construction-schedule {
  width: 30% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}
.risk-identification {
  width: 55% !important;
  :deep(.el-input__wrapper) {
    width: 100% !important;
  }
}
</style>
