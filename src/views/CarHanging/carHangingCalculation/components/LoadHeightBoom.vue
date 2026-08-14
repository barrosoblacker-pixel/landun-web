<template>
  <div class="load-height-boom">
    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>荷载</div>
    <div class="pl-2">
      <el-form-item label="汽车吊选型:">
        <el-radio-group v-model="model.craneType">
          <el-radio value="1">单机吊装</el-radio>
          <el-radio value="2">双机抬吊</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="总荷载,包含吊物、吊具、吊索的总和(Q):">
        <el-input v-model="model.totalLoadQ" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item label="动力系数(K1):">
        <el-input v-model="model.dynamicCoefficientK1" disabled></el-input>
      </el-form-item>
      <el-form-item label="起重机的降低系数(K2):" v-if="model.craneType == '2'">
        <el-input v-model="model.reductionCoefficientK2"></el-input>
      </el-form-item>
    </div>

    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>高度</div>
    <div class="pl-2">
      <el-form-item label="吊装半径(R):">
        <el-input v-model="model.liftingRadiusR" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="旋转中心距构筑物距离(r):">
        <el-input v-model="model.rotationCenterToStructureDistanceR" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="起重机的起升高度(H):">
        <el-input v-model="model.liftingHeightH" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="从停机面算起至高度(H1):">
        <el-input v-model="model.heightFromStopToSupportH1" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="安装支座表临边防护高度(H2):">
        <el-input v-model="model.edgeProtectionHeightH2" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="安装间隔(H3):">
        <el-input v-model="model.installationClearanceH3" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="地面至绑扎点的距离(H4):">
        <el-input v-model="model.distanceFromGroundToBindingPointH4" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="高度自绑扎点至中心距(H5):">
        <el-input v-model="model.riggingHeightFromBindingToHookH5" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="吊钩至臂杆顶部的距离(H6):">
        <el-input v-model="model.distanceFromHookToBoomTopH6" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
    </div>

    <div class="section-title text-blue-600 font-bold mb-3 mt-4 flex items-center"><span class="mr-2">*</span>臂长</div>
    <div class="pl-2">
      <el-form-item label="起吊半径(R²):">
        <el-input v-model="model.liftingRadiusR2" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="臂长(L):">
        <el-input v-model="model.armLengthL" type="number">
          <template #append>m</template>
        </el-input>
      </el-form-item>
      <el-form-item label="额定荷载:">
        <el-input v-model="model.ratedLoad" type="number">
          <template #append>
            <div class="w-3 text-center">t</div>
          </template>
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
