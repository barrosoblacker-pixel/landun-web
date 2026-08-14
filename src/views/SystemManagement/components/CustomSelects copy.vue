<template>
  <div class="activity-all-scroll-container">
    <el-scrollbar>
      <div v-infinite-scroll="load" :infinite-scroll-immediate="false" class="activity-all-container">
        <div v-for="activityGroup in activities" :key="activityGroup.date" class="activity-group">
          <div class="date-tag">
            <p>{{ activityGroup.date }}</p>
          </div>
          <div class="activity-list">
            <div v-for="(activity, itemIndex) in activityGroup.items.filter((a) => a.name)" :key="itemIndex" class="activity-item">
              <img :src="getIconSrc(activity)" alt="user icon" class="activity-avatar" />
              <div class="activity-content">
                <span class="activity-time">{{ activity.time }}</span>
                <span class="activity-text">{{ activity.name }}，{{ activity.opt }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="!hasMore && activities.length" class="no-more text-center py-4 text-[13px] text-gray-400">没有更多数据了</div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import defaultBgUrl from '@/assets/images/pg.png?url';
import { defile } from '@/utils/jsencrypt';

const emit = defineEmits(['load']);
defineProps({
  activities: {
    type: Array,
    default: () => [],
  },
  hasMore: {
    // 是否还有更多数据
    type: Boolean,
    default: true,
  },
  loading: {
    // 是否正在加载
    type: Boolean,
    default: false,
  },
});

const getIconSrc = (activity) => {
  const file = activity?.sysFiles?.[0];
  return file && file.filePath ? defile(file.filePath) : defaultBgUrl;
};

// 触发父组件加载更多
const load = () => {
  emit('load');
};
</script>

<style scoped>
.activity-all-scroll-container {
  height: calc(100vh - 170px);
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 4px;
}

/* 自定义滚动条 */
.activity-all-scroll-container::-webkit-scrollbar {
  width: 6px;
}
.activity-all-scroll-container::-webkit-scrollbar-thumb {
  background-color: #e0e0e0;
  border-radius: 3px;
}
.activity-all-scroll-container::-webkit-scrollbar-track {
  background-color: #f5f5f5;
}

.activity-all-container {
  width: 100%;
  padding: 0 8px;
}

.activity-group {
  margin-bottom: 20px;
}

/* 日期标签样式 */
.date-tag {
  background-color: #f6f6f6;
  color: #333;
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 6px;
  display: inline-block;
  margin-bottom: 12px;
}

/* 动态列表容器 - 链接线父容器 */
.activity-list {
  position: relative;
  /* padding-left: 12px; */
}

/* 竖形链接线 */
.activity-list::before {
  content: '';
  position: absolute;
  left: 11px;
  top: 0;
  bottom: 0;
  width: 1px;
  background-color: #4690ff;
  z-index: 0;
}

/* 单条动态项 */
.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
}

/* 头像样式 */
.activity-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid #fff;
}

/* 内容区域 */
.activity-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 500px; /* 抽屉限制最大宽度，防止文字溢出 */
}

/* 时间文本 */
.activity-time {
  font-size: 13px;
  color: #999;
}

/* 操作文本 */
.activity-text {
  font-size: 13px;
  color: #333;
  line-height: 1.4;
}

/* 无更多提示 */
.no-more {
  color: #999;
}
</style>
