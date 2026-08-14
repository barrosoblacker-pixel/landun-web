<template>
  <div class="detailBox h-full" style="overflow-x: hidden">
    <el-row :gutter="40">
      <el-col :span="12">
        <div>风险代码：{{ detailInfo.code || '-' }}</div>
      </el-col>
      <el-col :span="12">
        <div>风险名称：{{ detailInfo.name || '-' }}</div>
      </el-col>
      <el-col :span="12">
        <div>风险点：{{ detailInfo.point || '-' }}</div>
      </el-col>
      <el-col :span="12">
        <div>
          风险等级：
          <span :style="{ color: getLevelInfo(detailInfo?.level)?.bgColor || '' }">{{ getLevelInfo(detailInfo?.level)?.label ?? '-' }}</span>
        </div>
      </el-col>
      <el-col :span="24">
        <div>可能导致事故类型：{{ detailInfo.accidentTypeName || '-' }}</div>
      </el-col>
      <el-col :span="24">
        <div>管控措施：{{ detailInfo.measure || '-' }}</div>
      </el-col>
      <el-col :span="12">
        <div>创建人：{{ detailInfo.createBy?.name || '-' }}</div>
      </el-col>
      <el-col :span="12">
        <div>创建时间：{{ detailInfo.createTime || '-' }}</div>
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import { getLevelInfo } from '../../constants';
defineProps({
  detailInfo: {
    type: Object,
    default: () => {},
  },
});
</script>
<style scoped lang="scss">
.detailBox {
  background-color: #f9f9f9;
  border-radius: 10px;
  //   overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
</style>
