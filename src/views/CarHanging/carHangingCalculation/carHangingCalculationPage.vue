<template>
  <div class="calculation-page p-4 h-full flex gap-4 overflow-hidden hide-scrollbar" v-loading="loading">
    <!-- Left Column: Input Form -->
    <div class="left-col w-[500px] bg-[#f9f9f9] border border-gray-200 rounded-lg flex flex-col p-4 overflow-y-auto overflow-x-hidden">
      <div class="flex justify-between items-center mb-4">
        <div class="text-lg font-bold flex items-center gap-2">
          <span>基本信息</span>
        </div>
        <el-button
          @click="saveForm"
          type="primary"
          link
          class="flex items-center gap-1"
          v-permission="'system:CarHangingCalculation:PerformanceSave'">
          <!-- <el-icon><CircleCheck /></el-icon> -->
          参数保存
        </el-button>
      </div>

      <el-form :model="form" label-width="auto" label-position="left" size="default">
        <!-- Basic Info Section -->
        <div class="form-section mb-6">
          <el-form-item label="设备品牌" required>
            <el-select v-model="form.bandId" @change="getDeviceNameListFun" placeholder="请选择" class="w-full">
              <el-option v-for="item in projectTypeList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="设备名称" required>
            <el-select @change="getEquipmentModel" v-model="form.equipmentId" placeholder="请选择" class="w-full">
              <el-option v-for="item in deviceNameList" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="设备型号" required>
            <el-input disabled v-model="form.model" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="最大额定起重量" required>
            <el-input disabled v-model="form.weight" placeholder="请输入">
              <template #append>
                <div class="w-3 text-center">t</div>
              </template>
            </el-input>
          </el-form-item>
        </div>

        <!-- Mode Tabs -->
        <div class="type-tabs mb-4">
          <el-radio-group v-model="activeTab" size="default" class="custom-radio-group" @change="handleTabChange">
            <el-radio-button value="load">荷载/高度/臂长</el-radio-button>
            <el-radio-button value="rope" :disabled="!isLoadFilled">钢丝绳容许拉力</el-radio-button>
            <el-radio-button value="stability" :disabled="!isLoadFilled || !isRopeFilled">抗倾覆验算</el-radio-button>
            <el-radio-button value="leg" :disabled="!isLoadFilled || !isRopeFilled || !isStabilityFilled">汽车吊支腿反力</el-radio-button>
          </el-radio-group>
        </div>

        <!-- 荷载/高度/臂长 Section -->
        <LoadHeightBoom v-show="activeTab === 'load'" v-model="form.craneLoadHeightArmDTO" />

        <!-- 钢丝绳容许拉力 Section -->
        <RopeTension v-show="activeTab === 'rope'" v-model="form.craneWireRopeAllowableTensionDTO" />

        <!-- 抗倾覆验算 Section -->
        <StabilityCheck v-show="activeTab === 'stability'" v-model="form.craneAntiOverturningCheckDTO" />

        <!-- 汽车吊支腿反力 Section -->
        <LegReaction v-show="activeTab === 'leg'" v-model="form.craneOutriggerReactionDTO" />
      </el-form>
    </div>

    <!-- Right Column: Visualization & Results -->
    <rightContent :form="form" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue';
// import { CircleCheck } from '@element-plus/icons-vue';
import rightContent from './rightContent.vue';
import LoadHeightBoom from './components/LoadHeightBoom.vue';
import RopeTension from './components/RopeTension.vue';
import StabilityCheck from './components/StabilityCheck.vue';
import LegReaction from './components/LegReaction.vue';
import { getProjectTypeList } from '@/data/equipmentinspection/equipmentinspection.js';
import {
  queryLiftingEquipmentPerformance,
  getLiftingEquipmentPerformanceDetail,
  queryLiftingEquipmentBrandList,
  saveLiftingEquipmentPerformance,
} from '@/data/CarHanging/carHangingCalculation/carHangingCalculation.js';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const activeTab = ref('load');

