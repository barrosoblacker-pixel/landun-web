<template>
  <section class="min-w-0 min-h-0 h-full bg-white rounded-12px p-12px flex flex-col gap-12px">
    <div class="h-108px rounded-8px bg-white shadow-[0_2px_12px_rgba(0,0,0,0.08)] px-22px py-18px flex items-center justify-between gap-18px">
      <div class="min-w-105px">
        <div class="text-24px leading-34px font-600 text-[#262b35]">{{ summary.penaltyTotalAmount }}</div>
        <div class="mt-6px text-13px leading-20px text-[#525a66]">罚款总额（元）</div>
      </div>
      <div class="min-w-0 flex-1 h-86px overflow-hidden">
        <!-- 超过两条时启用无缝滚动；两条及以下保持静态，避免无意义循环。 -->
        <VerticalScroll
          v-if="sectionAmountCanScroll && sectionAmountScrollReady"
          ref="sectionAmountScrollRef"
          :key="sectionAmountScrollKey"
          :list="penaltyOrgList"
          class="h-86px overflow-hidden"
          :step="0.25"
          :hover="true"
          :visible-count="2"
          direction="up">
          <template #default="{ data }">
            <div class="h-48px flex-none pb-10px">
              <div class="h-38px rounded-9px bg-[#ffe8e8] px-14px flex items-center text-12px font-600 text-[#ff3434]">
                {{ data.orgCode }} ：{{ data.penaltyTotalAmount }}
              </div>
            </div>
          </template>
        </VerticalScroll>
        <div v-else class="h-86px overflow-hidden">
          <div v-for="(item, index) in penaltyOrgList" :key="index" class="h-48px flex-none pb-10px">
            <div class="h-38px rounded-9px bg-[#ffe8e8] px-14px flex items-center text-12px font-600 text-[#ff3434]">
              {{ item.orgCode }} ：{{ item.penaltyTotalAmount }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="h-[92px] grid grid-cols-2 gap-8px">
      <div class="rounded-8px bg-[#e9fbfe] px-18px py-16px flex flex-col justify-center">
        <div class="text-24px leading-32px font-500 text-[#262b35]">{{ summary.penaltyTotalCount }}</div>
        <div class="mt-8px text-13px leading-20px text-[#303846]">罚款总次数</div>
      </div>
      <div class="rounded-8px bg-[#fff3ee] px-18px py-16px flex flex-col justify-center">
        <div class="flex items-end gap-12px">
          <span class="text-24px leading-32px font-500 text-[#262b35]">{{ summary.monthNewCount.currentMonthCount }}</span>
          <span class="pb-5px text-11px leading-16px" :class="compareLastMonthCount >= 0 ? 'text-[#ff3d3d]' : 'text-[#00b873]'">
            较上月{{ compareLastMonthCountText }}
          </span>
        </div>
        <div class="mt-8px text-13px leading-20px text-[#303846]">本月新增</div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { VerticalScroll } from 'vue3-seamless-scroll';

const props = defineProps({
  summary: {
    type: Object,
    default: () => ({
      penaltyTotalAmount: 0,
      penaltyTotalCount: 0,
      monthNewCount: {
        currentMonthCount: 0,
        compareLastMonthCount: 0,
      },
      penaltyOrgList: [],
    }),
  },
});

const sectionAmountScrollRef = ref(null);
const sectionAmountScrollReady = ref(false);
// 对接口返回做兜底，避免 penaltyOrgList 为空或未返回时影响组件渲染。
const penaltyOrgList = computed(() => props.summary.penaltyOrgList ?? []);
const compareLastMonthCount = computed(() => props.summary.monthNewCount?.compareLastMonthCount ?? 0);
const compareLastMonthCountText = computed(() => (compareLastMonthCount.value > 0 ? `+${compareLastMonthCount.value}` : compareLastMonthCount.value));
const sectionAmountCanScroll = computed(() => penaltyOrgList.value.length > 2);
const sectionAmountScrollKey = computed(() =>
  penaltyOrgList.value.map((item, index) => `${index}-${item.orgCode}-${item.penaltyTotalAmount}`).join('|')
);

// 滚动插件依赖父容器高度，组件封装后需要等 DOM 尺寸稳定再初始化。
const rebuildSectionAmountScroll = () => {
  sectionAmountScrollReady.value = false;
  sectionAmountScrollReady.value = true;
  sectionAmountScrollRef.value?.reset?.();
  // nextTick(() => {
  //   requestAnimationFrame(() => {
  //     sectionAmountScrollReady.value = true;
  //     nextTick(() => {
  //       sectionAmountScrollRef.value?.reset?.();
  //     });
  //   });
  // });
};

onMounted(() => {
  rebuildSectionAmountScroll();
});

watch(
  penaltyOrgList,
  () => {
    rebuildSectionAmountScroll();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped></style>
