<script setup>
import { ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { getFileUrlServiceDetail } from '@/data/tripartiteinspection/index';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const drawerVislble = ref(false);
const formData = ref({});
const handleClose = () => {
  drawerVislble.value = false;
};

const open = async (row) => {
  const res = await getFileUrlServiceDetail(row.id);
  if (res.code === 200) {
    formData.value = {
      ...res.data,
    };
  }
  drawerVislble.value = true;
};
defineExpose({
  open,
});
</script>
<template>
  <DrawerDialog v-model="drawerVislble" size="90%" :before-close="handleClose" :show-close="false">
    <template #header>
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleClose">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
    </template>

    <div class="drawer-container">
      <div>
        <div class="mb-5px section-title">问题信息</div>
        <div class="backColor" style="width: 100%; padding: 20px">
          <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查名称：</span>
                <span class="info-value">{{ formData.checkName }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查项目：</span>
                <span class="info-value">{{ formData.inspectionItems }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查标段号：</span>
                <span class="info-value">{{ formData.checkOrgIds }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">单位名称：</span>
                <span class="info-value">{{ formData.unitName }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row class="mb-5px">
            <div class="info-item">
              <span class="info-label">问题描述：</span>
              <div class="info-value w-s-p-line">{{ formData.problemDescription ?? '-' }}</div>
            </div>
          </el-row>

          <el-row class="mb-5px">
            <div class="info-item">
              <span class="info-label">问题依据：</span>
              <div class="info-value w-s-p-line">{{ formData.problemBasis ?? '-' }}</div>
            </div>
          </el-row>

          <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查日期：</span>
                <span class="info-value">{{ formData.inspectionDate }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查人员：</span>
                <span class="info-value">{{ formData.inspectorsName }}</span>
              </div>
            </el-col>
          </el-row>

          <div>
            <div class="info-item">
              <span class="info-label">问题照片：</span>
              <span class="info-value" v-if="!formData.sysFiles || formData?.sysFiles?.length === 0">-</span>
            </div>
            <div style="line-height: 1.2; width: 100%">
              <FileUpload
                :disabled="true"
                :show-tips="false"
                :show-label="true"
                :upload-type="'picture'"
                v-model="formData.sysFiles"
                :limit="formData.sysFiles?.length || 0"
                :file-type="['png', 'jpeg', 'jpg']" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </DrawerDialog>
</template>
<style scoped>
.drawer-container {
  padding: 0 24px;
}
.backColor {
  background-color: #f9f9f9;
  border-radius: 4px;
  margin-bottom: 10px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  position: relative;
  padding-left: 10px;
}

.section-title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 60%;
  width: 4px;
  background-color: #409eff;
  border-radius: 2px;
}

.info-item {
  display: flex;
  margin-bottom: 12px;
}

.info-label {
  color: #666;
  min-width: 120px;
  text-align: left;
  margin-right: 10px;
}

.info-value {
  color: #333;
  flex: 1;
}

.file-name {
  margin: 0 10px;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.answer {
  padding: 10px;
  background-color: white;
  border-radius: 10px;
}
/* 修改时间线为虚线 */
:deep(.el-timeline-item__tail) {
  border-left: 2px dashed #c3c3c3 !important;
}
/* 隐藏单条记录时的节点 */
:deep(.no-node) .el-timeline-item__node {
  display: none;
}
/* 隐藏单条记录时的时间线 */
:deep(.no-node) .el-timeline-item__tail {
  display: none;
}
.custom-dashed.el-divider--horizontal {
  border-top: 2px dashed #c3c3c3; /* 调整虚线粗细 */
  background-image: none; /* 清除可能的渐变背景 */
}
.w-s-p-line {
  white-space: pre-line;
}
</style>
