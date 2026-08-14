<template>
  <div class="surveillance-table-content w-full h-full overflow-hidden flex flex-col" v-loading="loading">
    <!--
      文件夹模式：显示多视频列表
      注：不能直接将 SearchForm、BasePagination 与 视频画面展示 模块一起包裹 否则会导致文件夹模式无法展示监控画面
    -->
    <SearchForm
      v-show="!isCameraMode"
      :customKey="'name'"
      :form-config="formConfig"
      ref="SearchFormRef"
      class="monitor-search-form"
      placeholder="设备名称"
      @search="queryPageFun"
      @reset="() => (pagination = { pageNumber: 1, pageSize: segmentedValue })"
      @value-change="(val) => (searchParams = { ...searchParams, ...val })">
      <template #titleContent>
        <div class="table-top">
          <div class="mr-5 title">设备监控画面</div>
          <div>
            <!-- 分屏切换 单屏/四分屏/九分屏 -->
            <el-segmented @change="handleSegmentedChange" v-model="segmentedValue" :options="segmentedOptions" />
          </div>
          <div class="item-right">
            <!-- 在/离线 -->
            <el-radio-group @change="handleRadioChange" v-model="radioValue" :options="objectToEnum(STATE_MAP)" />
          </div>
        </div>
      </template>
    </SearchForm>

    <!-- 视频画面展示 -->
    <div class="flex-box flex-1" :class="`flex-box-${segmentedValue}`" v-show="!isCameraMode && total > 0">
      <div class="flex-item" v-for="(video, index) in displayVideos" :key="`player-${index}`" :class="`flex-item-${segmentedValue}`">
        <div class="video-wrapper">
          <div class="video-state" :class="video.state === '0' ? 'state-online' : 'state-offline'">
            <span class="state-dot"></span>
            <span class="state-text">{{ video.state === '0' ? '在线' : '离线' }}</span>
          </div>
          <div class="video-name">{{ video.cameraName }}</div>
          <div class="player-container" :id="`player-${index}`"></div>
        </div>
      </div>
    </div>
    <div class="empty-monitor flex-1 w-full flex items-center justify-center" v-show="!isCameraMode && total == 0">
      <el-empty />
    </div>

    <!-- 分页 -->
    <BasePagination
      v-show="!isCameraMode && total > 0"
      v-model:page="pagination.pageNumber"
      v-model:limit="pagination.pageSize"
      :total="total"
      :field-props="{ layout: 'total, prev, pager, next, jumper' }"
      @change="queryPageFun" />

    <!-- 摄像头模式：显示单个摄像头详情 -->
    <div class="camera-mode-container" v-if="isCameraMode">
      <!-- 头部 -->
      <div class="camera-mode-header">
        <div class="flex items-center gap-x-5px cursor-pointer" @click="handleBackToFolder">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <div class="text-[17px]">{{ '返回' }}</div>
        </div>
        <div class="text-[16px] font-bold text-[#333333]">{{ cameraInfos.cameraName }}</div>
        <div class="flex items-center gap-3">
          <div class="tig-rec cursor-pointer" @click="togglePlaybackMode">{{ isPlaybackMode ? '查看直播' : '查看回放' }}</div>
          <div class="video-state" :class="cameraInfos.state === '0' ? 'state-online' : 'state-offline'">
            <span class="state-dot"></span>
            <span class="state-text">{{ cameraInfos.state === '0' ? '在线' : '离线' }}</span>
          </div>
        </div>
      </div>

      <!-- 视频画面展示 -->
      <div class="camera-mode-content">
        <el-empty v-show="cameraDisplayVideos.length == 0" />
        <div class="video-container" :class="videoContainerClass">
          <div class="video-item" v-for="(video, index) in cameraDisplayVideos" :key="`camera-player-${index}`">
            <div class="video-wrapper">
              <div class="player-container" :id="`camera-player-${index}`"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { EZUIKitPlayer } from 'ezuikit-js';
