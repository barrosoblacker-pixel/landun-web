<template>
  <div class="productionScreenPage">
    <dv-loading class="screenPage-loading" v-if="loading">Loading...</dv-loading>
    <template v-else>
      <div class="header">
        <div class="header-count">
          <div class="header-count-item flex justify-start items-center" v-for="(o, index) in staticInfoList" :key="index">
            <div class="header-count-item-icon">
              <SvgIcon :icon="o.icons" style="width: 3rem; height: 3rem" />
            </div>
            <div class="header-count-item-text flex-1 flex flex-col justify-start text-left">
              <div class="item-num">{{ o.num }}</div>
              <div class="item-label">{{ o.name }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="main">
        <div class="main-bg w-2/8" style="display: flex; flex-direction: column">
          <!-- 大屏左侧部分 -->
          <div class="main-left flex flex-col h-100%">
            <!-- 作业人员 -->
            <div class="workers h-23% flex flex-col">
              <div class="title-wrapper">
                <SvgIcon :icon="'tag'" style="width: 6rem; height: 2.5rem" />
                <div class="main-left-title">作业人员</div>
              </div>
              <div class="flex gap-2 flex-1">
                <div class="w-33% special-workers flex flex-col justify-center items-center">
                  <div class="workers-num">{{ specialPersonnel?.num ?? 0 }}</div>
                  <div class="workers-label">特种作业人员</div>
                </div>
                <div
                  v-if="displayedWorkers?.length > 0"
                  class="flex-1 gap-2"
                  style="display: grid; grid-template-columns: 100%; grid-template-rows: repeat(3, 1fr)">
                  <div
                    v-for="(item, index) in displayedWorkers"
                    :key="`${currentPageIndex}-${index}`"
                    class="flex justify-between workersList items-center"
                    :style="{ backgroundColor: item.background, color: item.color }">
                    <div>{{ item.name }}</div>
                    <div>{{ item.num }}</div>
                  </div>
                </div>
                <div class="h-full flex justify-center items-center" v-else style="position: relative; margin: 0 auto">
                  <div class="empty-text">
                    <div class="color-[#098cff]" style="position: absolute; top: 0.8rem; left: 1rem">暂无数据</div>
                    <img src="@/assets/icons/screenIcons/empty.png" alt="" />
                  </div>
                </div>
              </div>
            </div>

            <!-- 检查问题 -->
            <div class="checkIssue flex-1 flex flex-col overflow-hidden">
              <div class="checkIssue-title-wrapper">
                <div class="flex items-center">
                  <SvgIcon :icon="'tag'" style="width: 6rem; height: 2.5rem" />
                  <div class="main-left-title">检查问题</div>
                </div>

                <!-- <div class="time-selector my-date-picker-wrapper">
                  <el-date-picker
                    popper-class="my-date-picker-wrapper"
                    size="small"
                    clear-icon
                    v-model="checkTimeRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    format="YYYY-MM-DD"
                    placement="left"
                    value-format="YYYY-MM-DD"
                    class="time-box" />
                </div> -->
              </div>
              <div style="flex-shrink: 0" class="flex flex-col flex-1 min-h-0">
                <!-- 检查问题柱状图 -->
                <CheckIssuePie
                  :pie-data="requestParams"
                  :selectProjectId="selectProjectId"
                  :checkTimeRange="checkTimeRange"
                  :orgCode="orgList.map((item) => item.code).join(',')"
                  :projectName="orgList.map((item) => item.name).join(',')"
                  class="flex-1 min-h-0 overflow-hidden" />
                <CheckIssueList :requestParams="requestParams" :checkTimeRange="checkTimeRange" class="flex-1 min-h-0 overflow-hidden" />
              </div>
            </div>
          </div>
        </div>

        <!-- 大屏中间部分 -->
        <div class="flex-1 main-center">
          <div class="main-bg main-center-top flex-1">
            <!-- 安全生产 -->
            <safetyProduction :safetyParams="requestParams" />
          </div>

          <div class="main-bg main-center-bottom h-35% flex flex-col gap-[0.4rem]">
            <div class="title-wrapper">
              <SvgIcon :icon="'tag'" style="width: 6rem; height: 2.5rem" />
              <div class="main-center-title">参建单位</div>
            </div>

            <participatingUnits :selectProjectId="selectProjectId" class="flex-1" />
          </div>
        </div>

        <!-- 大屏右侧部分 -->
        <div class="main-bg w-2/8">
          <div class="main-right flex flex-col h-100%">
            <!-- 船机设备 -->
            <div class="marine-equipment h-23% flex flex-col">
              <div class="title-wrapper">
                <SvgIcon :icon="'tag'" style="width: 6rem; height: 2.5rem" />
                <div class="main-right-title">船机设备</div>
              </div>
              <div class="flex gap-2 flex-1">
                <div class="flex-1 flex flex-col gap-2">
                  <div
                    v-for="(item, index) in deviceList"
                    :key="index"
                    class="flex justify-between deviceList items-center"
                    :style="{ backgroundColor: item.background, color: item.color }">
                    <div>{{ item.label }}</div>
                    <div>{{ item.num }}</div>
                  </div>
                </div>
                <div class="w-33% special-equipment flex flex-col justify-center items-center">
                  <div class="special-num">{{ specialEquipment.num }}</div>
                  <div class="special-label">{{ specialEquipment.label }}</div>
                </div>
              </div>
            </div>
            <!-- 风险源动态辨识 -->
            <div class="high-risk flex-1 flex flex-col overflow-hidden">
              <div class="high-risk-title-wrapper">
                <div class="flex items-center">
                  <SvgIcon :icon="'tag'" style="width: 6rem; height: 2.5rem" />
                  <div class="high-risk-title-label">风险源动态辨识</div>
                </div>

                <div class="time-selector my-month-picker-wrapper">
                  <el-date-picker
                    :teleported="false"
                    size="small"
                    style="width: 100%"
                    value-format="YYYY-MM"
                    v-model="currentMonth"
                    type="month"
                    :clearable="false"
                    placeholder="请选择" />
                </div>
              </div>
              <div style="flex-shrink: 0" class="flex flex-col flex-1 min-h-0">
                <!-- 较大风险饼图 -->
                <HighRiskBar
                  :orgCode="orgList.map((item) => item.code).join(',')"
                  :bar-Data="requestParams"
                  :currentMonth="currentMonth"
                  class="flex-1 min-h-0 overflow-hidden" />
                <HighRiskList :requestParams="requestParams" :currentMonth="currentMonth" class="flex-1 min-h-0 overflow-hidden" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import safetyProduction from './components/safetyProduction.vue'; //安全生产
import participatingUnits from './components/participatingUnits.vue'; //参建单位
import HighRiskBar from './components/HighRiskBar.vue';
import HighRiskList from './components/HighRiskList.vue';
import CheckIssuePie from './components/CheckIssuePie.vue'; //检查问题柱状图
import CheckIssueList from './components/CheckIssueList.vue';
import useFullscreen from './components/useFullscreen';
const { toggleFullscreen } = useFullscreen();

// 使用store
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const { projectId: selectProjectId, supervisionId: selectSupervisionId, orgList } = storeToRefs(sectionStore);

import { screenOrgTitle, personnelStatistics, deviceStatistics } from '@/data/screen/screen';

const loading = ref(true);
const currentMonth = ref();

const checkTimeRange = ref([]);
const requestParams = ref({});
import dayjs from 'dayjs';

// 初始化图表展示近五日数据
const initDateRange = () => {
  const now = dayjs();
  const beforeDays = now.subtract(4, 'day');
  const endMonth = now.format('YYYY-MM-DD');
  const startMonth = beforeDays.format('YYYY-MM-DD');
  checkTimeRange.value = [startMonth, endMonth];

  const lastMonth = dayjs().subtract(1, 'month').format('YYYY-MM');
  // 默认查上个月数据
  currentMonth.value = lastMonth;
};

const initStaticInfoList = [
  {
    name: '监理合同段',
    num: '0',
    icons: 'supervision',
  },
  {
    name: '施工合同段',
    num: '0',
    icons: 'supervision',
  },
  {
    name: '管理人员',
    num: '0',
    icons: 'administrators',
  },
  {
    name: '专职安全员',
    num: '0',
    icons: 'fullTime_staff',
  },
  {
    name: '在场作业人员',
    num: '0',
    icons: 'operators',
  },
  {
    name: '在场船机设备',
    num: '0',
    icons: 'Ship_machinery',
  },
];

const staticInfoList = ref([...initStaticInfoList]);

const specialPersonnel = ref({});

const fixedStyles = [
  {
    color: '#85D0FF',
    background: 'rgba(0, 137, 235, 0.5)',
  },
  {
    color: '#FFAA2A',
    background: 'rgba(255, 200, 89, 0.38)',
  },
  {
    color: '#DA37FF',
    background: 'rgba(218, 55, 255, 0.5)',
  },
];

// 作业人员
const workersList = ref([]);

// 船机设备列表
const deviceList = ref([
  {
    label: '关键设备',
    key: 'keyEquipment',
    num: '0',
    color: '#00E187',
    background: 'rgba(0, 184, 113, 0.47)',
  },
  {
    label: '主要设备',
    key: 'mainEquipment',
    num: '0',
    color: '#FFAA2A',
    background: 'rgba(255, 200, 89, 0.38)',
  },
  {
    label: '一般设备',
    key: 'equipmentAwaitingAcceptance',
    num: '0',
    color: '#DA37FF',
    background: 'rgba(218, 55, 255, 0.5)',
  },
]);

const specialEquipment = ref({
  num: '0',
  label: '特种设备',
});

// 抬头标段统计数据
const getScreenOrgTitle = async () => {
  if (!requestParams.value.projectIds || requestParams.value.projectIds.length === 0) {
    return;
  }
  const { data } = await screenOrgTitle(requestParams.value);
  const list = data;
  const iconsMap = {};
  initStaticInfoList.forEach((item) => {
    iconsMap[item.name] = item.icons;
  });
  if (list?.length > 0) {
    const mergedData = list.map((item) => {
      return { ...item, icons: iconsMap[item.name] };
    });
    staticInfoList.value = mergedData;
  } else {
    staticInfoList.value = initStaticInfoList;
  }
  return data;
};

// 作业人员统计数据
const getPersonnelStatistic = async () => {
  try {
    const { data } = await personnelStatistics(requestParams.value);
    specialPersonnel.value = data[0];
    let first = data.slice(1);
    if (Array.isArray(first)) {
      const workersWithStyle = first.map((item, index) => {
        const styleIndex = index % fixedStyles.length;
        return {
          ...item,
          ...fixedStyles[styleIndex],
        };
      });
      workersList.value = workersWithStyle;
    } else {
      workersList.value = first || [];
    }
    return data;
  } catch (error) {
    console.error('获取人员统计数据失败：', error);
    workersList.value = [];
    return [];
  }
};

// 更新设备列表数据
const updateDeviceList = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return;
  }

  deviceList.value.forEach((localItem) => {
    const label = data.find((item) => item.name === localItem.label);
    if (label) {
      localItem.num = label.num || '0';
    }
  });

  const specialItem = data.find((item) => item.name === '特种设备');
  if (specialItem) {
    specialEquipment.value.num = specialItem.num || '0';
  }
};

