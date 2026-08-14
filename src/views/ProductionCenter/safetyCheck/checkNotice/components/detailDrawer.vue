<script setup>
import { ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { checkNoticeDetails } from '@/data/safetyCheck/index';
import { checkSafetyTypeMap } from '../../constants.js';

const drawerVislble = ref(false);
const formData = ref({});
const handleClose = () => {
  drawerVislble.value = false;
};
const props = defineProps({
  customModule: {
    type: String,
    default: '',
  },
});
const open = async (row) => {
  // console.log('row ===>', row);
  const res = await checkNoticeDetails(row.id);
  if (res.code === 200) {
    formData.value = { ...res.data };
    renderingFunc(formData.value.inspectors);
  }
  drawerVislble.value = true;
};
const checkPersonnel = ref([]);
const renderingFunc = (dataPeople) => {
  let groupedObj = dataPeople.reduce((acc, item) => {
    const { orgCode, fullName: name } = item;
    if (!acc[orgCode]) {
      acc[orgCode] = [];
    }
    acc[orgCode].push(name);
    return acc;
  }, {});
  // 渲染检查人员
  checkPersonnel.value = Object.entries(groupedObj).map(([orgCode, name]) => {
    return { orgCode, name };
  });
};

defineExpose({
  open,
});
</script>
<template>
  <DrawerDialog
    v-model="drawerVislble"
    :with-header="false"
    size="90%"
    :before-close="handleClose"
    :body-class="'bodyClass'"
    :scrollbar-always-on="false"
    :append-to-body="true">
    <div>
      <div class="cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">返回</span>
      </div>
    </div>

    <!-- <el-scrollbar> -->
    <div class="drawer-container">
      <!-- <div class="mb-5px section-title">问题信息</div> -->
      <div class="backColor" style="width: 100%; padding: 20px">
        <el-row :gutter="20" class="mb-5px">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">检查名称：</span>
              <span class="info-value">{{ formData.notificationName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">检查类型：</span>
              <span class="" :key="index" v-for="(item, index) in formData.checkType"
                >{{ checkSafetyTypeMap[formData.checkType[index]] ?? '-' }},</span
              >
            </div>
            <!-- <div class="info-item">
                <span class="info-label">检查名称：</span>
                <span class="info-value">{{ formData.checkName }}</span>
              </div> -->
          </el-col>
        </el-row>

        <!-- <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查类型：</span>
                <span class="" :key="index" v-for="(item, index) in formData.checkType"
                  >{{ checkSafetyTypeMap[formData.checkType[index]] ?? '-' }},</span
                >
              </div>
            </el-col>
          </el-row> -->

        <el-row :gutter="20" class="mb-5px">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">检查时间：</span>
              <span class="info-value">{{ formData.checkStartDate }} - {{ formData.checkEndDate }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">检查标段：</span>
              <span class="info-value">{{ formData.checkOrgCodes }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="mb-5px">
          <el-col :span="12">
            <div class="info-item">
              <span class="info-label">检查人员：</span>
              <div>
                <span v-for="(item, index) in checkPersonnel" :key="index">
                  <div class="info-value">{{ item.orgCode }}: {{ item.name.join('、') }}</div>
                </span>
              </div>
            </div>
          </el-col>
        </el-row>
        <el-row class="mb-5px">
          <div class="info-item">
            <span class="info-label">其他检查人员：</span>
            <div class="info-value w-s-p-line">{{ formData.otherPersonnel }}</div>
          </div>
        </el-row>

        <el-row class="mb-5px">
          <div class="info-item">
            <span class="info-label">检查内容：</span>
            <div class="info-value w-s-p-line">{{ formData.checkContent }}</div>
          </div>
        </el-row>

        <el-row class="mb-5px">
          <div class="info-item">
            <span class="info-label">检查依据：</span>
            <div class="info-value w-s-p-line">{{ formData.checkBasis }}</div>
          </div>
        </el-row>

        <el-row class="mb-5px">
          <div class="info-item">
            <span class="info-label">检查重点：</span>
            <div class="info-value w-s-p-line">{{ formData.checkKeyPoints }}</div>
          </div>
        </el-row>

        <el-row class="mb-5px">
          <div class="info-item">
            <span class="info-label">检查要求：</span>
            <div class="info-value w-s-p-line">{{ formData.checkRequirements }}</div>
          </div>
        </el-row>

        <div>
          <div class="info-label">附件：</div>
          <div>
            <div style="line-height: 1.2; width: 100%">
              <FileUpload
                :customModule="props.customModule"
                :show-label="true"
                :labelRequired="false"
                :show-del="false"
                :listBac="'#ffffff'"
                :showUploadBtn="false"
                :limit="formData.sysFiles?.length || 0"
                :show-tips="false"
                :file-type="['pdf']"
                v-model="formData.sysFiles">
              </FileUpload>
            </div>
            <div v-if="!formData?.sysFiles || formData?.sysFiles?.length === 0">无</div>
          </div>
        </div>
      </div>
    </div>
    <!-- </el-scrollbar> -->
  </DrawerDialog>
</template>
<style scoped>
.drawer-container {
  height: 100%;
  width: 85%;
  margin: 0 auto;
}
.backColor {
  background-color: #f9f9f9;
  border-radius: 4px;
  width: 500px;
  /* margin-bottom: 10px; */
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
:deep(.el-drawer__body) {
  overflow: hidden !important;
}
.bodyClass {
  overflow: hidden !important;
}
</style>
