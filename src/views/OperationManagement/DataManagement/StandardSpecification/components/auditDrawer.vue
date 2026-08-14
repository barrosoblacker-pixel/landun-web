<template>
  <div class="departPosition">
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div class="title">{{ titleMap[drawerType] }}</div>
      </template>
      <div class="formContent">
        <el-form ref="lawFormRef" :model="formInfo" :rules="rules" label-width="80px" label-position="top" style="margin: 0 50px">
          <div style="font-size: 16px; margin-bottom: 6px">标准规范内容</div>

          <div class="contentBox">
            <div class="contentBox_top">
              <div class="contentBox_top_item">
                <div class="label">名称：</div>
                <div class="value">{{ formInfo.name || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">声明：</div>
                <div class="value">{{ formInfo.reproductionStatement || '-' }}</div>
              </div>
            </div>
            <div class="content">
              <div class="content_title">内容</div>
              <el-scrollbar :height="drawerType != 'detail' ? '50vh' : formInfo.auditResult != null ? '60vh' : '70vh'">
                <div v-html="formInfo.content"></div>
              </el-scrollbar>
              <div class="remark">
                <div class="label">备注：</div>
                <div class="value">{{ formInfo.remark || '-' }}</div>
              </div>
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
                <el-input maxlength="800" show-word-limit type="textarea" v-model="formInfo.reviewRemark" placeholder="备注" />
              </el-form-item>
            </el-col>
          </el-row>

          <div
            class="auditBox"
            v-if="drawerType == 'detail' && formInfo.auditResult != null"
            style="background-color: #f9f9f9; border-radius: 5px; padding: 10px; font-size: 15px">
            <el-row :gutter="40">
              <el-col :span="8"> 审核结果：{{ formInfo.auditResult ? '通过' : '未通过' }} </el-col>
              <el-col :span="8"> 审核人：{{ formInfo.reviewersName || '-' }} </el-col>
              <el-col :span="8"> 审核时间：{{ formInfo.releaseDate || '-' }} </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24"> 备注：{{ formInfo.reviewRemark || '-' }} </el-col>
            </el-row>
          </div>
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
import { detailStandardService, editStandardService } from '@/data/OperationManage/dataManage';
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
let titleMap = ref({
  audit: '审核',
  detail: '详情',
});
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
  detailStandardService(id).then((res) => {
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
      editStandardService(params)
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
  border-radius: 10px;
  overflow: hidden;
  padding: 14px;
  font-size: 14px;
  // height: 57vh;
  // margin-bottom: -30px;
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
      .value {
        flex: 1;
        /* 强制换行 */
        white-space: pre-wrap; /* 保留空白符，但正常换行 */
        /* 或 white-space: normal; */ /* 正常换行，合并空白符 */
        word-break: break-word;
        overflow-wrap: break-word;
        /* 可选：设置最大宽度，防止极端情况 */
        max-width: 100%;
      }
    }
  }
  .content {
    border-radius: 10px;
    width: 100%;
    .remark {
      width: 50%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      padding-top: 8px;
      .value {
        flex: 1;
        /* 强制换行 */
        white-space: pre-wrap; /* 保留空白符，但正常换行 */
        /* 或 white-space: normal; */ /* 正常换行，合并空白符 */
        word-break: break-word;
        overflow-wrap: break-word;
        /* 可选：设置最大宽度，防止极端情况 */
        max-width: 100%;
      }
    }
  }
}
.auditBox {
  margin-top: 15px;
}
</style>
