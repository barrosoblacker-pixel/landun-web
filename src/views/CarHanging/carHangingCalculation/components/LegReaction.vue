<template>
  <div class="leg-reaction">
    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>支腿反力参数</div>
    <div class="pl-2">
      <el-form-item label="汽车吊下部重量(G0):">
        <el-input v-model="model.lowerWeightG0" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="汽车吊吊装重量(Q):">
        <el-input v-model="model.liftingWeightQ" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="汽车吊配重重量(G12):">
        <el-input v-model="model.counterweightWeightG12" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="汽车吊上部重量(G1):">
        <el-input v-model="model.upperWeightG1" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="吊装半径(R):">
        <el-input v-model="model.liftingRadiusR" disabled>
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="支腿横向间距(2a):">
        <el-input v-model="model.outriggerTransverseSpacing2a" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="支腿纵向间距(2b):">
        <el-input v-model="model.outriggerLongitudinalSpacing2b" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="配重至转心间距(r1):">
        <el-input v-model="model.counterweightToRotationCenterDistanceR1" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="转盘中心至车尾(Rz):">
        <el-input v-model="model.turntableCenterToTailRz" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="下车中心至车尾(Rc):">
        <el-input v-model="model.lowerCarCenterToTailRc" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="支腿中心距车尾(Rt):">
        <el-input v-model="model.outriggerCenterToTailRt" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="下车车重偏距(e0):">
        <el-input v-model="model.lowerCarWeightOffsetE0" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="转盘中心偏距(e1):">
        <el-input v-model="model.turntableCenterOffsetE1" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
    </div>
  </div>
</template>

<script setup>
const model = defineModel({
  type: Object,
  required: true,
});
</script>

<style lang="scss" scoped>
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
</style>
