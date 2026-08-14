<template>
  <div class="screen-custom-date-picker">
    <div class="picker-input" @click="showPicker = !showPicker">
      <span class="input-text">{{ timeRangeText }}</span>
      <i class="el-icon-arrow-down icon"></i>
    </div>

    <!-- 弹出层：大屏适配的月份选择器 -->
    <div class="picker-panel" v-show="showPicker">
      <div class="panel-header">
        <button @click="prevYear" class="btn">← 上一年</button>
        <span class="year">{{ currentYear }}</span>
        <button @click="nextYear" class="btn">下一年 →</button>
      </div>
      <div class="month-grid">
        <div class="month-item" :class="{ active: isActive(month) }" @click="selectMonth(month)" v-for="month in 12" :key="month">
          {{ currentYear }}-{{ month.toString().padStart(2, '0') }}
        </div>
      </div>
      <div class="panel-footer">
        <button @click="confirmSelection" class="confirm-btn">确认</button>
        <button @click="showPicker = false" class="cancel-btn">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import dayjs from 'dayjs';

// 核心数据
const showPicker = ref(false);
const currentYear = ref(dayjs().year());
const selectedMonths = ref([dayjs().format('YYYY-MM'), dayjs().add(1, 'month').format('YYYY-MM')]);

// 计算属性：显示的文本
const timeRangeText = computed(() => {
  return `${selectedMonths.value[0]} 至 ${selectedMonths.value[1]}`;
});

// 方法：年份切换
const prevYear = () => currentYear.value--;
const nextYear = () => currentYear.value++;

// 方法：月份选择
const selectMonth = (month) => {
  const monthStr = `${currentYear.value}-${month.toString().padStart(2, '0')}`;
  if (!selectedMonths.value[0]) {
    selectedMonths.value[0] = monthStr;
  } else if (!selectedMonths.value[1] || selectedMonths.value[1] === selectedMonths.value[0]) {
    selectedMonths.value[1] = monthStr;
    // 确保结束月份 >= 开始月份
    if (dayjs(monthStr).isBefore(dayjs(selectedMonths.value[0]))) {
      [selectedMonths.value[0], selectedMonths.value[1]] = [selectedMonths.value[1], selectedMonths.value[0]];
    }
  } else {
    selectedMonths.value = [monthStr, ''];
  }
};

// 方法：判断月份是否选中
const isActive = (month) => {
  const monthStr = `${currentYear.value}-${month.toString().padStart(2, '0')}`;
  return selectedMonths.value.includes(monthStr);
};

// 方法：确认选择
const confirmSelection = () => {
  if (selectedMonths.value[0] && selectedMonths.value[1]) {
    showPicker.value = false;
    // 这里可触发父组件事件，传递选中的时间范围
    // emit('change', selectedMonths.value);
  }
};

onMounted(() => {
  // 点击外部关闭选择器
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.screen-custom-date-picker')) {
      showPicker.value = false;
    }
  });
});
</script>

<style lang="scss">
// 大屏适配基础样式
.screen-custom-date-picker {
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  position: relative;
  font-size: 16px;

  @media screen and (min-width: 2560px) {
    font-size: 18px;
    max-width: 500px;
  }

  // 输入框样式（大屏深色系）
  .picker-input {
    height: 48px;
    line-height: 48px;
    background-color: #073f6f;
    border: 1px solid #165dff;
    border-radius: 8px;
    padding: 0 15px;
    color: #ffffff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;

    .icon {
      font-size: 20px;
      color: #ffffff;
    }
  }

  // 弹出层样式
  .picker-panel {
    position: absolute;
    top: 55px;
    left: 0;
    width: 100%;
    background-color: #073f6f;
    border: 1px solid #165dff;
    border-radius: 8px;
    padding: 15px;
    z-index: 9999;
    color: #ffffff;

    // 头部
    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;

      .btn {
        background-color: transparent;
        border: 1px solid #165dff;
        color: #ffffff;
        padding: 5px 10px;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
          background-color: #165dff;
        }
      }

      .year {
        font-size: 18px;
        font-weight: bold;
      }
    }

    // 月份网格
    .month-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr); // 大屏3列布局
      gap: 10px;
      margin-bottom: 15px;

      .month-item {
        padding: 10px;
        text-align: center;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
          background-color: rgba(22, 93, 255, 0.3);
        }

        &.active {
          background-color: #165dff;
          color: #ffffff;
        }
      }
    }

    // 底部按钮
    .panel-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;

      .confirm-btn {
        background-color: #165dff;
        color: #ffffff;
        border: none;
        padding: 8px 15px;
        border-radius: 4px;
        cursor: pointer;
      }

      .cancel-btn {
        background-color: transparent;
        border: 1px solid #ffffff;
        color: #ffffff;
        padding: 8px 15px;
        border-radius: 4px;
        cursor: pointer;
      }
    }
  }
}
</style>
