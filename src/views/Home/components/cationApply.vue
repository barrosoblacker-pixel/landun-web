<template>
  <div ref="systemAppGridRef" class="system-app-grid w-full h-26 flex items-center pl-8 pr-8">
    <div
      v-for="(item, index) in ApplicationList"
      :key="index"
      class="system-app-item flex flex-col items-center justify-center h-full cursor-pointer"
      @click="moduleClick(item)">
      <img v-if="getIconUrl(item?.moduleIcon)" class="module-icon" :src="getIconUrl(item?.moduleIcon)" alt="" />
      <SvgIcon v-else :icon="item?.moduleIcon" :size="50" />
      <p class="pt-2 text-ellipsis whitespace-nowrap overflow-hidden">{{ item.moduleTitle }}</p>
    </div>
    <teleport to="body">
      <transition :name="allModuleTransitionName">
        <div class="allModule" v-if="showAllModule" @click="closeAllModule">
          <!-- <button class="allModule_close" type="button" aria-label="关闭" @click.stop="closeAllModule">×</button> -->
          <div class="allModule_panel" @click="closeAllModule" @mouseenter="cancelCloseAllModule" @mouseleave="scheduleCloseAllModule">
            <el-scrollbar height="100%">
              <div class="allModule_bottom">
                <div
                  class="moduleBox"
                  @click.stop="moduleClick(item)"
                  v-for="item in routesRegistry?.filter((item) => item?.meta?.visible)"
                  :key="item">
                  <div class="image">
                    <img v-if="getIconUrl(item?.meta?.icon)" class="module-icon image" :src="getIconUrl(item?.meta?.icon)" alt="" />
                    <SvgIcon v-else class="image" :icon="item?.meta?.icon" :size="100" />
                  </div>
                  <div class="title">{{ item.meta.title }}</div>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup>
