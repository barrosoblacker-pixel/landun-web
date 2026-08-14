<template>
  <section class="panel completion-panel">
    <div class="panel-title">
      <span class="title-icon target">🎯</span>
      <span>资料完整度</span>
      <el-button text class="link-btn" type="button" @click="emit('improve')">去完善 →</el-button>
    </div>
    <div class="completion-body">
      <div class="completion-ring" :style="{ '--rate': `${overallRate}%` }">
        <div class="completion-ring-inner">
          <strong>{{ overallRate }}%</strong>
          <span>完整度</span>
        </div>
      </div>
      <div class="completion-bars">
        <div v-for="item in normalizedMetrics" :key="item.key" class="completion-row">
          <span class="completion-label">{{ item.label }}</span>
          <div class="completion-track">
            <i :class="item.tone" :style="{ width: `${item.rate}%` }"></i>
          </div>
          <b>{{ item.rate }}%</b>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import './ProjectCompletionCard.scss';

const props = defineProps({
  overall: {
    type: Number,
    default: 0,
  },
  metrics: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['improve']);

const clampRate = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

const normalizedMetrics = computed(() =>
  props.metrics.map((item) => ({
    ...item,
    rate: clampRate(item.rate),
  }))
);

const overallRate = computed(() => {
  return clampRate(props.overall);
});
</script>