const form = reactive({
  projectId: userIdentity.value.projectId,
  orgId: userIdentity.value.orgId,
  bandId: '',
  equipmentId: '',
  model: '',
  weight: '',
  craneLoadHeightArmDTO: {
    craneType: '1', //汽车吊选型：1单机吊装，2双机抬吊
    totalLoadQ: '', //总荷载，包含吊物、吊具、吊索的总和(Q)，单位：t
    dynamicCoefficientK1: '1.1', //动力系数(K1)，默认值 1.1
    reductionCoefficientK2: '0.8', //起重机的降低系数(K2)，默认值 0.8
    liftingRadiusR: '', //吊装半径(R)，单位：m
    rotationCenterToStructureDistanceR: '', //旋转中心距构筑物距离(r)，单位：m
    liftingHeightH: '', //起重机的起升高度(H)，单位：m
    heightFromStopToSupportH1: '', //从停机面算起至安装支座表面的高度(H1)，单位：m
    edgeProtectionHeightH2: '', //旋转中心距构筑物距离(r)，单位：m
    installationClearanceH3: '', //安装间隙(H3)，单位：m
    distanceFromGroundToBindingPointH4: '', //构件吊起后地面至绑扎点的距离(H4)，单位：m
    riggingHeightFromBindingToHookH5: '', //索具高度自绑扎点至吊钩的中心距离(H5)，单位：m
    distanceFromHookToBoomTopH6: '', //吊钩至吊臂顶部的距离(H6)，单位：m
    liftingRadiusR2: '', //起吊半径(R²)，单位：m
    armLengthL: '', //臂长(L)，单位：m
    ratedLoad: '', //额定荷载，单位：t
  },
  craneWireRopeAllowableTensionDTO: {
    liftingLoadQj: '', //吊装荷载(Qj)
    wireBreakingTensionSum: '', //钢丝绳的钢丝破断拉力总和，单位：KN
    unevenCoefficientA: '', //钢丝绳之间荷载的不均匀系数(a)，按型号取值
    safetyFactorK: '', //钢丝绳使用安全系数(K)
    liftingMethod: '1', //吊装方式：1两点吊装 2三点吊装 3四点吊装
    liftingPointSpacingM: '', //吊点间距(M)，单位：m
    liftingPointLongitudinalSpacingN: '', //吊点纵向间距(M)，单位：m
    distanceFromHookToLoadH: '', //吊钩至吊物距离(H)，单位：m
  },
  craneAntiOverturningCheckDTO: {
    selfWeightWeightedCoefficientKg: '1', //汽车吊自重加权系数(KG)，默认值 1
    liftingLoadWeightedCoefficientKq: '1.1', //起升荷载加权系数(KQ)，默认值 1.1
    windLoadWeightedCoefficientKw: '1', //风动荷载加权系数(Kw)，默认值 1
    selfWeightLoadG: '', //汽车吊自重荷载(G)，单位：t
    liftingLoadQj: '', //汽车吊起升荷载(Qj)，单位：t
    liftingRadiusR: '', //吊装半径(R)，单位：m
    windLoadQw: '', //风动荷载，按吊物的20%考虑(Qw)，单位：t
    windLoadResultantHeightH: '', //风动载合力点高度(h)，单位：m
    outriggerTransverseSpan: '', //支腿横向跨距，单位：m
    outriggerLongitudinalSpan: '', //支腿纵向跨距，单位：m
  },
  craneOutriggerReactionDTO: {
    lowerWeightG0: '', //汽车吊下部重量(G0)，单位：t
    liftingWeightQ: '', //汽车吊吊装重量(Q)，单位：t
    counterweightWeightG12: '', //汽车吊配重重量(G12)，单位：t
    upperWeightG1: '', //汽车吊上部重量(G1)，单位：t
    liftingRadiusR: '', //吊装半径(R)，单位：m
    outriggerTransverseSpacing2a: '', //支腿横向间距(2a)，单位：m
    outriggerLongitudinalSpacing2b: '', //支腿纵向间距(2b)，单位：m
    counterweightToRotationCenterDistanceR1: '', //配重至转心间距(r1)，单位：m
    turntableCenterToTailRz: '', //转盘中心至车尾(RZ)，单位：m
    lowerCarCenterToTailRc: '', //下车中心至车尾(RC)，单位：m
    outriggerCenterToTailRt: '', //支腿中心距离车尾(Rt)，单位：m
    lowerCarWeightOffsetE0: '', //下车车重偏距(e0)，单位：m
    turntableCenterOffsetE1: '', //转盘中心偏距(e1)，单位：m
  },
});

