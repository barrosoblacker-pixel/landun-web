<!-- Aside 侧边栏 -->
<script setup>
defineOptions({
  name: 'ChatAside',
});
import HistorySvg from '@/assets/svg/chat/History.svg?component';
// import IntelligentSvg from '@/assets/svg/chat/Intelligent.svg?component';
import FileManageSvg from '@/assets/svg/chat/FileManage.svg?component';
import HazardIdentSvg from '@/assets/svg/chat/HazardIdent.svg?component';
// import PlanFormulationSvg from '@/assets/svg/chat/PlanFormulation.svg?component';
import zhijiSvg from '@/assets/icons/zhiji.svg?component';
import { useRoute, useRouter } from 'vue-router';
import { Plus, Delete } from '@element-plus/icons-vue';
import Collapse from '@/layouts/chat/components/Header/components/Collapse.vue';
import { useDesignStore } from '@/store/modules/design';
import { useSessionStore } from '@/store/modules/session';
import { computed, onMounted, onUnmounted, watch, nextTick, ref, inject } from 'vue';
import svgCtrlK from '@/assets/svg/chat/ctrl+k.svg?component';
import { usePermissionStore } from '@/store/permissionStore';
import { ensureSaveToken } from '@/utils/chat/auth';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());

const route = useRoute();
const router = useRouter();
const designStore = useDesignStore();
const sessionStore = useSessionStore();

const agentChatId = computed(() => route.query?.agentChatId);
const conversationsList = computed(() => sessionStore.sessionList);
const loadMoreLoading = computed(() => sessionStore.isLoadingMore);
const active = ref();
// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');
const showFileManage = computed(() => permissions.value?.includes('system:fileManage:detail'));
const showHazardIdent = computed(() => permissions.value?.includes('system:hazardIdent:chat'));

// 优先从 inject 获取（LayoutVertical provide），保证与父组件同一 ref
const injectedIsH5AsideExpanded = inject('isH5AsideExpanded', null);
const injectedCloseH5Aside = inject('closeH5Aside', null);

