<template>
  <div class="">
    <!-- 教育视频详情/审核-dialog -->
    <DefaultDialog :title="titleMap[dialogType]" v-model="dialogVisible" destroy-on-close append-to-body width="40vw" @close="dialogClosed">
      <el-scrollbar max-height="500px">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top" style="overflow-x: hidden">
          <div class="detailInfo">
            <div class="detailInfo_row">
              <div class="rowItem">
                <div class="label">名称：</div>
                <div class="value">{{ formInfo.name || '-' }}</div>
              </div>
              <div class="rowItem">
                <div class="label">声明：</div>
                <div class="value">{{ formInfo.reproductionStatement || '-' }}</div>
              </div>
            </div>
            <div class="detailInfo_fileBox">
              <div class="label">视频</div>
              <div class="fileRow" style="position: relative">
                <div
                  class="PlayBtn"
                  @click="playVideo(formInfo?.fileInfo?.filePath)"
                  style="position: absolute; z-index: 200; left: 45%; top: 38%; cursor: pointer">
                  <img :src="PlayBtn" alt="" />
                </div>
                <el-image class="img" :src="defile(formInfo?.fileInfo?.filePath || '') + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
              </div>
            </div>
            <div class="detailInfo_row">
              <div class="label">备注：</div>
              <div class="value">{{ formInfo.remark || '-' }}</div>
            </div>
          </div>
          <el-row :gutter="40" v-if="dialogType != 'detail'">
            <el-col :span="24">
              <el-form-item label="审核结果" prop="auditResult">
                <el-select v-model="formInfo.auditResult" placeholder="请选择">
                  <el-option v-for="item in AUDIT_RESULT" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" v-if="dialogType != 'detail'">
            <el-col :span="24">
              <el-form-item label="备注">
                <el-input maxlength="800" show-word-limit type="textarea" v-model="formInfo.reviewRemark" placeholder="备注" />
              </el-form-item>
            </el-col>
          </el-row>
          <div
            class="auditBox"
            v-if="dialogType == 'detail' && formInfo.auditResult != null"
            style="background-color: #f9f9f9; border-radius: 5px; padding: 10px; font-size: 15px; margin-top: 10px">
            <el-row :gutter="40">
              <el-col :span="12"> 审核结果：{{ formInfo.auditResult ? '通过' : '未通过' }} </el-col>
              <el-col :span="12"> 审核人：{{ formInfo.reviewersName || '-' }} </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12"> 审核时间：{{ formInfo.releaseDate || '-' }} </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24"> 备注：{{ formInfo.reviewRemark || '-' }} </el-col>
            </el-row>
          </div>
        </el-form>
      </el-scrollbar>

      <template #footer v-if="dialogType != 'detail'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确认</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 视频播放 -->
    <PlayVideoComponent ref="PlayVideoComponentRef" />
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { eduVideoDetailService, editEduVideoService } from '@/data/OperationManage/dataManage.js';
import { AUDIT_RESULT } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import { defile } from '@/utils/jsencrypt';
// import { downloadFileByName } from '@/utils/utils';
import PlayBtn from '@/assets/images/VideoPlay.png';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
const PlayVideoComponentRef = ref(null);
const dialogType = ref('');
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formInfo = ref({
  sort: '',
});
const rules = {
  auditResult: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
let titleMap = ref({
  audit: '审核',
  detail: '详情',
});
function showDialog(row, type) {
  dialogType.value = type;
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
// 视频播放
function playVideo(url) {
  if (url) {
    PlayVideoComponentRef.value?.showDialog(url);
  } else {
    ElMessage.warning('暂无视频路径!');
  }
}
// 获取数据详情
function getDataDetail(id) {
  eduVideoDetailService(id).then((res) => {
    formInfo.value = res?.data || {};
    formInfo.value.fileInfo = formInfo.value?.file[0] || {};
    if (dialogType.value != 'detail') {
      formInfo.value.auditResult = true;
      formInfo.value.reviewRemark = null;
    }
  });
}
// // 下载文件
// function downloadFn() {
//   let { filePath, fileName } = formInfo.value.fileInfo;
//   if (filePath && fileName) {
//     downloadFileByName(filePath, fileName);
//   }
// }
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { id: '' };
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = { ...formInfo.value, publishStatus: formInfo.value.auditResult ? 'PUBLISHED' : 'NOPASS' };
      editEduVideoService(params)
        .then(() => {
          emit('refreshData');
          ElMessage.success('提交成功!');
          dialogVisible.value = false;
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.detailInfo {
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-sizing: border-box;
  border-radius: 6px;
  &_row {
    display: flex;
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
    .rowItem {
      width: 50%;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      // .label{
      //   width: 60px;
      // }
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
  &_fileBox {
    display: flex;
    flex-direction: column;
    gap: 8px;
    .fileRow {
      background-color: #ffffff;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .img {
        height: 200px;
        width: 100%;
        border-radius: 6px;
      }
    }
  }
}
</style>
