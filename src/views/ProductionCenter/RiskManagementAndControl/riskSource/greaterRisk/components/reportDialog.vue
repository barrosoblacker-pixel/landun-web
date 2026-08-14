<template>
  <div class="reportBox">
    <!--  -->
    <el-dialog
      style="padding: 0px"
      class="no-header-dialog"
      v-model="dialogVisible"
      destroy-on-close
      :append-to-body="false"
      width="640"
      @close="dialogClosed"
      :lock-scroll="false">
      <div class="diaContent h-400px">
        <div class="closeIcon" @click="dialogClosed">
          <img src="@/assets/icons/closeIcon.svg?url" alt="" />
        </div>
        <div class="leftBox" @click="showReportDialog('1')">
          <div class="title">
            存在重大安全风险及
            <div>较大安全风险</div>
          </div>
          <div class="flex gap-1">立即上报<right-icon class="w-20px h-20px" /></div>
        </div>
        <div class="rightBox" @click="showReportDialog('2')">
          <div class="title">
            不存在风险需上传
            <div>《无较大以上安全风险承诺书》</div>
          </div>
          <div class="flex gap-1">立即上报<right-icon class="w-20px h-20px" /></div>
        </div>
      </div>
    </el-dialog>
    <!-- 重大风险上报 -->
    <reportDrawer ref="reportDrawerRef" />
    <!-- 无风险上报 -->
    <noRiskReporting ref="noRiskReportingRef" />
  </div>
</template>
<script setup>
import { ref } from 'vue';
import rightIcon from '@/assets/icons//rightIcon.svg?component';
import reportDrawer from './reportDrawer.vue';
import noRiskReporting from './noRiskReporting.vue';
const dialogVisible = ref(false);
function showDialog() {
  dialogVisible.value = true;
}
const reportDrawerRef = ref(null);
const noRiskReportingRef = ref(null);
// 上报
function showReportDialog(type) {
  if (type == 1) {
    // 重大风险
    reportDrawerRef.value.showDrawer(null, 'add');
  } else {
    //不存在重大风险
    noRiskReportingRef.value.showDialog(null, 'add');
  }
  dialogVisible.value = false;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.el-overlay .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding: 0 !important;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.el-dialog__header) {
  display: none;
}
.diaContent {
  position: relative;
  .closeIcon {
    position: absolute;
    right: 10px;
    top: 18px;
    cursor: pointer;
    img {
      width: 20px;
      height: 20px;
    }
  }
  display: flex;
  gap: 50px;
  align-items: center;
  padding: 0 50px;
  color: white;
  .leftBox {
    flex: 1;
    cursor: pointer;
    height: 80%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 40px;
    background: linear-gradient(135deg, #ff8b8b, #ff936f, #ff9b53);
    border-radius: 8px;
    .title {
      text-align: center;
    }
  }
  .rightBox {
    height: 80%;
    cursor: pointer;
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 40px;
    background: linear-gradient(135deg, #0b9bec 0%, #a6d2c2 85%, #fff1aa 100%);
    border-radius: 8px;
    .title {
      text-align: center;
    }
  }
}
</style>
