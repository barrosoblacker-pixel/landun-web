<template>
  <div class="studyPersonal">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <div style="display: flex; justify-content: space-between">
          <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
            <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
            <div style="color: #027efa">{{ '返回' }}</div>
          </div>
          <div style="width: 600px">
            <el-steps :active="active" align-center>
              <el-step @click="stepClick(index)" v-for="(item, index) in stepConfig" :key="index" :title="item.title" />
            </el-steps>
          </div>
          <div></div>
        </div>
      </template>
      <!-- overflow-hidden -->
      <div class="w-full h-full flex flex-col" style="padding: 0 200px">
        <component
          @closeDrawer="closeDrawer"
          @updateActiveStep="updateActiveStep"
          @updateBasicInfo="updateBasicInfo"
          ref="componentRef"
          :is="componentName"
          :dataId="dataId"
          :dataStatus="dataStatus"></component>
      </div>
      <template #footer v-if="dataStatus != 'PUBLISHED'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm(0)">保存</el-button>
          <el-button v-if="active == 3" :disabled="submitLoading" type="primary" @click="submitForm(1)">保存并发布</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, markRaw } from 'vue';
import basicConfig from './config/basicConfig.vue';
import dataConfig from './config/dataConfig.vue';
import testConfig from './config/testConfig.vue';
import publishConfig from './config/publishConfig.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const emit = defineEmits(['refreshData']);
const componentName = ref(null);
const submitLoading = ref(false);
const componentRef = ref(null);
const active = ref(0);
const stepConfig = ref([
  {
    title: '基础配置',
    componentName: basicConfig,
  },
  {
    title: '学习资料配置',
    componentName: dataConfig,
  },
  {
    title: '课程测试配置',
    componentName: testConfig,
  },
  {
    title: '发布范围',
    componentName: publishConfig,
  },
]);
//drawer-开关
const drawerVisible = ref(false);
let dataId = ref(null);
const dataStatus = ref(null);
function showDrawer(row) {
  drawerVisible.value = true;
  componentName.value = markRaw(stepConfig.value[active.value].componentName);
  dataId.value = row.id || null;
  //发布状态
  dataStatus.value = row.status;
}
//基础配置信息
const basicConfigInfo = ref({});
function updateBasicInfo(info) {
  basicConfigInfo.value = { ...info };
}
//步骤条点击
function stepClick(index) {
  if (active.value != index) {
    if (dataStatus.value != 'PUBLISHED') {
      ElMessageBox.confirm('是否确认当前信息已保存', '提示', { type: 'warning' }).then(async () => {
        active.value = index;
        componentName.value = markRaw(stepConfig.value[active.value].componentName);
      });
    } else {
      active.value = index;
      componentName.value = markRaw(stepConfig.value[active.value].componentName);
    }
  }
}
//更新当前步骤
function updateActiveStep() {
  // 资料配置保存时若基础配置未开启测试则跳过测试配置项
  if (active.value == 1 && basicConfigInfo.value?.testFlag == 0) {
    active.value = 3;
  } else {
    active.value = active.value + 1;
  }
  componentName.value = stepConfig.value[active.value]?.componentName;
}
function closeDrawer() {
  drawerVisible.value = false;
}
function submitForm(type) {
  componentRef.value.submitData(type);
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  active.value = 0;
  emit('refreshData');
  drawerVisible.value = false;
}

defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.identificationResults {
  width: 100%;
  height: 150px;
  background: #fafafa;
  border-radius: 3%;
  border: 1px dashed #cdd0d6;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: auto;
}
.frontPictureImg :hover {
  background-color: #000000;
}

:deep(.document_upload) {
  width: 100%;
  .upload-file {
    flex: 1;
  }
  .el-upload {
    width: 100% !important;
  }
}
</style>