import { ref, inject, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { buildAuthSyncUrl, CHAT_PROXY_URL } from '@/utils/chat/auth';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';

const { routesRegistry } = storeToRefs(usePermissionStore());
const router = useRouter();
const showAllModule = ref(false);
const allModuleTransitionName = ref('el-zoom-in-center');
const ApplicationList = ref([]);
const systemAppGridRef = ref(null);
const updateScrollStatus = inject('updateScrollStatus');
const iconModules = import.meta.glob('@/assets/icons/**/*.svg', { eager: true, query: '?url', import: 'default' });
const iconUrlMap = Object.entries(iconModules).reduce((map, [path, url]) => {
  const iconName = path
    .split('/')
    .pop()
    ?.replace(/\.svg$/i, '')
    .toLocaleLowerCase();
  if (iconName) {
    map[iconName] = url;
  }
  return map;
}, {});

function getIconUrl(icon) {
  return iconUrlMap[String(icon || '').toLocaleLowerCase()];
}

function getMaxVisibleCount() {
  const el = systemAppGridRef.value;
  if (!el) return 8;
  const paddingLeftRight = 24;
  const itemWidth = 76;
  const itemGap = 44;
  const contentWidth = Math.max(0, el.clientWidth - paddingLeftRight);
  return Math.max(1, Math.floor((contentWidth + itemGap) / (itemWidth + itemGap)));
}

function getSystemModule() {
  const allModule = routesRegistry.value?.filter((item) => item?.meta?.visible) || [];
  const maxVisibleCount = getMaxVisibleCount();
  const hasMore = allModule.length > maxVisibleCount;
  const normalCount = hasMore ? Math.max(0, maxVisibleCount - 1) : maxVisibleCount;

  ApplicationList.value = allModule.slice(0, normalCount).map((item) => {
    return { ...item, moduleTitle: item.meta.title, moduleIcon: item.meta.icon };
  });

  if (hasMore) {
    ApplicationList.value.push({
      moduleTitle: '全部',
      moduleIcon: 'allModule',
      value: 'all',
    });
  }
}

let gridObserver = null;
let closeAllModuleTimer = null;
const CLOSE_ALL_MODULE_DELAY = 200;
/**
 * 需要在新标签页打开的模块
 * -网格管理 GRIDMANAGEMENT
 * -在线学习 ONLINE_LEARNING
 * -视频监控 VIDEOSURVEILLANCE
 * -隐患内部报告 HIDDENDANGER
 * -危险作业 DANGEROUSOPERATIONS
 * -安全检测 SAFETY_INSPECT
 * -班前自检 EQUIPMENTINSPECTION
 * -会议系统 SYSTEM_MEETING
 * -分包管理 SUBCONTRACTING
 * -统计报表 STATISTICAL_REPORT
 * -在线论证 ONLINE_LETTER_REVIEW
 * -档案管理 ITARCHIVES
 * -运维管理 ITOperation
 * -用户管理 USER_MANAGNENT
 * -运营管理 OPERATION_MANAGE
 * -授权管理 AUTHORIZATIONMANAMENT
 * -资金管理 PRIZEPOOL
 * -数据中台 ONLINECENTER
 * -知识库应用 KNOWLEDGEBASE
 * -蓝盾币管理 CURRENCYMANAGEMENT
 * -项目工作台 PROJECTWORK
 */
const newTabModule = [
  'GRIDMANAGEMENT',
  'ONLINE_LEARNING',
  'VIDEOSURVEILLANCE',
  'HIDDENDANGER',
  'DANGEROUSOPERATIONS',
  'SAFETY_INSPECT',
  'EQUIPMENTINSPECTION',
  'SYSTEM_MEETING',
  'SUBCONTRACTING',
  'STATISTICAL_REPORT',
  'ONLINE_LETTER_REVIEW',
  'ITARCHIVES',
  'ITOPERATION',
  'USER_MANAGNENT',
  'OPERATION_MANAGE',
  'AUTHORIZATIONMANAMENT',
  'PRIZEPOOL',
  'ONLINECENTER',
  'KNOWLEDGEBASE',
  'CURRENCYMANAGEMENT',
  'PROJECTWORK',
];

function openSameOriginWindow(path, name) {
  const url = new URL(path, window.location.origin);
  window.open(url.href, name);
}

watch(
  () => routesRegistry.value,
  () => {
    getSystemModule();
  },
  { immediate: true, deep: true }
);

onMounted(async () => {
  await nextTick();
  getSystemModule();
  if (systemAppGridRef.value && typeof ResizeObserver !== 'undefined') {
    gridObserver = new ResizeObserver(() => {
      getSystemModule();
    });
    gridObserver.observe(systemAppGridRef.value);
  }
});

onUnmounted(() => {
  if (gridObserver) {
    gridObserver.disconnect();
    gridObserver = null;
  }
  cancelCloseAllModule();
});

function moduleClick(item) {
  if (item.value == 'all') {
    cancelCloseAllModule();
    updateScrollStatus?.(false);
    showAllModule.value = true;
    return;
  }
  closeAllModuleImmediately();
  if (item.name == 'PRODUCTION_SCREEN_LAYOUT') {
    openSameOriginWindow(item.path, 'PRODUCTION_SCREEN_LAYOUT');
    return;
  }
  // 施工计划
  if (item.name == 'CONSTRUCTIONPLAN') {
    openSameOriginWindow(item.path, 'CONSTRUCTIONPLAN');
    return;
  }
  // 新标签页打开的模块
  if (newTabModule.includes(item.name)) {
    openSameOriginWindow(item.path, item.name);
    return;
  }
  if (item.name === 'WORKBRENCH') {
    closeAllModule();
    router.push(item.redirect);
  } else if (item.name === 'AGENT') {
    // 知几 - 蓝盾自有
    // 直接打开工程专家聊天界面，同时将认证信息放入 URL 供新标签页恢复 store
    const agentChatId = '80ce880ee62d11f0bc047ebe7deeea10';
    const url = buildAuthSyncUrl(window.location.origin, item.path, {
      agentChatId,
    });
    window.open(url, 'AGENT');
  } else if (item.name === 'RAGFLOW') {
    // 知几 - ragFlow
    const url = buildAuthSyncUrl(CHAT_PROXY_URL);
    console.log('jumpToRegFLow url ===>', url);
    window.open(url, '_blank');
  } else if (item.name === 'REMINDER') {
    // 预警提示
    openSameOriginWindow('/reminder', 'REMINDER');
  } else if (item.path) {
    closeAllModule();
    router.push(item.path);
  }
}

function cancelCloseAllModule() {
  if (!closeAllModuleTimer) return;
  clearTimeout(closeAllModuleTimer);
  closeAllModuleTimer = null;
}

function scheduleCloseAllModule() {
  cancelCloseAllModule();
  closeAllModuleTimer = setTimeout(() => {
    closeAllModule();
  }, CLOSE_ALL_MODULE_DELAY);
}

function closeAllModule() {
  cancelCloseAllModule();
  updateScrollStatus?.(true);
  showAllModule.value = false;
}

function closeAllModuleImmediately() {
  if (!showAllModule.value) return;
  allModuleTransitionName.value = '';
  closeAllModule();
  nextTick(() => {
    allModuleTransitionName.value = 'el-zoom-in-center';
  });
}
</script>

<style scoped lang="scss">
.system-app-grid {
  height: calc(100% - 30px);
  padding: 8px 12px 12px !important;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  overflow: hidden;
  box-sizing: border-box;
}

.system-app-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 76px;
  min-width: 0;
  gap: 8px;
  font-size: 12px;
  line-height: 1.2;
  margin-right: 44px !important;
  transition: transform 0.2s ease;
  will-change: transform;
}

