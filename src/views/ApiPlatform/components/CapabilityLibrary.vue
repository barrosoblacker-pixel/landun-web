<template>
  <section class="capability-library">
    <header class="platform-section-header">
      <div>
        <h1>能力库</h1>
        <p>统一发现、试用和接入项目安全生产相关智能能力。</p>
      </div>
      <div class="platform-section-header__actions">
        <el-button :icon="Refresh" @click="handleRefreshCapabilityList">刷新</el-button>
      </div>
    </header>

    <div class="capability-library__chips">
      <button v-for="category in categories" :key="category" :class="{ 'is-active': activeCategory === category }" @click="activeCategory = category">
        {{ category }}
      </button>
    </div>

    <div class="capability-library__grid" v-loading="refreshLoading">
      <div v-if="!filteredCapabilities.length && !refreshLoading" class="capability-library__empty">
        <el-empty description="暂无能力" />
      </div>
      <article v-for="capability in filteredCapabilities" :key="capability.id" class="capability-card">
        <div class="capability-card__top">
          <div class="capability-card__icon" :class="`is-${capability.accent}`">
            <el-icon><component :is="capability.icon" /></el-icon>
          </div>
          <div class="capability-card__body">
            <div class="capability-card__title-row">
              <h2>{{ capability.title }}</h2>
              <span>可用</span>
            </div>
            <el-tooltip :content="capability.description" placement="top" :show-after="300">
              <p>{{ capability.description }}</p>
            </el-tooltip>
          </div>
        </div>

        <div class="capability-card__tags">
          <span v-for="tag in capability.tags" :key="tag">{{ tag }}</span>
        </div>

        <el-button class="capability-card__button" type="primary" :icon="Promotion" @click="emit('useCapability', capability)">界面使用</el-button>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed, markRaw, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { Promotion, Refresh, Select } from '@element-plus/icons-vue';
import { usePermissionStore } from '@/store/permissionStore';

const emit = defineEmits(['useCapability', 'capabilitiesLoaded']);
const { permissions } = storeToRefs(usePermissionStore());

const activeCategory = ref('全部推荐');
const searchKeyword = ref('');
const refreshLoading = ref(false);
const capabilities = ref([]);
const categories = ['全部推荐'];
const HAZARD_PERMISSION_CODES = ['ai:fileManage', 'system:hazardIdent', 'system:hazardIdent:chat'];

const filteredCapabilities = computed(() => {
  const keyword = searchKeyword.value.trim();
  return capabilities.value.filter((item) => {
    const matchCategory = activeCategory.value === '全部推荐' || item.tags.includes(activeCategory.value);
    const matchKeyword = !keyword || [item.title, item.description, ...item.tags].some((text) => text.includes(keyword));
    return matchCategory && matchKeyword;
  });
});

// 能力库当前只展示原 chat 已实现的隐患识别能力，避免混入智能体接口数据。
function buildHazardCapability() {
  return {
    id: 'hazard-ident',
    agentChatId: '',
    dialogId: '',
    title: '隐患识别',
    description: '上传现场作业环境、设备设施等图片，识别并分析其中的安全隐患。',
    icon: markRaw(Select),
    accent: 'green',
    mode: 'classify',
    tags: ['隐患识别', '计算机视觉'],
  };
}

async function getCapabilityList() {
  await new Promise((resolve) => setTimeout(resolve, 180));
  capabilities.value = hasHazardPermission() ? [buildHazardCapability()] : [];
  emit('capabilitiesLoaded', capabilities.value);
}

async function handleRefreshCapabilityList() {
  if (refreshLoading.value) return;
  refreshLoading.value = true;
  try {
    await getCapabilityList();
  } finally {
    refreshLoading.value = false;
  }
}

function hasHazardPermission() {
  const permissionCodes = Array.isArray(permissions.value) ? permissions.value : [];
  return HAZARD_PERMISSION_CODES.some((code) => permissionCodes.includes(code));
}

onMounted(getCapabilityList);

watch(permissions, getCapabilityList);
</script>

<style scoped lang="scss">
.capability-library {
  display: flex;
  height: 100%;
  flex-direction: column;
  padding: 24px 32px 32px;
  overflow: hidden;
}

.platform-section-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-shrink: 0;
  margin-bottom: 20px;

  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 700;
  }

  p {
    margin: 6px 0 0;
    color: #64748b;
  }
}

.platform-section-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.platform-search {
  width: 360px;
}

.capability-library__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;

  button {
    height: 36px;
    padding: 0 18px;
    border: 1px solid rgba(255, 255, 255, 0.6);
    border-radius: 14px;
    color: #526174;
    background: rgba(255, 255, 255, 0.4);
    backdrop-filter: blur(14px);
    cursor: pointer;
    transition: all 0.2s ease;

    &.is-active {
      border-color: #1f2937;
      color: #fff;
      background: #1f2937;
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
    }
  }
}

.capability-library__grid {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  grid-auto-rows: 220px;
  align-content: start;
  align-items: stretch;
  gap: 22px;
  overflow-y: auto;
  padding: 2px 4px 10px 0;
}

.capability-library__empty {
  grid-column: 1 / -1;
}

.capability-card {
  display: flex;
  height: 100%;
  box-sizing: border-box;
  flex-direction: column;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.45);
  box-shadow: 0 8px 32px rgba(31, 38, 135, 0.04);
  backdrop-filter: blur(20px);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    background: rgba(255, 255, 255, 0.6);
    box-shadow: 0 8px 32px rgba(31, 38, 135, 0.08);
  }
}

.capability-card__top {
  display: flex;
  gap: 16px;
  min-height: 72px;
}

.capability-card__icon {
  display: grid;
  overflow: hidden;
  width: 48px;
  height: 48px;
  flex: 0 0 48px;
  place-items: center;
  border-radius: 14px;
  color: #fff;
  font-size: 22px;

  &.is-green,
  &.is-emerald {
    background: linear-gradient(135deg, #16a34a, #22c55e);
  }
}

.capability-card__body {
  min-width: 0;
  flex: 1;
}

.capability-card__title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;

  h2 {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 16px;
    font-weight: 700;
  }

  span {
    flex: 0 0 auto;
    padding: 2px 7px;
    border: 1px solid rgba(34, 197, 94, 0.22);
    border-radius: 6px;
    color: #15803d;
    background: rgba(220, 252, 231, 0.76);
    font-size: 11px;
    font-weight: 700;
  }
}

.capability-card p {
  margin: 8px 0 0;
  overflow: hidden;
  color: #64748b;
  font-size: 13px;
  line-height: 1.7;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.capability-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 34px;
  margin-top: 16px;
  align-content: flex-start;
  overflow: hidden;

  span {
    padding: 3px 8px;
    border: 1px solid rgba(148, 163, 184, 0.22);
    border-radius: 7px;
    color: #526174;
    background: rgba(255, 255, 255, 0.68);
    font-size: 12px;
  }
}

.capability-card__button {
  width: 100%;
  margin-top: auto;
  border-color: #1f2937;
  border-radius: 12px;
  background: #1f2937;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  &:hover {
    border-color: #334155;
    background: #334155;
  }
}

@media (max-width: 960px) {
  .capability-library {
    padding: 18px;
  }

  .platform-section-header {
    flex-direction: column;

    h1 {
      font-size: 21px;
    }
  }

  .platform-section-header__actions,
  .platform-search {
    width: 100%;
  }
}

@media (max-width: 640px) {
  .capability-library__grid {
    grid-template-columns: minmax(0, 320px);
    justify-content: center;
  }

  .capability-card {
    width: 100%;
  }

  .platform-section-header__actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