// 船机设备统计数据
const getDeviceStatistics = async () => {
  try {
    const res = await deviceStatistics(requestParams.value);
    const list = res?.data || res;
    updateDeviceList(list);
    return list;
  } catch (error) {
    console.error(error);
    return [];
  }
};

// 监听是否按下F11打开全屏
const handleKeyDown = (e) => {
  if (e.key === 'F11') {
    e.preventDefault();
    toggleFullscreen(document.body);
  }
};

// 轮播相关
const currentPageIndex = ref(0);
let carouselInterval = null;

// 计算当前应显示的 3 条数据
const displayedWorkers = computed(() => {
  if (!workersList.value || workersList.value.length <= 3) {
    return workersList.value || [];
  }

  const pageSize = 3;
  const start = currentPageIndex.value * pageSize;
  return workersList.value.slice(start, start + pageSize);
});

// 启动/重置轮播
const startCarousel = () => {
  if (carouselInterval) clearInterval(carouselInterval);
  carouselInterval = null;

  if (workersList.value?.length > 3) {
    carouselInterval = setInterval(() => {
      currentPageIndex.value = (currentPageIndex.value + 1) % Math.ceil(workersList.value.length / 3);
    }, 2000);
  }
};

const fetchAllApiData = async () => {
  if (!requestParams.value) {
    return;
  }
  loading.value = true;
  try {
    await Promise.all([getScreenOrgTitle(), getPersonnelStatistic(), getDeviceStatistics()]);
  } catch (error) {
    console.error('接口批量加载失败：', error);
  } finally {
    loading.value = false;
  }
};

