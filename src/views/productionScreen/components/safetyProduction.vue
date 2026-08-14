<template>
  <div class="safetyProduction">
    <div class="safetyProduction_top">
      <div class="leftBox">
        <div class="infoCard">
          <!-- 作业人员平均年龄 -->
          <div class="infoCard_num">{{ getSafetyNumByName('作业人员平均年龄') }}</div>
          <div>作业人员平均年龄</div>
        </div>
        <div class="infoCard">
          <!-- 检查问题数量 -->
          <div class="infoCard_num">{{ getSafetyNumByName('检查问题数量') }}</div>
          <div>检查问题数量</div>
        </div>
        <div class="infoCard">
          <!-- 隐患内部报告数量 -->
          <div class="infoCard_num">{{ getSafetyNumByName('隐患内部报告数量') }}</div>
          <div>隐患内部报告数量</div>
        </div>
      </div>
      <div class="middleBox">
        <!-- 安全生产天数 -->
        <div class="middleBox_title">
          安全生产
          <span style="font-size: 4.5rem; margin: 0 0.5rem; margin-right: 1rem">
            {{ getSafetyNumByName('安全生产天数') }}
          </span>
          天
        </div>
        <!-- <productionIcon style="width: 100%;height: 100%;"/> -->
      </div>
      <div class="rightBox">
        <div class="infoCard">
          <!-- 危大工程总数 -->
          <div class="infoCard_num">{{ getSafetyNumByName('危大工程总数') }}</div>
          <div>危大工程总数</div>
        </div>
        <div class="infoCard">
          <!-- 在建危大工程 -->
          <div class="infoCard_num">{{ getSafetyNumByName('在建危大工程') }}</div>
          <div>在建危大工程</div>
        </div>
        <div class="infoCard">
          <!-- 应急演练次数 -->
          <div class="infoCard_num">{{ getSafetyNumByName('应急演练次数') }}</div>
          <div>应急演练次数</div>
        </div>
      </div>
    </div>
    <div class="safetyProduction_bottom">
      <div class="infoCard">
        <!-- 教育培训次数 -->
        <div class="infoCard_num">{{ getSafetyNumByName('教育培训次数') }}</div>
        <div>教育培训次数</div>
      </div>
      <div class="infoCard">
        <!-- 教育培训人次 -->
        <div class="infoCard_num">{{ getSafetyNumByName('教育培训人次') }}</div>
        <div>教育培训人次</div>
      </div>
      <div class="infoCard">
        <!-- 安全技术交底次数（对应模板文案"安全交底次数"） -->
        <div class="infoCard_num">{{ getSafetyNumByName('安全技术交底次数') }}</div>
        <div>安全交底次数</div>
      </div>
      <div class="infoCard">
        <!-- 安全技术交底人次（对应模板文案"安全交底人次"） -->
        <div class="infoCard_num">{{ getSafetyNumByName('安全技术交底人次') }}</div>
        <div>安全交底人次</div>
      </div>
      <div class="infoCard">
        <!-- 安全会议次数 -->
        <div class="infoCard_num">{{ getSafetyNumByName('安全会议次数') }}</div>
        <div>安全会议次数</div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { watch, defineProps, ref } from 'vue';
import { safetyProduceDetails } from '@/data/screen/screen';
// import productionIcon from '@/assets/icons/screenIcons/productionIcon.svg?component';

const props = defineProps({
  safetyParams: {
    type: Object,
    default: () => ({}),
    required: false,
  },
});

const safetyData = ref([]);
const getSafetyNumByName = (name) => {
  // 匹配接口数据中的对应项
  const targetItem = safetyData.value.find((item) => item.name === name);
  // 存在则返回num，不存在返回'0'，避免页面展示空值
  return targetItem?.num || '0';
};

const getSafetyProductionData = async () => {
  try {
    const { data } = await safetyProduceDetails({ ...props.safetyParams });
    safetyData.value = data;
  } catch (error) {
    console.error('获取安全生产数据失败：', error);
    safetyData.value = [];
  }
};

watch(
  [() => props.safetyParams],
  () => {
    getSafetyProductionData();
  },
  { immediate: true, deep: true }
);
</script>
<style scoped lang="scss">
.safetyProduction {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  .infoCard {
    background-color: #0d3c68;
    border-radius: 0.5rem;
    height: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    &_num {
      font-size: 1.3rem;
    }
  }
  &_top {
    display: flex;
    // height: 62%;
    gap: 1rem;
    height: 74%;
    // border: 1px solid red;
    // height: 21rem;
    .middleBox {
      width: 60%;
      // border: 1px solid red;
      background-image: url('../../../assets/icons/screenIcons/productionIcon.svg');
      background-repeat: no-repeat;
      background-position: center center;
      background-size: contain;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      letter-spacing: 0.3rem;
    }
    .leftBox {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .rightBox {
      flex: 1;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
  }
  &_bottom {
    flex: 1;
    // height: 6.5rem;
    // border: 1px solid red;
    display: flex;
    gap: 1rem;
  }
}
</style>
