<template>
  <div class="activity-all-scroll-container">
    <el-scrollbar>
      <div class="activity-all-container" v-infinite-scroll="loadMore">
        <!-- 按日期分组 -->
        <div v-for="(activityGroup, index) in activities" :key="`group-${index}`" class="activity-group">
          <div class="date-tag">
            <p>{{ activityGroup.date }}</p>
          </div>
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activityGroup.items.filter((a) => a.name)"
              :key="index"
              :timestamp="activity.time"
              placement="top">
              <template #dot> <img :src="getIconSrc(activity)" alt="user icon" class="activity-avatar" /> </template>
              <div class="timeline-content">
                <span class="activity-text">{{ activity.name }}，{{ activity.opt }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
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
    type: Boolean,
    default: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const getIconSrc = (activity) => {
  const file = activity?.sysFiles?.[0];
  return file && file.filePath ? defile(file.filePath) : defaultBgUrl;
};

const loadMore = () => {
  emit('load');
};
</script>
<style scoped>
.activity-all-scroll-container {
  width: 100%;
  height: calc(100% - 40px);
  overflow: hidden;
}
.timeline-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.activity-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid #fff;
}

.activity-text {
  font-size: 13px;
  color: #333;
  line-height: 1.4;
}

.date-tag {
  background-color: #f6f6f6;
  color: #333;
  font-size: 13px;
  padding: 5px;
  border-radius: 6px;
  display: inline-block;
  margin-bottom: 12px;
  margin-right: 5px;
}

.activity-all-container {
  padding: 0 10px;
}
:deep(.el-timeline-item__dot) {
  left: -7px !important;
}
:deep(.el-timeline-item__tail) {
  border-left: 1.5px solid #4690ff;
}
:deep(.el-timeline.is-start) {
  padding-left: 0 !important;
}
.activity-group {
  margin-bottom: 10px;
}

.no-more {
  text-align: center;
  padding: 16px 0;
  color: #999;
  font-size: 13px;
}
</style>