const isLoadFilled = computed(() => {
  return Object.entries(form.craneLoadHeightArmDTO).every(([key, val]) => {
    if (form.craneLoadHeightArmDTO.craneType !== '2' && key === 'reductionCoefficientK2') {
      return true;
    }
    return val !== '' && val !== null && val !== undefined;
  });
});

const isRopeFilled = computed(() => {
  return Object.entries(form.craneWireRopeAllowableTensionDTO).every(([key, val]) => {
    if (form.craneWireRopeAllowableTensionDTO.liftingMethod !== '3' && key === 'liftingPointLongitudinalSpacingN') {
      return true;
    }
    return val !== '' && val !== null && val !== undefined;
  });
  // return Object.values(form.craneWireRopeAllowableTensionDTO).every((val) => val !== '' && val !== null && val !== undefined);
});

const isStabilityFilled = computed(() => {
  return Object.values(form.craneAntiOverturningCheckDTO).every((val) => val !== '' && val !== null && val !== undefined);
});

const handleTabChange = () => {
  form.craneAntiOverturningCheckDTO.liftingRadiusR = form.craneLoadHeightArmDTO.liftingRadiusR;
  form.craneOutriggerReactionDTO.liftingRadiusR = form.craneLoadHeightArmDTO.liftingRadiusR;
  // if (tab === 'stability') {
  //   // 切换到抗倾性计算时，同步吊装半径
  //   if (!form.craneAntiOverturningCheckDTO.liftingRadiusR) {
  //     // form.craneAntiOverturningCheckDTO.liftingRadiusR = form.craneLoadHeightArmDTO.liftingRadiusR;
  //   }
  // } else if (tab === 'leg') {
  //   // 切换到支腿计算时，同步吊装半径
  //   if (!form.craneOutriggerReactionDTO.liftingRadiusR) {
  //     form.craneOutriggerReactionDTO.liftingRadiusR = form.craneLoadHeightArmDTO.liftingRadiusR;
  //   }
  // }
};

/**
 * 自动计算吊装荷载 (Qj)
 * 逻辑：
 * 1. 单机吊装 (craneType === '1'): Qj = Q * K1
 * 2. 双机抬吊 (craneType === '2'): Qj = (Q * K1) / K2
 */
watch(
  () => [
    form.craneLoadHeightArmDTO.craneType,
    form.craneLoadHeightArmDTO.totalLoadQ,
    form.craneLoadHeightArmDTO.dynamicCoefficientK1,
    form.craneLoadHeightArmDTO.reductionCoefficientK2,
  ],
  ([type, q, k1, k2]) => {
    // 确保基础数值存在，避免出现 NaN
    const Q = parseFloat(q) || 0;
    const K1 = parseFloat(k1) || 1.1;
    const K2 = parseFloat(k2) || 0.8;

    if (type === '1') {
      // 单机吊装公式: Qj = Q * 1.1
      form.craneWireRopeAllowableTensionDTO.liftingLoadQj = Number((Q * K1).toFixed(3));
    } else if (type === '2') {
      // 双机抬吊公式: Qj = Q * 1.1 / 0.8
      form.craneWireRopeAllowableTensionDTO.liftingLoadQj = Number(((Q * K1) / K2).toFixed(3));
    }
  },
  { immediate: true } // 立即执行一次初始化
);

