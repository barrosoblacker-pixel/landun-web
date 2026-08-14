<template>
  <div class="h-full w-full">
    <el-scrollbar>
      <div class="flex flex-row justify-center bg-[#f4f6fa] p-6">
        <div class="flex flex-col gap-4 w-full h-full">
          <el-card shadow="never" class="w-full h-fit !rounded-xl !b-0" v-for="item in educationData?.eduList" :key="item.id">
            <div class="flex flex-col items-center">
              <div class="flex flex-col justify-start w-full gap-2">
                <p class="!mb-2 text-[#303133] text-14px font-600">{{ item.title }}</p>
                <p>{{ `${item.title}内容：` }}</p>
                <div class="preserve-newlines" v-html="item.content"></div>
                <p>被教育人：{{ educationData.personName }}</p>
                <p>{{ `${item.title}学时：${item.period}` }}</p>
                <p>{{ `${item.title}人：${item.fullName}` }}</p>
                <p>{{ `${item.title}日期：${!item.educateDate ? '-' : dayjs(item.educateDate).format('YYYY-MM-DD')}` }}</p>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { onMounted, computed, onUnmounted } from 'vue';
import dayjs from 'dayjs';
import { useEducationStore } from '@/store/educationStore';
const { getEducationData, clearEducationData } = useEducationStore();

// 岗前教育数据
const educationData = computed(() => {
  const data = getEducationData();
  return data || {};
});

onMounted(async () => {
  // 没有岗前教育数据
  if (!getEducationData()) {
    console.warn('未找到教育数据，请从人员信息页面进入');
  }
});

onUnmounted(() => {
  clearEducationData();
});
</script>

<style lang="scss" scoped>
.preserve-newlines {
  white-space: pre-wrap; /* 保留换行符并允许自动换行 */
}
</style>