// 从父组件接收 H5 侧边栏展开状态（兼容未 provide 时用 props）
const props = defineProps({
  isH5AsideExpanded: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['closeH5Aside', 'toggleH5Aside']);

// 实际使用的展开状态：优先用 props（父组件传入），保证与 LayoutVertical 状态同步；无 props 时用 inject
const isH5AsideExpanded = computed(() => {
  if (props.isH5AsideExpanded !== undefined && props.isH5AsideExpanded !== null) {
    return props.isH5AsideExpanded;
  }
  if (injectedIsH5AsideExpanded && typeof injectedIsH5AsideExpanded.value !== 'undefined') {
    return injectedIsH5AsideExpanded.value;
  }
  return false;
});

// H5 模式下关闭侧边栏
function closeH5AsideIfNeeded() {
  if (!isZhiJiH5.value || !isH5AsideExpanded.value) return;
  if (injectedCloseH5Aside) {
    injectedCloseH5Aside();
    return;
  }
  const asideEl = document.querySelector('.aside-container');
  if (asideEl) {
    const currentHeight = asideEl.offsetHeight;
    asideEl.style.height = `${currentHeight}px`;
    void asideEl.offsetHeight;
  }
  emit('closeH5Aside');
}

// 创建会话
function handleCreatChat() {
  // H5 模式下，点击后关闭悬浮侧边栏
  closeH5AsideIfNeeded();
  // 判断有无选择智能体
  if (route.query?.agentChatId === '' && !route.query?.id) {
    ElMessage.error('请选择智能体');
    return;
  }
  // 延迟执行会话创建，确保折叠状态先应用
  setTimeout(() => {
    sessionStore.createSessionBtn();
  }, 50);
}

watch(
  () => sessionStore.currentSession,
  (newValue) => {
    active.value = newValue ? `${newValue.id}` : undefined;
  }
);
watch(
  () => route.query.id,
  (newId) => {
    if (newId) {
      active.value = String(newId);
    }
  },
  { immediate: true }
);
watch(
  () => agentChatId.value,
  async (newValue) => {
    // 如果没有新的 agentChatId，且当前不是隐患识别页面，则清空列表
    // 如果是隐患识别页面，我们倾向于保留现有列表（或者后续通过 store 恢复）
    if (!newValue && route.name !== 'HAZARDIDENT') {
      sessionStore.sessionList = [];
      return;
    }

    if (newValue) {
      // 使用真实API
      await ensureSaveToken();
      await sessionStore.requestSessionList();
    }
  }
);

function handleClickOutside(event) {
  // 仅在 H5 且悬浮侧边栏已展开时处理点击外部
  if (!isZhiJiH5.value || !isH5AsideExpanded.value) return;

  // 忽略对 document/body 等根节点的触发（避免与 Collapse 点击同轮的冒泡或其它误触发）
  const target = event?.target;
  if (!target || target === document || target === document.body || target === document.documentElement) {
    return;
  }

  const asideContainer = document.querySelector('.aside-container');
  const collapseBtn = document.querySelector('.collapse-container');

  // 点击在侧边栏或折叠按钮内部时不处理
  if ((asideContainer && asideContainer.contains(target)) || (collapseBtn && collapseBtn.contains(target))) {
    return;
  }

  closeH5AsideIfNeeded();
}

onMounted(async () => {
  // 选择智能体后触发查询聊天记录的接口 历史聊天记录根据智能体走
  if (agentChatId.value) {
    await ensureSaveToken();
    await sessionStore.requestSessionList();
  }

  if (isZhiJiH5.value) {
    document.addEventListener('click', handleClickOutside);
  }
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

// 跳转首页
function goCheckRouter() {
  // 列表为空，清空当前历史会话列表
  sessionStore.setCurrentSession(null);
  sessionStore.sessionList = [];
  router.replace({
    name: 'homeIndex',
  });
}

// 切换会话
function handleChange(item) {
  // H5 模式下，点击会话后关闭悬浮侧边栏
  closeH5AsideIfNeeded();
  sessionStore.setCurrentSession(item);

  // 根据会话类型跳转对应页面
  const routeName = item.type === 'classify' ? 'HAZARDIDENT' : 'CHATA';

  router.replace({
    name: routeName,
    query: {
      id: item.id,
      agentChatId: agentChatId.value,
      conversationId: item.conversationId,
      dialogId: item.dialogId,
    },
  });
}

// 处理组件触发的加载更多事件
async function handleLoadMore() {
  if (!sessionStore.hasMore) return; // 无更多数据时不加载
  await sessionStore.loadMoreSessions();
}

// 右键菜单
function handleMenuCommand(command, item) {
  switch (command) {
    case 'delete':
      ElMessageBox.confirm('删除后，聊天记录将不可恢复。', '确定删除对话？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        roundButton: true,
        autofocus: false,
      })
        .then(() => {
          // 先判断是不是选中的当前会话，如果选中的是当前会话就调用新对话的方法
          // if (item.id === sessionStore.currentSession?.id) {
          //   sessionStore.createSessionBtn();
          //   return;
          // }
          // 删除会话
          sessionStore.deleteSessions(item.id);
          // H5 模式下删除当前会话后返回默认页，也需要先关闭悬浮侧边栏
          if (isZhiJiH5.value && isH5AsideExpanded.value) {
            closeH5AsideIfNeeded();
          }
          nextTick(() => {
            if (item.id === active.value) {
              // 如果删除当前会话 返回到默认页
              sessionStore.createSessionBtn();
            }
          });
        })
        .catch(() => {
          // 取消删除
        });
      break;
    default:
      break;
  }
}

function handleHazardIdent() {
  // 关闭 H5 侧边栏
  closeH5AsideIfNeeded();
  // 直接创建新的隐患识别会话
  sessionStore.createHazardIdentSession();
}
function handleFileManage() {
  // 跳转 文件管理
  let path = '/knowledgeBase/fileManage';
  const url = new URL(path, window.location.origin);
  url.searchParams.append('from', 'chat');
  window.open(url.href, 'TEMPLATE_MANAGE');
}
// 智能体点击事件 清空选中状态
// function handleChangeIntelligent() {
//   // 列表为空，清空当前历史会话列表
//   sessionStore.setCurrentSession(null);
//   sessionStore.sessionList = [];
//   // 跳转智能体列表页
//   router.replace({
//     name: 'AGENT',
//   });
//   // console.log('智能体点击事件');
// }
</script>

<template>
  <div
    class="aside-container"
    :class="{
      // PC 折叠后 hover 左侧安全区时显示悬浮
      'aside-container-suspended': designStore.isSafeAreaHover,
      // PC：designStore.isCollapse 时折叠；H5：!isH5AsideExpanded 时视为折叠
      'aside-container-collapse': isZhiJiH5 ? !isH5AsideExpanded : designStore.isCollapse,
      // 折叠且未激活悬停时无延迟
      'no-delay': isZhiJiH5 ? !isH5AsideExpanded : designStore.isCollapse && !designStore.hasActivatedHover,
      // 仅 H5 展开时使用悬浮样式
      'aside-container-h5': isZhiJiH5 && isH5AsideExpanded,
    }">
    <div class="aside-wrapper">
      <!-- PC 且侧边栏展开时显示头部（知几+Collapse）；H5 不显示头部 -->
      <div v-if="!isZhiJiH5 && !designStore.isCollapse" class="aside-header">
        <div class="flex items-center gap-8px hover:cursor-pointer" @click="goCheckRouter()">
          <zhijiSvg class="w-10 h-10" />
          <span class="logo-text max-w-150px text-overflow">知几</span>
        </div>
        <Collapse class="ml-auto" />
      </div>

      <div class="aside-body">
        <div class="creat-chat-btn-wrapper">
          <div class="creat-chat-btn" @click="handleCreatChat">
            <el-icon class="add-icon">
              <Plus />
            </el-icon>
            <span class="creat-chat-text">新对话</span>
            <svgCtrlK class="svg-icon ctrl-k-icon" style="font-size: 37px" />
          </div>
        </div>
        <!-- 不展示 智能体（聊天）入口 -->
        <!-- <div class="px-2 mt-4">
          <div
            :class="{ 'intelligent-item-bg': !agentChatId }"
            class="flex items-center pl-2 py-2 intelligent-item cursor-pointer"
            @click="handleChangeIntelligent()">
            <IntelligentSvg />
            <div class="pl-2">智能体</div>
          </div>
        </div> -->
        <div class="px-2 mt-4" v-if="!isZhiJiH5">
          <!-- 文件管理 入口 -->
          <div class="flex items-center pl-2 py-2 intelligent-item cursor-pointer" v-if="showFileManage" @click="handleFileManage()">
            <FileManageSvg />
            <div class="pl-2">文件管理</div>
          </div>
          <!-- 隐患识别 入口 -->
          <div class="flex items-center pl-2 py-2 intelligent-item cursor-pointer" v-if="showHazardIdent" @click="handleHazardIdent()">
            <HazardIdentSvg />
            <div class="pl-2">隐患识别</div>
          </div>
          <!-- 方案编制 入口 TODO 待开发 -->
          <!-- <div class="flex items-center pl-2 py-2 intelligent-item cursor-pointer" v-if="showFileManage" @click="handleFileManage()">
            <PlanFormulationSvg />
            <div class="pl-2">方案编制</div>
          </div> -->
        </div>

        <div class="aside-content" v-loading="sessionStore.isLoading">
          <div v-if="conversationsList.length > 0" class="conversations-wrap overflow-hidden">
            <Conversations
              v-model:active="active"
              :items="conversationsList"
              :label-max-width="200"
              :show-tooltip="true"
              :tooltip-offset="60"
              show-built-in-menu
              groupable
              row-key="id"
              label-key="title"
              tooltip-placement="right"
              :load-more="handleLoadMore"
              :load-more-loading="loadMoreLoading"
              :items-style="{
                marginLeft: '8px',
                userSelect: 'none',
                borderRadius: '10px',
                padding: '8px 12px',
              }"
              :items-active-style="{
                backgroundColor: '#fff',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                color: 'rgba(0, 0, 0, 0.85)',
              }"
              :items-hover-style="{
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
              }"
              @change="handleChange">
              <template #more-filled="{ item }">
                <el-icon @click="handleMenuCommand('delete', item)"><Delete></Delete></el-icon>
              </template>
              <template #menu="">
                <div style="display: none" class="xxxxxx"></div>
              </template>
              <template #groupTitle="{ group }">
                <div class="custom-group-title flex items-center">
                  <HistorySvg class="mr-2" />
                  {{ group.title }}
                </div>
              </template>
            </Conversations>
          </div>

          <el-empty v-else class="h-full flex-center" :image-size="80" description="暂无对话记录" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.intelligent-item {
  border-radius: 10px;
}
.intelligent-item-bg {
  background-color: #ffffff;
}
.intelligent-item:not(.intelligent-item-bg):hover {
  background-color: #f0f0f0;
}
.ctrl-k-icon {
  fill: none;
}
// 基础样式
.aside-container {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 11;
  width: var(--sidebar-default-width);
  height: 100%;
  pointer-events: auto;
  background-color: var(--sidebar-background-color);
  // border-right: 0.5px solid var(--s-color-border-tertiary, rgb(0 0 0 / 8%));
  .aside-wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;

    // 侧边栏头部样式
    .aside-header {
      display: flex;
      align-items: center;
      height: 36px;
      margin: 10px 12px 0;
      .logo-img {
        box-sizing: border-box;
        width: 36px;
        height: 36px;
        padding: 4px;
        overflow: hidden;
        background-color: #ffffff;
        border-radius: 50%;
        img {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
        }
      }
      .logo-text {
        font-size: 16px;
        font-weight: 700;
        color: rgb(0 0 0 / 85%);
        transform: skewX(-2deg);
      }
    }

    // 侧边栏内容样式
    .aside-body {
      .creat-chat-btn-wrapper {
        padding: 0 12px;
        .creat-chat-btn {
          display: flex;
          gap: 6px;
          align-items: center;
          padding: 8px 6px;
          margin-top: 16px;
          margin-bottom: 6px;
          color: #0057ff;
          cursor: pointer;
          user-select: none;
          background-color: rgb(0 87 255 / 6%);
          border: 1px solid rgb(0 102 255 / 15%);
          border-radius: 12px;
          &:hover {
            background-color: rgb(0 87 255 / 12%);
          }
          .creat-chat-text {
            font-size: 14px;
            font-weight: 700;
            line-height: 22px;
          }
          .add-icon {
            width: 24px;
            height: 24px;
            font-size: 16px;
          }
          .svg-icon {
            height: 24px;
            margin-left: auto;
            color: rgb(0 87 255 / 30%);
          }
        }
      }
      .aside-content {
        display: flex;
        flex: 1;
        flex-direction: column;
        height: 100%;
        min-height: 0;

        // 会话列表高度-基础样式
        .conversations-wrap {
          height: calc(100vh - 130px);
          padding-bottom: 24px;
          .label {
            display: flex;
            align-items: center;
            height: 100%;
          }
        }
      }
    }
  }
}