const projectTypeList = ref([]);
// 获取设备品牌
const getProjectTypeListFun = async () => {
  await getProjectTypeList({ managementDifferentiation: 'LIFTING_EQUIPMENT_BAND_TYPE', status: true }).then((res) => {
    projectTypeList.value = res.data.map((item) => ({
      label: item.managementTypeName,
      value: item.id,
    }));
  });
};
//获取设备名称
const deviceNameList = ref([]);
const getDeviceNameListFun = async () => {
  deviceNameList.value = [];
  form.equipmentId = '';
  form.model = '';
  form.weight = '';
  await queryLiftingEquipmentBrandList({ bandId: form.bandId, status: true }).then((res) => {
    deviceNameList.value = res.data.map((item) => ({
      label: item.deviceName,
      value: item.id,
      model: item.model,
      weight: item.weight,
    }));
  });
};
// 获取设备型号
const getEquipmentModel = () => {
  const selected = deviceNameList.value.find((item) => item.value === form.equipmentId);
  if (selected) {
    // 这里假设设备名称和型号是一样的，如果不是，需要根据实际情况调整
    form.model = selected.model;
    form.weight = selected.weight;
  } else {
    form.model = '';
    // form.weight = '';
  }
};
// 保存参数
const saveForm = () => {
  form.checkout = false; //是否校验通过
  form.generate = false; //是否生成计算书
  loading.value = true;
  saveLiftingEquipmentPerformance(form)
    .then((res) => {
      ElMessage.success(res.msg);
    })
    .catch((err) => {
      ElMessage.error(err.message);
    })
    .finally(() => {
      loading.value = false;
      // form.checkout = true;
    });
  // 这里可以调用保存接口，例如：
  // saveLiftingEquipmentPerformance(form).then((res) => {
  //   console.log('Save response:', res);
  // });
};
/**
 * 将 source 的值填充到 target 中，只保留 target 已有的键 根据定义的字段接收后端返回的字段进行赋值
 */
const deepMerge = (target, source) => {
  for (const key in target) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      if (target[key] !== null && typeof target[key] === 'object' && !Array.isArray(target[key])) {
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }
};
/**
 * 每次进来的时候 先调用详情查询有无上次的数据，如果有数据则回显到页面上 并且删除主键ID
 * 详情接口
 */
const loading = ref(false);
const detailsForm = async () => {
  await queryLiftingEquipmentPerformance({ identityId: userIdentity.value?.id }).then((res) => {
    if (res.data) {
      loading.value = true;
      getLiftingEquipmentPerformanceDetail({ id: res.data }).then((res) => {
        // form = res.data;
        deepMerge(form, res.data);
        form.model = res.data.liftingEquipmentDTO.model;
        form.weight = res.data.liftingEquipmentDTO.weight;
        delete form.id;
        queryLiftingEquipmentBrandList({ bandId: form.bandId, status: true }).then((res) => {
          deviceNameList.value = res.data.map((item) => ({
            label: item.deviceName,
            value: item.id,
            model: item.model,
            weight: item.weight,
          }));
          loading.value = false;
        });
      });
    }
  });
};

onMounted(() => {
  getProjectTypeListFun();
  detailsForm();
});
</script>

<style lang="scss" scoped>
// .calculation-page {
//   font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
// }

.custom-radio-group {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;

  :deep(.el-radio-button__inner) {
    border-radius: 4px !important;
    // border: 1px solid #dcdfe6 !important;
    font-size: 13px;
    padding: 8px 12px;
  }

  :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
    background-color: #409eff !important;
    color: #fff !important;
    border-color: #409eff !important;
    box-shadow: none;
  }
}

.section-title {
  position: relative;
  &::before {
    content: '';
    position: absolute;
    left: -12px;
    top: 50%;
    transform: translateY(-50%);
    width: 4px;
    height: 16px;
    background-color: #409eff;
    border-radius: 2px;
  }
}

:deep(.el-form-item) {
  margin-bottom: 12px;
}

:deep(.el-input-group__append) {
  padding: 0 10px;
  background-color: transparent;
  color: #909399;
}

.left-col {
  &::-webkit-scrollbar {
    // width: 6px;
    display: none;
  }
  // &::-webkit-scrollbar-thumb {
  //   background: #ccc;
  //   border-radius: 3px;
  // }
}
</style>
