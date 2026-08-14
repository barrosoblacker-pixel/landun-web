<template>
  <div class="industryNews">
    <DrawerDialog
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      :show-close="false"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <!-- <template #header>
        <div class="title">{{ titleMap[drawerType] }}</div>
      </template> -->
      <div class="formContent">
        <el-form ref="lawFormRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" class="px-[40px]">
          <el-text style="font-size: 15px">项目动态内容</el-text>
          <div class="contentBox mt-3 w-[99%]">
            <div class="contentBox_top">
              <div class="contentBox_top_item">
                <el-text class="label">名称：</el-text>
                <el-text class="value">{{ formInfo.name || '-' }}</el-text>
              </div>
              <div class="contentBox_top_item">
                <el-text class="label">声明：</el-text>
                <el-text class="value">{{ formInfo.reproductionStatement || '-' }}</el-text>
              </div>
            </div>

            <div class="content">
              <el-text class="content_title label"
                >内容：
                <div v-html="formInfo.content" class="pt-3"></div>
              </el-text>
              <!-- <el-scrollbar :height="drawerType != 'detail' ? '50vh' : formInfo.auditResult != null ? '60vh' : '70vh'"> -->
              <!-- </el-scrollbar> -->
            </div>
            <div class="remark">
              <el-text class="container label">备注：{{ formInfo.remark || '-' }}</el-text>
              <!-- <div class="value">{{ formInfo.remark || '-' }}</div> -->
            </div>
          </div>
          <el-row :gutter="40" v-if="drawerType != 'detail'">
            <el-col :span="24">
              <el-form-item label="审核结果" prop="auditResult">
                <el-select v-model="formInfo.auditResult" placeholder="请选择">
                  <el-option v-for="item in AUDIT_RESULT" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" v-if="drawerType != 'detail'">
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input type="textarea" v-model="formInfo.reviewRemark" placeholder="备注" />
              </el-form-item>
            </el-col>
          </el-row>
          <!-- <div v-if="drawerType == 'detail' && formInfo.auditResult != null" style="border-radius: 5px; padding: 10px; font-size: 15px">
            <el-text style="font-size: 15px">审核信息</el-text>
            <div class="auditBox p-[14px]">
              <el-row :gutter="40">
                <el-col :span="8">
                  <el-text class="label"> 审核结果：{{ formInfo.auditResult ? '通过' : '未通过' }} </el-text>
                </el-col>
                <el-col :span="8">
                  <el-text class="label"> 审核人：{{ formInfo.reviewersName || '-' }} </el-text>
                </el-col>
                <el-col :span="8">
                  <el-text class="label"> 审核时间：{{ formInfo.releaseDate || '-' }} </el-text>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="24">
                  <el-text class="label">备注：{{ formInfo.reviewRemark || '-' }}</el-text>
                </el-col>
              </el-row>
            </div>
          </div> -->
        </el-form>
      </div>
      <template #footer v-if="drawerType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :loading="submitLoading" type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { AUDIT_RESULT } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { industryNewsDetailService, editIndustryNewsService } from '@/data/OperationManage/dataManage';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const submitLoading = ref(false);
const formInfo = ref({
  content: '',
});

const lawFormRef = ref(null);
const rules = {
  auditResult: [{ required: true, message: '审核结果不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
};
const drawerType = ref('');
// let titleMap = ref({
//   audit: '审核',
//   detail: '详情',
// });
//drawer-开关
const drawerVisible = ref(false);
function showDrawer(row, type) {
  drawerType.value = type;
  if (row.id) {
    getDataDetail(row.id);
  }
  drawerVisible.value = true;
}
// 获取数据详情
function getDataDetail(id) {
  industryNewsDetailService(id).then((res) => {
    formInfo.value = res?.data || {};
    if (drawerType.value != 'detail') {
      formInfo.value.auditResult = true;
      formInfo.value.reviewRemark = null;
    }
  });
}
const emit = defineEmits(['refreshData']);
// 提交
function submitForm() {
  lawFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = { ...formInfo.value, publishStatus: formInfo.value.auditResult ? 'PUBLISHED' : 'NOPASS' };
      editIndustryNewsService(params)
        .then(() => {
          emit('refreshData');
          ElMessage.success('提交成功!');
          drawerVisible.value = false;
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  formInfo.value = {};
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
.title {
  color: #434343;
  font-size: 18px;
  cursor: pointer;
}
.contentBox {
  background-color: #f9f9f9;
  // border-radius: 10px;
  overflow: hidden;
  padding: 14px;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  &_top {
    display: flex;
    &_item {
      width: 50%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      // .label{
      //   width: 100px;
      // }
      .value {
        flex: 1;
      }
    }
  }
  .container {
    word-wrap: break-word; /* IE8+ */
    word-break: break-all; /* 其他浏览器 */
    white-space: normal; /* 默认值，确保正常换行 */
  }
  // .content {
  //   border-radius: 10px;
  //   width: 100%;
  //   .remark {
  //     display: flex;
  //     flex-wrap: wrap;
  //     align-items: center;
  //     padding-top: 8px;
  //     .value {
  //       flex: 1;
  //     }
  //   }
  // }
}
.auditBox {
  margin-top: 15px;
  background-color: #f9f9f9;
  border-radius: 10px;
  overflow: hidden;
  // padding: 14px;
  font-size: 14px;
  // display: flex;
  // flex-direction: column;
  // gap: 8px;
}
.label {
  font-size: 15px;
}
</style>