// 折叠样式（PC 折叠或 H5 未展开时：彻底隐藏，不占视觉空间）
.aside-container-collapse {
  position: absolute;
  top: 54px;
  left: 0;
  z-index: 22;
  width: 0;
  min-width: 0;
  height: 0;
  max-height: 0;
  padding: 0;
  overflow: hidden;
  visibility: hidden;
  border: none;
  box-shadow: none;

  /* 禁用悬停事件 */
  pointer-events: none;
  opacity: 0;
  transform: translateX(-100%);
  transition:
    opacity 0.3s ease 0.3s,
    transform 0.3s ease 0.3s;

  /* 新增：未激活悬停时覆盖延迟 */
  &.no-delay {
    transition-delay: 0s, 0s;
  }
}

// H5 模式下始终悬浮展示（无需等待 hover）
// 使用 .aside-container.aside-container-h5 提高优先级，确保展开时覆盖折叠样式
.aside-container.aside-container-h5 {
  position: absolute !important;
  top: 54px !important;
  left: 0 !important;
  z-index: 999 !important;
  width: var(--sidebar-default-width) !important;
  min-width: var(--sidebar-default-width) !important;
  height: auto !important;
  max-height: calc(100% - 110px) !important;
  padding: 0 0 12px !important;
  overflow: hidden !important;
  visibility: visible !important;
  pointer-events: auto !important;
  border: 1px solid rgb(0 0 0 / 8%) !important;
  border-radius: 15px !important;
  box-shadow:
    0 10px 20px 0 rgb(0 0 0 / 10%),
    0 0 1px 0 rgb(0 0 0 / 15%) !important;
  opacity: 1 !important;
  transform: translateX(15px) !important;
  transition:
    height 0.3s ease,
    max-height 0.3s ease;

  .conversations-wrap {
    height: calc(100vh - 200px) !important;
  }
}

