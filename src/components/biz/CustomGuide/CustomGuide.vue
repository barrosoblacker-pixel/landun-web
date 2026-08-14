<template>
  <div v-if="visible" class="custom-guide-overlay">
    <!-- 遮罩层 -->
    <div class="guide-mask"></div>

    <!-- 引导内容 -->
    <div class="guide-content" :style="contentStyle" ref="contentRef">
      <div class="guide-header">
        <div class="set_box ml-10px">
          <el-button class="h-30px" :icon="Setting">{{ '全局配置' }}</el-button>
        </div>
        <div class="zoom ml-26px">
          <div class="zoom-out" :class="zoomLevel == 50 && 'disabled'"></div>
          <span>{{ zoomLevel }}%</span>
          <div class="zoom-in" :class="zoomLevel == 300 && 'disabled'"></div>
        </div>
      </div>

      <div class="guide-description">审核流程全局配置,配置适用于当前审核流程节点</div>

      <div class="guide-actions">
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted, watch } from 'vue';
import { Setting } from '@element-plus/icons-vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  target: {
    type: [String, Object],
    default: null,
  },
  placement: {
    type: String,
    default: 'bottom', // top, bottom, left, right
    validator: (value) => ['top', 'bottom', 'left', 'right'].includes(value),
  },
  offset: {
    type: Number,
    default: 10,
  },
});

const emit = defineEmits(['update:visible', 'confirm']);

const contentRef = ref();
const targetElement = ref();
const zoomLevel = ref(100);

// 计算引导内容位置 - 自适应高度
const contentStyle = computed(() => {
  if (!targetElement.value) return {};

  const rect = targetElement.value.getBoundingClientRect();

  return {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top + 23}px`,
    width: `${rect.width}px`,
    zIndex: 10002,
  };
});

// 查找目标元素
const findTargetElement = async () => {
  await nextTick();

  if (typeof props.target === 'string') {
    targetElement.value = document.querySelector(props.target);
  } else if (props.target && props.target.$el) {
    targetElement.value = props.target.$el;
  } else if (props.target) {
    targetElement.value = props.target;
  }

  if (!targetElement.value) {
    console.warn('引导目标元素未找到:', props.target);
  }
};

// 处理确认
const handleConfirm = () => {
  emit('confirm');
};

// 监听窗口大小变化
const handleResize = () => {
  if (props.visible) {
    findTargetElement();
  }
};

onMounted(() => {
  if (props.visible) {
    findTargetElement();
  }
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

// 监听 visible 变化
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      findTargetElement();
    }
  }
);

// 监听 target 变化
watch(
  () => props.target,
  () => {
    if (props.visible) {
      findTargetElement();
    }
  }
);
</script>

<style lang="scss" scoped>
.custom-guide-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10000;
  pointer-events: none;
}

.guide-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  pointer-events: auto;
}

.guide-content {
  background: white;
  border-radius: 8px;
  padding: 12px 9px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
  min-width: 300px;
  max-width: 350px;
}

.guide-header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
}

.zoom {
  top: 60px;
  left: 108px;

  span {
    font-size: 16px;
  }
}

.guide-description {
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
  margin-bottom: 12px;
  text-align: center;
}

.guide-actions {
  display: flex;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .guide-content {
    min-width: 260px;
    max-width: 300px;
    padding: 10px 12px;
  }
}
</style>
