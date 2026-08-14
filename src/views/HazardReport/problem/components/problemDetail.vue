<template>
  <DrawerDialog :model-value="detailVisible" :with-header="false" :before-close="handleClose">
    <div class="fixed top-22px z-10">
      <div class="cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">返回</span>
      </div>
    </div>
    <div v-loading="detaReformLoading" class="drawer-container">
      <el-form ref="detailFormRef" :model="detailForm">
        <div class="mt-20px mb-10px">问题信息</div>
        <div style="background-color: #f9f9f9; margin-bottom: 20px; padding: 20px 20px; border-radius: 8px">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="问题编号：">{{ detailForm.issueNumber }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="检查项目：">{{ detailForm.inspectionItems }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="检查标段："> {{ detailForm.checkOrgIdsName }}</el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="作业活动/工艺类型："> {{ detailForm.questionCategoryName ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="危险有害因素："> {{ detailForm.questionTypeName ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="可能导致的事故类型：">
                <div class="auto-wrap-text">{{ detailForm.typeFinallyName ?? '-' }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="问题描述：">
                <div class="auto-wrap-text">{{ detailForm.problemDescription ?? '-' }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="问题依据：">
                <div class="auto-wrap-text">{{ detailForm.problemBasis ?? '-' }}</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="是否属于隐患：">
                {{ detailForm.hiddenDangerIssue == '0' ? '否' : detailForm.hiddenDangerIssue == '1' ? '是' : '-' }},{{
                  detailForm.categoryName
                }}</el-form-item
              >
            </el-col>
            <el-col :span="12">
              <el-form-item label="检查日期："> {{ detailForm.inspectionDate ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="检查人："> {{ detailForm.inspectorsIdentityName ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="整改建议："> {{ detailForm.rectificationSuggestions ?? '-' }}</el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="问题照片:">
                <FileUpload
                  v-if="detailForm.sysFiles?.length"
                  :showUploadBtn="false"
                  :limit="detailForm.sysFiles?.length"
                  :disabled="true"
                  :showLabel="true"
                  :show-tips="false"
                  :showDel="false"
                  :showDownload="true"
                  v-model="detailForm.sysFiles">
                  <template #default>
                    <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                      <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                      <div class="flex item-center">
                        <div style="color: #1892ff">点击上传</div>
                      </div>
                    </div>
                  </template>
                </FileUpload>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <!-- 整改信息 -->
        <div v-if="problemStatus !== 'NONEED'">
          <div style="margin-bottom: 10px">整改信息</div>
          <div style="background-color: #f9f9f9; margin-bottom: 20px; padding: 20px 20px; border-radius: 8px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="问题所在网格区域："> {{ detailChangeForm?.problemIsLocatedName ?? '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="整改类型："> {{ rectificationTypeEnum[detailChangeForm?.rectificationType] ?? '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="整改截止日期："> {{ detailChangeForm?.deadlineRectification ?? '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <!-- 原 整改方式 -->
                <el-form-item label="责任部门/班组：">
                  {{ rectificationMethodOptins[detailChangeForm?.rectificationMethod] ?? '-' }} -
                  {{ detailChangeForm?.selectDepartmentName ?? '-' }}</el-form-item
                >
              </el-col>
              <el-col :span="12">
                <el-form-item label="整改人员："> {{ detailChangeForm?.rectificationPersonnelIdentityName ?? '-' }}</el-form-item>
              </el-col>
              <!-- <el-col :span="12">
              <el-form-item label="问题整改负责人："> {{ detailChangeForm.problemRectificationName }}</el-form-item>
            </el-col> -->
            </el-row>
          </div>
        </div>

        <!-- 无需下发说明 -->
        <div v-if="problemStatus === 'NONEED'">
          <div style="margin-bottom: 10px">无需下发说明</div>
          <div style="background-color: #f9f9f9; margin-bottom: 20px; padding: 20px 20px; border-radius: 8px">
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="说明：">
                  <div class="auto-wrap-text">
                    {{ detailForm.remake ?? '-' }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建人："> {{ detailForm.updateBy?.name ?? '-' }}</el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建时间："> {{ detailForm.updateTime ?? '-' }}</el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="图片：">
                  <FileUpload
                    :disabled="true"
                    v-if="detailForm.remakeFileList?.length"
                    upload-type="picture"
                    :file-type="['png', 'jpeg', 'jpg']"
                    :limit="detailForm.remakeFileList?.length"
                    v-model="detailForm.remakeFileList" />
                  <span v-else>{{ '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>
      </el-form>
    </div>
  </DrawerDialog>
</template>
<script setup>
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { UploadFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { getParamProblemDetail } from '@/data/hazardReport/problemApi';
import { ref } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { rectificationTypeEnum } from '@/enums/global';
const detailChangeForm = ref();
const detailForm = ref({
  // sysFiles: [],
}); // 详情数据
const detailVisible = ref(false);
const detaReformLoading = ref(false);
const rectificationMethodOptins = {
  0: '由管理部门整改',
  1: '由施工队伍/班组整改',
};
const problemStatus = ref('');
const handleClose = () => {
  detailForm.value = {
    // sysFiles: [],
  };
  detailChangeForm.value = {};
  detailVisible.value = false;
  // detaReformLoading.value = false;
  // emit('close');
};

const open = (id, rowData) => {
  detailVisible.value = true;
  detaReformLoading.value = true;
  problemStatus.value = rowData.problemStatus;

  getParamProblemDetail(id).then((res) => {
    detailForm.value = res.data.problem;
    // 隐患类型 详情未返回 直接从列表数据获取
    detailForm.value.categoryName = rowData.categoryName;
    detailChangeForm.value = res.data.change;
    detaReformLoading.value = false;
  });
};
defineExpose({
  open: open,
});
</script>
<style scoped>
.drawer-container {
  padding: 0 200px;
  /* height: 100%; */
  overflow: hidden;
}
:deep(.el-form-item) {
  margin-bottom: 6px;
}
</style>