import dayjs from 'dayjs';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { bscDeviceDirectoryManagementVideoStream, bscDeviceDirectoryManagementVideoStreamDetails } from '@/data/VideoSurveillance/videoSurveillance';
import { STATE_MAP } from '../../constants';
import { objectToEnum } from '@/utils/utils';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

const emits = defineEmits(['resetCurrentKey']);

// 模式状态
const isCameraMode = ref(false); // 是否为摄像头模式
const cameraInfos = ref({}); // 摄像头信息
const cameraPlayerInstances = ref({}); // 摄像头播放器实例
const isPlaybackMode = ref(false); // 是否为回放模式

// 摄像头回放相关数据
const cameraRecData = ref({
  type: '1', // 1-预览，2-本地录像回放，3-云存储录像回放
  playbackSpeed: null,
  startTime: null,
  stopTime: null,
});

const playerInstances = ref({});
const destroyAllPlayers = () => {
  Object.values(playerInstances.value).forEach((player) => {
    if (player?.destroy) {
      player.destroy();
    }
  });
  playerInstances.value = {};
};

const initEezuikitPlayers = async () => {
  await nextTick();
  destroyAllPlayers();
  displayVideos.value.forEach((device, index) => {
    if (!document.getElementById(device.id)) return;
    playerInstances.value[index] = new EZUIKitPlayer({
      ...device,
    });
  });
};

const segmentedValue = ref(9);

const pagination = ref({
  pageNumber: 1,
  pageSize: segmentedValue.value,
  total: 0,
});
const total = ref(0);
const SearchFormRef = ref(null);
const tableData = ref([]);
const segmentedOptions = [
  {
    label: '单屏',
    value: 1,
  },
  {
    label: '四分屏',
    value: 4,
  },
  {
    label: '九分屏',
    value: 9,
  },
];
// 设备监控画面模式切换
const handleSegmentedChange = (val) => {
  // console.log('handleSegmentedChange ===>', val);
  pagination.value.pageNumber = 1;
  pagination.value.pageSize = val;
  queryPageFun(null);
};

const radioValue = ref('');
const handleRadioChange = (val) => {
  // console.log('handleRadioChange ===>', val);
  searchParams.value.state = val;
  queryPageFun(null);
};

const formConfig = ref([]);
const searchParams = ref({});

// 获取列表
const queryPageFun = (val, needResetSeg) => {
  wrapLoading(async () => {
    const params = {
      ...searchParams.value,
      ...pagination.value,
      ...val,
      equipmentDocumentId: folderInfo.value.id,
      type: '1', // 1-预览，2-本地录像回放，3-云存储录像回放 文件夹查看视频默认为1
      // orgId: orgId || '000000',
      // projectId: projectId || '000000',
    };
    console.log('queryPageFun params ===>', params);
    const res = await bscDeviceDirectoryManagementVideoStream(params);
    if (res.code == 200) {
      total.value = res?.total || res.rows.length;
      if (needResetSeg) {
        // 初次进入 及 点击文件夹 时重置分屏
        if (total.value == 0 || total.value > 5) {
          segmentedValue.value = 9;
        } else if (total.value == 1) {
          segmentedValue.value = 1;
        } else {
          segmentedValue.value = 4;
        }
      }

      tableData.value = res.rows
        .filter((item) => item.isTokenDateVos && item.isTokenDateVos.length > 0 && item.isTokenDateVos[0]?.url)
        .map((item, index) => ({
          id: `player-${index}`, // 视频容器ID
          cameraName: item.cameraName || `cameraName-${index}`,
          cameraId: item.cameraId || `cameraId-${index}`,
          state: item.state,
          width: '100%',
          height: '100%',
          template: 'simple', // simple: 极简版; pcLive: pc直播; pcRec: pc回放; mobileLive: 移动端直播; mobileRec: 移动端回放;security: 安防版; voice: 语音版;
          url: item.isTokenDateVos[0].url, // item 中的 code 为 200 时才会有能播放的url
          accessToken: item.token,
          channelNo: item.isTokenDateVos[0].channelNo,
          // staticPath: '/src/ezuikit_static', // 仅开发时使用 如要走流水线打包必须使用下面的路径
          staticPath: '/blueshield/file/view/static/ezuikit_static', // 非开发环境使用
          decoderType: 'v1', // 兼容性优先
          scaleMode: 1, // 等比适配
        }));

      initEezuikitPlayers();
    }
  });
};

