<template>
  <div class="">
    <!-- 培训计划详情 -->
    <el-scrollbar height="500px">
      <div class="detailBox" style="overflow-x: hidden">
        <el-row :gutter="40">
          <el-col :span="12">
            <div class="row">
              <div class="label">项目名称：</div>
              <div class="value">{{ detailInfo.projectName || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="row">
              <div class="label">标段号：</div>
              <div class="value">{{ detailInfo.orgCode || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="24">
            <div class="row">
              <div class="label">培训计划名称：</div>
              <div class="value">{{ detailInfo.trainTitle || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div>计划月份：{{ detailInfo.planMonth || '-' }}</div>
          </el-col>
          <el-col :span="12">
            <div class="row">
              <div class="label">培训方式：</div>
              <div class="value">{{ detailInfo.trainMethod || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="row">
              <div class="label">培训对象：</div>
              <div class="value">{{ detailInfo.trainObject || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div>创建人：{{ detailInfo.createBy?.name || '-' }}</div>
          </el-col>
          <el-col :span="12">
            <div>创建时间：{{ detailInfo.createTime || '-' }}</div>
          </el-col>
          <el-col :span="24">
            <div>备注：{{ detailInfo.remark || '-' }}</div>
          </el-col>
        </el-row>
      </div>
    </el-scrollbar>
  </div>
</template>
<script setup>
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
  min-height: 490px;
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
.row {
  display: flex;
  .label {
    width: auto;
  }
  .value {
    flex: 1;
  }
}
</style>
