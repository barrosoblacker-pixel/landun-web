<template>
  <div class="rope-tension">
    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>钢丝绳参数</div>
    <div class="pl-2">
      <el-form-item label="吊装荷载(Qj):">
        <el-input disabled v-model="model.liftingLoadQj">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="钢丝绳的钢丝破断拉力总和(Fg):">
        <el-input v-model="model.wireBreakingTensionSum" type="number"> <template #append>KN</template></el-input>
      </el-form-item>
      <el-form-item label="钢丝绳之间荷载的不均匀系数(a):">
        <el-input v-model="model.unevenCoefficientA" placeholder="按型号取值" type="number"></el-input>
      </el-form-item>
      <el-form-item label="钢丝绳使用安全系数(K):">
        <el-input v-model="model.safetyFactorK" placeholder="请输入" type="number"></el-input>
        <!-- <el-select v-model="model.safetyFactorK" placeholder="请选择" class="w-full">
          <el-option label="5" value="5" />
          <el-option label="6" value="6" />
          <el-option label="8" value="8" />
        </el-select> -->
      </el-form-item>
      <el-form-item label="吊装方式:" class="self-start">
        <el-radio-group v-model="model.liftingMethod">
          <el-radio value="1">两点吊装</el-radio>
          <el-radio value="2">三点吊装</el-radio>
          <el-radio value="3">四点吊装</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="model.liftingMethod == '3' ? '吊点横向间距(M):' : '吊点间距(M):'">
        <el-input v-model="model.liftingPointSpacingM" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="纵向间距(N):" v-if="model.liftingMethod == '3'">
        <el-input v-model="model.liftingPointLongitudinalSpacingN" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="吊钩至吊物距离(H):">
        <el-input v-model="model.distanceFromHookToLoadH" type="number">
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
:deep(.self-start) {
  .el-form-item__label-wrap {
    margin-right: 80px !important;
  }
}
</style>