// 悬停/安全区激活时：恢复宽度与可见性，显示悬浮侧边栏
.aside-container-collapse:hover,
.aside-container-collapse.aside-container-suspended {
  width: var(--sidebar-default-width);
  min-width: var(--sidebar-default-width);
  height: auto;
  max-height: calc(100% - 110px);
  padding-bottom: 12px;
  overflow: hidden;
  visibility: visible;
  pointer-events: auto;
  border: 1px solid rgb(0 0 0 / 8%);
  border-radius: 15px;
  box-shadow:
    0 10px 20px 0 rgb(0 0 0 / 10%),
    0 0 1px 0 rgb(0 0 0 / 15%);
  opacity: 1;
  transform: translateX(15px);
  transition:
    opacity 0.3s ease 0s,
    transform 0.3s ease 0s;

  .conversations-wrap {
    height: calc(100vh - 200px) !important;
  }
}

// 样式穿透
:deep() {
  // 会话列表背景色
  .conversations-list {
    background-color: transparent !important;
  }

  // 修复 loading 背景色与侧边栏一致
  .el-loading-mask {
    background-color: var(--sidebar-background-color) !important;
  }

  // 群组标题样式 和 侧边栏菜单背景色一致
  .conversation-group-title {
    padding-left: 12px !important;
    background-color: var(--sidebar-background-color) !important;
  }

  .conversation-content {
    .conversation-label {
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .conversation-label.text-gradient {
      mask-image: none;
      -webkit-mask-image: none;
    }
  }
}
.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  padding: 12px;

  // 自定义菜单按钮-el-button样式
  .el-button {
    padding: 4px 8px;
    margin-left: 0;

    .el-icon {
      margin-right: 8px;
    }
  }
}

/* 同时保留深度选择器作为备份 */
:global(.el-overlay.is-message-box.conversationElMessageBox) {
  z-index: 2129 !important;
}
</style>
