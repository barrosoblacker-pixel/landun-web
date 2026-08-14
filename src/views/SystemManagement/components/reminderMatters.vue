<template>
  <div class="bg-white rounded-lg h-30% px-16px py-12px py-3 flex flex-col">
    <div class="mb-10px">提醒事项</div>
    <div class="flex-1 flex reminder-content rounded-20px">
      <div class="reminder-grid">
        <div class="reminder-item cursor-pointer" v-for="(item, index) in reminderList" :key="index" @click="handleToReminder">
          <div class="reminder-number">{{ item.num }}</div>
          <div class="reminder-label">{{ item.name }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { statisticsWorkTable } from '@/data/reminder/index';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());

// 模块
const reminderList = ref([]);
const workTableFunc = async () => {
  const res = await statisticsWorkTable(orgList.value.map((item) => item.id));
  reminderList.value = res.data;
};
watch(orgList, async () => {
  await workTableFunc();
});

// const reminderList = [
//   { num: 10, name: '项目信息', badge: 16 },
//   { num: 10, name: '管理体系' },
//   { num: 23, name: '人机管理' },
//   { num: 45, name: '安全活动' },
//   { num: 67, name: '安全技术' },
//   { num: 84, name: '风险管控', badge: 14 },
//   { num: 32, name: '危化消防' },
//   { num: 56, name: '应急管理' },
//   { num: 56, name: '安全经费' },
//   { num: 84, name: '检查评价' },
//   { num: 84, name: '系统中心' },
//   { num: 84, name: '系统中心2' },
// ];
// 提醒事项
function handleToReminder() {
  let path = '/reminder';
  const url = new URL(path, window.location.origin);
  window.open(url.href, 'REMINDER');
}
</script>

<style lang="scss" scoped>
.reminder-content {
  background: linear-gradient(to right, #f8fbff 100%, #f8fbff 0%, #f8fbff 100%);
}
// 核心：Grid 布局自动分两行，第一行6列，第二行5列居中
.reminder-grid {
  display: grid;
  // 定义6列网格，每列等宽
  grid-template-columns: repeat(6, 1fr);
  // 定义两行，高度自动
  // grid-template-rows: auto auto;
  // 行/列间距
  // gap: 20px;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-items: center;

  // 关键：让第7-11个元素（第二行）在6列中居中
  // & > .reminder-item:nth-child(n + 7) {
  //   // 第二行第一个元素占第1列，第二个占第2列...第五个占第5列
  //   &:nth-child(7) {
  //     grid-column: 1;
  //   }
  //   &:nth-child(8) {
  //     grid-column: 2;
  //   }
  //   &:nth-child(9) {
  //     grid-column: 3;
  //   }
  //   &:nth-child(10) {
  //     grid-column: 4;
  //   }
  //   &:nth-child(11) {
  //     grid-column: 5;
  //   }
  // }
}

.reminder-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.reminder-number {
  font-size: 1.5rem;
  font-weight: 500;
  color: #222;
  margin-bottom: 2px;
}

.reminder-label {
  // font-size: 1rem;
  color: #666;
}

.reminder-badge {
  // position: absolute;
  // top: -10px;
  // right: -10px;
  // background-color: #ffd700;
  // color: #222;
  // font-size: 0.8rem;
  // font-weight: bold;
  // padding: 2px 8px;
  // border-radius: 4px;
}
</style>