.system-app-item:last-child {
  margin-right: 0 !important;
}

.system-app-item :deep(svg),
.system-app-item :deep(img) {
  width: 58px !important;
  height: 58px !important;
  transition:
    transform 0.2s ease,
    filter 0.2s ease;
  will-change: transform;
}

.module-icon {
  display: block;
  object-fit: contain;
}

.system-app-item p {
  width: 100%;
  padding-top: 0 !important;
  text-align: center;
  font-size: 13px !important;
  font-weight: 500 !important;
  color: #333333 !important;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif !important;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
  will-change: transform;
}

.system-app-item:hover {
  transform: translateY(-4px);
}

.system-app-item:hover :deep(svg),
.system-app-item:hover :deep(img) {
  transform: translateY(-2px) scale(1.04);
  filter: drop-shadow(0 8px 12px rgba(45, 96, 190, 0.16));
}

.system-app-item:hover p {
  // color: #1d4ed8 !important;
  transform: translateY(-1px);
}

.allModule {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 500;
  width: 100vw;
  height: 100vh;
  background-color: rgba($color: #000000, $alpha: 0.8);
  backdrop-filter: blur(10px);
  padding: 48px 5vw;
  box-sizing: border-box;

  &_close {
    position: fixed;
    top: 24px;
    right: 28px;
    z-index: 2;
    width: 30px;
    height: 30px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    font-size: 28px;
    line-height: 1;
    background: transparent;
    border: 0;
    cursor: pointer;
    transition:
      color 0.18s ease,
      transform 0.18s ease;
  }

  &_close:hover {
    color: #ff4d4f;
    transform: scale(1.08);
  }

  &_panel {
    width: min(1120px, 100%);
    max-height: calc(100vh - 96px);
    height: 100%;
    margin: 0 auto;
  }

  &_bottom {
    padding: 24px 0 40px;
    flex: 1;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: 46px 38px;
    .moduleBox {
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      font-size: 16px;
      color: #ffffff;
      transition: transform 0.18s ease;

      &:hover {
        transform: translateY(-3px);
      }

      .image {
        width: 100px;
        height: 100px;
        border-radius: 10px;
      }
      .title {
        color: #ffffff;
        text-align: center;
      }
    }
  }
}
</style>
