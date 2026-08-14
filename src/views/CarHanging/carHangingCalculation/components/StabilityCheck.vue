<template>
  <div class="stability-check">
    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>验算参数</div>
    <div class="pl-2">
      <el-form-item label="自重加权系数(Kg):">
        <el-input v-model="model.selfWeightWeightedCoefficientKg" type="number"></el-input>
      </el-form-item>
      <el-form-item label="起升荷载加权系数(KQ):">
        <el-input v-model="model.liftingLoadWeightedCoefficientKq" type="number"></el-input>
      </el-form-item>
      <el-form-item label="风动荷载加权系数(Kw):">
        <el-input v-model="model.windLoadWeightedCoefficientKw" type="number"></el-input>
      </el-form-item>
      <el-form-item label="自重荷载(G):">
        <el-input v-model="model.selfWeightLoadG" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="起升荷载(Qj):">
        <el-input v-model="model.liftingLoadQj" type="number">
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
      <el-form-item label="风动荷载(Qw):">
        <el-input v-model="model.windLoadQw" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="载合力点高度(h):">
        <el-input v-model="model.windLoadResultantHeightH" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="支腿横向跨距(m):">
        <el-input v-model="model.outriggerTransverseSpan" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="支腿纵向跨距(m):">
        <el-input v-model="model.outriggerLongitudinalSpan" type="number">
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
