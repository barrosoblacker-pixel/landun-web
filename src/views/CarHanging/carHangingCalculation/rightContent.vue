<template>
  <div class="h-full w-full right-col flex-1 flex flex-col gap-4">
    <!-- Top Visualization Tabs -->
    <div class="visualization-tabs flex gap-2">
      <el-button border size="default" :type="viewTab === 'illustration' ? 'primary' : ''" @click="viewTab = 'illustration'">
        吊装荷载/高度/臂长
      </el-button>
      <el-button border size="default" :type="viewTab === 'rope' ? 'primary' : ''" @click="viewTab = 'rope'"> 钢丝绳容许拉力示例图 </el-button>
      <el-button border size="default" :type="viewTab === 'leg' ? 'primary' : ''" @click="viewTab = 'leg'"> 汽车吊支腿反力示例图 </el-button>
    </div>

    <!-- Main Diagram Area -->
    <div
      class="diagram-container flex-1 min-h-0 w-full bg-white rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden relative">
      <!-- Placeholder for the image -->
      <div class="diagram-placeholder min-h-0 w-[80%] h-[90%] border-gray-200 rounded flex items-center justify-center italic">
        <el-image fit="contain" style="width: 100%; height: 100%" :src="currentImage" />
      </div>
    </div>

    <!-- Bottom Status & Actions -->
    <div class="bottom-panel bg-[#f9f9f9] rounded-lg p-4 border border-gray-200 shadow-sm min-h-[140px]">
      <div class="flex gap-4 mb-4">
        <el-button
          type="primary"
          plain
          @click="verify"
          :loading="generatedloading"
          v-permission="'system:CarHangingCalculation:PerformanceGenerateReport'"
          >快速校验</el-button
        >
        <el-button
          type="primary"
          plain
          @click="generateReport"
          :loading="generatedloading"
          v-permission="'system:CarHangingCalculation:PerformanceGenerateReport'"
          >计算书生成</el-button
        >
      </div>

      <div class="status-messages h-[80px] overflow-y-auto custom-scrollbar">
        <div v-for="(msg, index) in newsList" :key="index" class="mb-1">
          <span :class="msg.includes('成功') ? 'text-green-500 font-bold' : 'text-red-500'">{{ msg }}</span>
        </div>
        <!-- <div v-if="status === 'failed'" class="text-red-500 flex items-center gap-2 mb-1">
          <span>校验失败：参数未补充完整；</span>
        </div>
        <div v-if="status === 'success'" class="text-green-500 font-bold">荷载/高度/臂长校验成功满足要求；</div> -->
      </div>
    </div>
  </div>
</template>

<script setup>
import FouroClock from '@/assets/images/FouroClock.png?url';
import leg from '@/assets/images/leg.png?url';
import Load from '@/assets/images/Load.png?url';
import ThreeoClock from '@/assets/images/ThreeoClock.png?url';
import TwooClock from '@/assets/images/TwooClock.png?url';
import { ref, computed, watch } from 'vue';
import {
  calculateGenerate,
  checkLiftingEquipmentPerformance,
  saveLiftingEquipmentPerformance,
} from '@/data/CarHanging/carHangingCalculation/carHangingCalculation.js';
const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
});

const viewTab = ref('illustration');
// const status = ref('failed'); // 'failed' | 'success'
// 1. 创建图片映射表
const imageMap = {
  illustration: Load, // 对应 吊装荷载 按钮
  rope: TwooClock, // 对应 钢丝绳 按钮 (此处可按需修改对应关系)
  leg: leg, // 对应 汽车吊支腿 按钮
  FouroClock: FouroClock, // 对应 荷载 按钮
  ThreeoClock: ThreeoClock, // 对应 钢丝绳 按钮
};

// 2. 创建计算属性，根据 viewTab 实时获取图片地址
const currentImage = computed(() => {
  return imageMap[viewTab.value] || null;
});

// 3. 快速校验函数
/**
 * 先调用保存 在去校验
 */
// 校验结果列表 判断带有校验失败的就设置状态为failed 否则设置状态为success
const newsList = ref([
  // '校验失败：参数未补充完整；',
  // '荷载/高度/臂长校验成功满足要求；',
  // '校验失败：参数未补大大充完整；',
  // '校验失败：参数未补充完整；',
  // '校验失败：参数未补充完整；',
  // '校验失败：参数未补充完整；',
]);
const verify = async () => {
  generatedloading.value = true;
  // Mock verification logic
  // if (
  //   props.form.craneLoadHeightArmDTO &&
  //   props.form.craneWireRopeAllowableTensionDTO &&
  //   props.form.craneAntiOverturningCheckDTO &&
  //   props.form.craneOutriggerReactionDTO
  // ) {
  //   status.value = 'success';
  // } else {
  //   status.value = 'failed';
  // }
  // 保存接口
  newsList.value = [];
  const payload = {
    ...props.form,
    checkout: true,
  }; // 标记为校验状态，后端可根据此字段进行不同的处理
  const saveRes = await saveLiftingEquipmentPerformance(payload);
  // 校验接口
  const res = await checkLiftingEquipmentPerformance({ id: saveRes.data });
  generatedloading.value = false;

  newsList.value = res.data;
};

// 4. 计算书生成函数
/**
 * 先调用保存接口返回id 在去调用数据校验接口 ，在去调用生成接口
 */
const generatedloading = ref(false);
const generateReport = async () => {
  generatedloading.value = true;
  newsList.value = [];

  // 生成接口  // 保存接口
  const payload = {
    ...props.form,
    checkout: true,
  }; // 标记为校验状态，后端可根据此字段进行不同的处理
  const saveRes = await saveLiftingEquipmentPerformance(payload);
  // 校验接口
  checkLiftingEquipmentPerformance({ id: saveRes.data })
    .then((res) => {
      newsList.value = res.data;
      // 生成接口  newsList.value 判断里面如果没有校验失败的就调用生成接口 否则提示校验失败请先校验参数
      if (!newsList.value.some((item) => item.includes('校验失败'))) {
        generatedloading.value = true;
        calculateGenerate({ id: saveRes.data }).then((res) => {
          ElMessage.success(res.msg);
          generatedloading.value = false;
        });
      }
      generatedloading.value = false;
    })
    .catch(() => {
      generatedloading.value = false;
    });
};
//监听form.craneWireRopeAllowableTensionDTO.liftingMethod 吊装方式：1两点吊装 2三点吊装 3四点吊装
watch(
  () => props.form.craneWireRopeAllowableTensionDTO.liftingMethod,
  (newVal) => {
    if (newVal == 1) {
      viewTab.value = 'rope';
    } else if (newVal == 2) {
      viewTab.value = 'ThreeoClock';
    } else if (newVal == 3) {
      viewTab.value = 'FouroClock';
    }
  }
);
</script>

<style lang="scss" scoped>
/* Any styles specific to the right content can go here if needed */
</style>