const folderInfo = ref(null);

// 根据当前分屏模式计算要显示的视频列表
const displayVideos = computed(() => {
  const pageSize = segmentedValue.value;
  const startIndex = (pagination.value.pageNumber - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  return tableData.value.slice(startIndex, endIndex);
});

// 摄像头模式相关计算属性
const cameraDisplayVideos = computed(() => {
  return cameraInfos.value.displayVideos || [];
});

const videoContainerClass = computed(() => {
  const count = cameraDisplayVideos.value.length;
  if (count === 1) {
    return 'video-container-single';
  } else {
    return 'video-container-double';
  }
});

// 销毁摄像头播放器
const destroyCameraPlayers = () => {
  Object.values(cameraPlayerInstances.value).forEach((player) => {
    if (player?.destroy) {
      player.destroy();
    }
  });
  cameraPlayerInstances.value = {};
};

// 初始化摄像头播放器
const initCameraPlayers = async () => {
  await nextTick();
  destroyCameraPlayers();
  cameraDisplayVideos.value.forEach((video, index) => {
    const containerId = `camera-player-${index}`;
    if (!document.getElementById(containerId)) return;
    cameraPlayerInstances.value[index] = new EZUIKitPlayer({
      ...video,
      id: containerId,
    });
  });
};

// 切换回放模式
const togglePlaybackMode = () => {
  isPlaybackMode.value = !isPlaybackMode.value;
  if (isPlaybackMode.value) {
    // 切换到回放模式
    const today = dayjs().format('YYYY-MM-DD');
    const now = dayjs().format('HH:mm:ss');
    cameraRecData.value = {
      type: '3', // 云存储录像回放
      playbackSpeed: '1',
      startTime: `${today} 00:00:00`,
      stopTime: `${today} ${now}`,
    };
  } else {
    // 切换到直播模式
    cameraRecData.value = {
      type: '1', // 预览模式
      playbackSpeed: null,
      startTime: null,
      stopTime: null,
    };
  }
  getCameraInfo();
};

// 获取摄像头信息
const getCameraInfo = async () => {
  wrapLoading(async () => {
    const params = {
      ...cameraRecData.value,
      id: cameraInfos.value.id,
    };
    console.log('getCameraInfo params ===>', params);
    const res = await bscDeviceDirectoryManagementVideoStreamDetails(params);
    console.log('bscDeviceDirectoryManagementVideoStreamDetails res ===>', res);
    if (res.code == 200) {
      cameraInfos.value.displayVideos =
        res.data?.isTokenDateVos.map((item, index) => ({
          id: `camera-player-${index}`, // 视频容器ID
          cameraName: res.data?.cameraName,
          cameraId: res.data?.cameraId,
          status: cameraInfos.value.state,
          width: '100%',
          height: '100%',
          template: cameraRecData.value.type === '1' ? 'pcLive' : 'pcRec',
          url: item.url,
          accessToken: res.data?.token,
          channelNo: item.channelNo,
          // staticPath: '/src/ezuikit_static', // 仅开发时使用 如要走流水线打包必须使用下面的路径
          staticPath: '/blueshield/file/view/static/ezuikit_static', // 非开发环境使用
          decoderType: 'v1',
          scaleMode: 1,
        })) || [];

      // 初始化播放器
      initCameraPlayers();
    }
  });
};

// 处理摄像头点击
const handleCameraClick = (data) => {
  console.log('handleCameraClick data ===>', data);

  // 销毁文件夹模式的播放器
  destroyAllPlayers();

  // 切换到摄像头模式
  isCameraMode.value = true;
  cameraInfos.value = {
    id: data.isCamera ? data.id : data.cameraId,
    state: data.state,
    cameraName: data.isCamera ? data.deviceName : data.cameraName,
    displayVideos: [],
  };

  resetCameraLiveFun();

  getCameraInfo();
};

// 重置 直播模式 相关数据
const resetCameraLiveFun = () => {
  isPlaybackMode.value = false;
  cameraRecData.value = {
    type: '1', // 预览模式
    playbackSpeed: null,
    startTime: null,
    stopTime: null,
  };
};

// 返回文件夹模式
const handleBackToFolder = () => {
  // 销毁摄像头播放器
  destroyCameraPlayers();

  // 切换回文件夹模式
  isCameraMode.value = false;
  cameraInfos.value = {};

  // 如果之前有选中的文件夹，重新加载
  if (folderInfo.value?.id) {
    emits('resetCurrentKey', folderInfo.value?.id);
    queryPageFun(null, true);
  }
};

// 清除列表/摄像头数据
const clearTableDataFun = () => {
  destroyAllPlayers();
  destroyCameraPlayers();

  tableData.value = [];
  total.value = 0;
  pagination.value.pageNumber = 1;
  pagination.value.pageSize = segmentedValue.value;

  cameraInfos.value = {};
  cameraPlayerInstances.value = {};
  resetCameraLiveFun();
};

defineExpose({
  getListInfo: async (node) => {
    // 如果是摄像头，切换到摄像头模式
    if (node.isCamera) {
      handleCameraClick(node);
    } else {
      // 如果是文件夹，切换到文件夹模式
      if (isCameraMode.value) {
        destroyCameraPlayers();
        isCameraMode.value = false;
        cameraInfos.value = {};
      }
      folderInfo.value = node;
      if (folderInfo.value?.id) {
        await queryPageFun(null, true);
      }
      console.log('getListInfo folderInfo ===>', folderInfo.value);
    }
  },
  handleCameraClick,
  clearTableDataFun,
});

watch(
  () => [displayVideos.value, segmentedValue.value, pagination.value.pageNumber],
  () => {
    if (!isCameraMode.value) {
      initEezuikitPlayers();
    }
  },
  { deep: true }
);

// 监听摄像头视频列表变化
watch(
  () => cameraDisplayVideos.value,
  () => {
    if (isCameraMode.value) {
      initCameraPlayers();
    }
  },
  { deep: true }
);

onMounted(() => {
  if (!isCameraMode.value) {
    initEezuikitPlayers();
  }
});

onBeforeUnmount(() => {
  destroyAllPlayers();
  destroyCameraPlayers();
});
</script>

<style lang="scss" scoped>
.table-top {
  width: calc(100vw - 800px);
  min-width: 450px;
  display: flex;

  .title {
    line-height: 32px;
  }

  .item-right {
    margin-left: auto;
  }
}

.flex-box {
  max-height: calc(100vh - 235px);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
  overflow-y: auto;
  align-content: flex-start;

  // 单屏模式
  &.flex-box-1 {
    .flex-item {
      width: 100%;
      height: calc(100% - 16px);
      min-height: calc(100vh - 251px);
    }
  }

  // 四分屏模式 (2x2)
  &.flex-box-4 {
    .flex-item {
      width: calc(50% - 4px);
      height: calc(50% - 4px);
      min-height: calc((100vh - 251px) / 2 - 4px);
    }
  }

  // 九分屏模式 (3x3)
  &.flex-box-9 {
    .flex-item {
      width: calc(33.333% - 6px);
      height: calc(33.333% - 6px);
      min-height: calc((100vh - 251px) / 3 - 6px);
    }
  }

  .flex-item {
    position: relative;
    background-color: #000;
    border-radius: 4px;
    overflow: hidden;
    flex-shrink: 0;

    .video-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .player-container {
        width: 100%;
        height: 100%;
      }
      // 右上角状态
      .video-state {
        position: absolute;
        top: 8px;
        right: 8px;
        display: flex;
        align-items: center;
        gap: 4px;
        color: #fff;
        font-size: 12px;
        background-color: rgba(0, 0, 0, 0.5);
        padding: 2px 8px;
        border-radius: 2px;
        z-index: 10;

        .state-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }

        &.state-online {
          .state-dot {
            background-color: #52c41a;
          }
        }

        &.state-offline {
          .state-dot {
            background-color: #ff4d4f;
          }
        }

        .state-text {
          font-size: 12px;
        }
      }
      // 底部设备名称
      .video-name {
        position: absolute;
        bottom: 8px;
        left: 8px;
        right: 40px;
        color: #fff;
        font-size: 12px;
        // background-color: rgba(0, 0, 0, 0.5);
        padding: 4px 8px;
        border-radius: 2px;
        z-index: 10;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}

:deep(.table-top .el-radio) {
  margin-right: 10px !important;
}

// 摄像头模式样式
.camera-mode-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.camera-mode-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e4e7ed;
  background-color: #fff;
}

.camera-mode-content {
  flex: 1;
  overflow: hidden;
  padding: 16px;
}

.video-container {
  flex: 1;
  display: flex;
  gap: 8px;
  min-height: 0;
  height: 100%;

  &.video-container-single {
    justify-content: center;
    align-items: center;

    .video-item {
      width: 100%;
      max-width: 1200px;
      // height: 100%;
      height: 400px;
    }
  }

  &.video-container-double {
    .video-item {
      flex: 1;
      min-width: 0;
      // height: 100%;
      height: 400px;
    }
  }

  .video-item {
    position: relative;
    background-color: #000;
    border-radius: 4px;
    overflow: hidden;
    min-height: 300px;

    .video-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .player-container {
        width: 100%;
        height: 100%;
      }
    }
  }
}