watch(
  workersList,
  () => {
    currentPageIndex.value = 0; // 重置页码
    startCarousel();
  },
  { immediate: true }
);
// 监听下拉选择项目、标段id
watch(
  [orgList, selectSupervisionId],
  ([newOrgList, newSupervisionId]) => {
    requestParams.value = {
      orgIds: newOrgList?.map((item) => item?.id ?? '').filter(Boolean),
      projectIds: newOrgList?.map((item) => item?.projectId ?? '').filter(Boolean),
      supervisionId: newSupervisionId,
    };

    fetchAllApiData();
  },
  { immediate: true, deep: true }
);

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});

onMounted(() => {
  initDateRange();
  window.addEventListener('keydown', handleKeyDown);
});
</script>
<style scoped lang="scss">
.productionScreenPage {
  height: 100%;
  width: 100%;
  font-style: normal;
  padding-top: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .header {
    &-count {
      display: flex;
      gap: 0.5rem;
      &-item {
        width: 100%;
        display: flex;
        flex-direction: row;
        align-items: center;
        background-image: url('@/assets/icons/screenIcons/top_tab.svg');
        background-repeat: no-repeat;
        background-position: center center;
        background-size: cover;
        border-radius: 11px;
        padding: 0 2rem;
        flex: auto;
        color: rgba(255, 255, 255, 0.8);
        height: 9vh;

        &-icon {
          padding: 2rem 0;
          display: flex;
          justify-content: start;
        }

        &-text {
          .item-num {
            font-weight: 500;
            font-style: normal;
            font-size: 1.8rem;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .item-label {
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.9rem;
          }
        }
      }
    }
  }

  .main {
    color: rgba(255, 255, 255, 0.8);
    font-size: 1rem;
    flex-grow: 1;
    height: calc(100% - 110px);
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    overflow: hidden;

    &-bg {
      position: relative;
      z-index: 1;
      border-radius: 25px;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-image: url('@/assets/icons/screenIcons/side_bg.svg');
        background-repeat: no-repeat;
        background-position: center center;
        background-size: cover;
        opacity: 0.5;
        z-index: -1;
        border-radius: inherit;
      }
    }
    .main-left {
      padding: 0 0.8rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;

      .title-wrapper {
        display: flex;
        align-items: center;
        position: relative;
        height: 2.5rem;
      }

      .main-left-title {
        margin-left: -4rem;
        font-size: 1rem;
        z-index: 1;
        color: rgba(255, 255, 255, 0.8);
      }
      .workers {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;

        .special-workers {
          color: #ff7878;
          background: rgba(255, 122, 122, 0.5);
          border-radius: 12px;
          background-image: url('@/assets/icons/screenIcons/special-workers.svg');
          background-repeat: no-repeat;
          background-position: left 1rem center;
          padding: 0.5rem 1rem;
          background-size: 35% auto;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          .workers-num {
            font-weight: 550;
            font-size: 1.8rem;
            padding-bottom: 0.5rem;
            font-weight: 700;
          }
        }
        .workersList {
          z-index: 1;
          border-radius: 0.4rem;
          /* 移除 flex: 1，避免自动撑开高度 */
          //height: 36px; /* 固定每个条目的高度，与 grid-template-rows 对应 */
          background-repeat: no-repeat;
          background-position: center center;
          background-size: cover;
          padding: 0 0.8rem;
          display: flex; /* 确保内部内容居中 */
          align-items: center;
          justify-content: space-between;

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0.5;
            z-index: -1;
          }
        }
      }
      .checkIssue {
        &-title-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          height: 2.5rem;
        }
        .time-selector {
          z-index: 1;
          width: 12rem !important;
          :deep(.el-range-editor.el-input__wrapper) {
            width: 12rem;
            border-radius: 20px;
            background-color: #073f6f;
            opacity: 1;
          }
          :deep(el-input__prefix) {
            display: none;
          }
          :deep(.el-date-editor .el-range-input) {
            width: 5rem !important;
            color: rgba(255, 255, 255, 0.8);
          }
          :deep(.el-range-separator) {
            color: rgba(255, 255, 255, 0.8);
          }
        }
      }
    }

    .main-center {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex-shrink: 0;
      .title-wrapper {
        display: flex;
        align-items: center;
        position: relative;
        height: 2.5rem;
      }

      .main-center-title {
        margin-left: -4rem;
        font-size: 1rem;
        z-index: 1;
        color: rgba(255, 255, 255, 0.8);
      }
      &-top {
        padding: 1rem;
      }

      &-bottom {
        padding: 0.5rem 1rem;
        position: relative;

        &-title {
          position: absolute;
          top: 1.8rem;
          left: 3.5rem;
          font-size: 1rem;
        }
      }
    }

    .main-right {
      padding: 0 0.8rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      flex-shrink: 0;
      .title-wrapper {
        display: flex;
        align-items: center;
        position: relative;
        height: 2.5rem; // 和图标高度一致
      }

      // 船机设备的标题
      .main-right-title {
        margin-left: -4rem;
        font-size: 1rem;
        z-index: 1;
        color: rgba(255, 255, 255, 0.8);
      }

      .marine-equipment {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;

        .deviceList {
          z-index: 1;
          border-radius: 0.4rem;
          padding: 0 0.8rem;
          flex: 1;
          background-repeat: no-repeat;
          background-position: center center;
          background-size: cover;

          &::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            opacity: 0.5;
            z-index: -1;
          }
        }
      }

      .special-equipment {
        // 保持原有样式
        color: #52baff;
        background: rgba(0, 153, 255, 0.42);
        border-radius: 12px;
        background-image: url('@/assets/icons/screenIcons/machinery.png');
        background-repeat: no-repeat;
        background-position: right 1rem center;
        padding: 0.5rem;
        background-size: 38% auto;

        .special-num {
          font-weight: 550;
          font-size: 1.8rem;
          padding-bottom: 0.5rem;
        }
      }

      .high-risk {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        flex-shrink: 0;
        z-index: 1;
        &-title-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          height: 2.5rem;
        }

        .high-risk-title-label {
          margin-left: -4rem;
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.8);
          z-index: 1;
        }

        .time-selector {
          width: 7rem !important;
          :deep(.el-input__wrapper) {
            // width: 8rem;
            border-radius: 20px;
            background-color: #073f6f;
            opacity: 1;
          }
          :deep(el-input__prefix) {
            display: none;
          }
          :deep(.el-input__inner) {
            border: 0;
            outline: none;
            color: rgba(255, 255, 255, 0.8);
          }
        }
      }
    }
  }
}
</style>
<style>
.my-month-picker-wrapper .el-picker-panel {
  background-color: #0d3c68 !important;
}
.my-month-picker-wrapper .el-picker-panel__icon-btn {
  color: rgba(255, 255, 255, 0.8) !important;
}
.my-month-picker-wrapper .el-date-picker__header-label {
  color: rgba(255, 255, 255, 0.8) !important;
}
.my-month-picker-wrapper .el-month-table td .el-date-table-cell__text {
  color: rgba(255, 255, 255, 0.8) !important;
}
.screenPage-loading .loading-tip {
  color: rgba(255, 255, 255, 0.8) !important;
  font-size: 1.2rem !important;
}
</style>