// 查看回放按钮
.tig-rec {
  font-size: 14px;
  color: #3f97f8;
  padding: 4px 12px;
  border: 1px solid #3f97f8;
  border-radius: 4px;
  transition: all 0.3s;

  &:hover {
    background-color: #3f97f8;
    color: #fff;
  }
}

// 视频状态
.video-state {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #fff;
  font-size: 12px;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 2px 8px;
  border-radius: 2px;

  .state-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;
  }

  &.state-online {
    .state-dot {
      background-color: #52c41a;
    }
  }

  &.state-offline {
    .state-dot {
      background-color: #ff4d4f;
    }
  }

  .state-text {
    font-size: 12px;
  }
}

.surveillance-table-content {
  background: #fff;
  padding: 12px 16px 14px;
}

.table-top {
  width: auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;

  .title {
    line-height: 32px;
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    white-space: nowrap;
  }

  .item-right {
    margin-left: 0;
  }

  :deep(.el-segmented__item-label),
  :deep(.el-radio__label) {
    font-size: 12px;
  }

  :deep(.el-radio) {
    height: 32px;
  }
}

.flex-box {
  min-height: 0;
  max-height: none;
  display: grid;
  flex-wrap: initial;
  gap: 8px;
  padding: 4px 0 10px;
  overflow-y: auto;
  align-content: stretch;

  &.flex-box-1 {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(0, 1fr);
  }

  &.flex-box-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }

  &.flex-box-9 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(3, minmax(0, 1fr));
  }

  .flex-item {
    width: 100% !important;
    height: 100% !important;
    min-width: 0;
    min-height: 0 !important;
    flex-shrink: initial;
  }
}

.empty-monitor {
  min-height: 0;
  background: #fff;
}
</style>
