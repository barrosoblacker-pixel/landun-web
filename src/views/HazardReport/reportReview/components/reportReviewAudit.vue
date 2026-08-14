<script setup lang="ts">
import { defile } from '@/utils/jsencrypt';
import { useLoading } from '@/composables/useLoading';
import { AUDIT_TYPE, HAZARD_TYPE_ENUM, IDENTITY_TYPE } from '../index.config';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { objectToEnum } from '@/utils/utils';
import { computed, reactive, ref } from 'vue';
import { auditForm, ConfigUserInfo, ReportReviewFormVo, ReportReviewListVo } from '@/data/hazardReport/hazard_reportType';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import {
  auditReportReview,
  getAuditConfig,
  getReportReviewDetailInfo,
  updateReportList,
  getCategoryConfigList,
} from '@/data/hazardReport/hazard_reportApi';
import { assign, isEmpty } from 'lodash';
import { UploadFilled, Check, Close, MoreFilled } from '@element-plus/icons-vue';
const { loading, wrapLoading } = useLoading();

const modalOpen = ref<boolean>(false);
const form = ref<auditForm>({});
const detailInfo = ref<ReportReviewFormVo>({});
const formRef = ref<FormInstance | null>(null);
const currentUserList = ref<ConfigUserInfo[]>([]);
const rowData = ref<ReportReviewListVo>({});
const lastAudit = ref<boolean>(false);
const rules: FormRules = reactive({
  pass: [{ required: true, message: '请选择审核结果', trigger: 'change' }],
  reason: [{ required: true, message: '原因不能为空', trigger: 'change' }],
});

const { userIdentity } = storeToRefs(useUserStore());
const { projectId, orgId } = userIdentity.value || {};

// v2.7 隐患类别调整相关
const otherForm = ref<ReportReviewFormVo>({});
const otherFormRef = ref<FormInstance | null>(null);
const otherFormRules: FormRules = reactive({
  pdCategoryId: [{ required: true, message: '请选择隐患类别', trigger: 'change' }],
});
// 隐患类别下拉选项
const pdCategoryOpts = ref<{ label: string; value: string }[]>([]);
const getPdCategoryOpts = async () => {
  await getCategoryConfigList({
    orgId: orgId,
    projectId: projectId,
    type: '1',
  }).then((res) => {
    if (res.code === 200 && res.data) {
      pdCategoryOpts.value = res.data.map((item) => ({
        label: item.name ?? '',
        value: String(item.id ?? ''),
      }));
    }
  });
};

const emits = defineEmits<{
  (event: 'init'): void;
}>();
// debugger;
// 开启后事件
function handleOpened() {
  // debugger;
  wrapLoading(async () => {
    if (rowData.value?.id) {
      await getReportReviewDetailInfo(rowData.value?.id).then((res) => {
        assign(detailInfo.value, { ...res?.data, orgCode: rowData.value?.orgCode });
      });
      if (!detailInfo.value?.id || !detailInfo.value?.pdAuditConfigId) return;
      await getAuditConfig({ id: detailInfo.value?.pdAuditConfigId ?? '' }).then((res) => {
        const { steps = {} } = res.data;
        let list = Object.keys(steps ?? {});
        lastAudit.value = list[list.length - 1] === String(rowData.value?.currentLevel ?? '');
        currentUserList.value = isEmpty(steps) ? [] : steps[rowData.value?.currentLevel ?? ''];
      });

      if (renderFlag.value) {
        otherForm.value.pdCategoryId = detailInfo.value?.pdCategoryId ?? '1';
        await getPdCategoryOpts();
      }
      // v2.7 隐患类别调整相关
      // if (renderFlag.value) {
      //   otherForm.value.pdCategoryId = detailInfo.value?.pdCategoryId || '1';
      //   await getPdCategoryOpts();
      // }
    }
  });
}

// 表单提交事件
async function handleSubmit() {
  if (renderFlag.value) {
    await otherFormRef.value?.validate();
  }
  await formRef.value?.validate();
  wrapLoading(async () => {
    if (rowData.value?.id) {
      // v2.7 隐患类别调整相关
      if (renderFlag.value) {
        const updateParams = {
          id: rowData.value?.id,
          pdCategoryId: otherForm.value.pdCategoryId,
        };
        await updateReportList(updateParams);
      }

      // 原提交逻辑
      let lastEnum = '';
      if (rowData.value?.way === '1') {
        if (form.value?.pass === '0') {
          lastEnum = 'NOT_PASS';
        } else {
          const auditedList = rowData?.value?.currentLevel ? detailInfo.value?.pdAuditFlowVos?.[rowData.value?.currentLevel] || [] : [];
          lastEnum = lastAudit.value && auditedList?.length + 1 === currentUserList.value?.length ? 'ALREADY_PASSED' : 'UNDER_REVIEW';
        }
      } else {
        lastEnum = form.value?.pass === '0' ? 'NOT_PASS' : lastAudit.value ? 'ALREADY_PASSED' : 'UNDER_REVIEW';
      }
      const params = {
        ...form.value,
        reportId: rowData.value?.id,
        fileId: form.value?.fileId?.map((item) => item?.id ?? '')?.filter(Boolean) ?? [],
        projectId: String(projectId ?? ''),
        orgId: String(orgId ?? ''),
        level: rowData.value.currentLevel,
        identityId: userIdentity.value?.id,
        auditConfigId: rowData.value?.pdAuditConfigId,
        pdAuditStatusEnum: lastEnum,
        way: rowData.value?.way,
      };
      await auditReportReview(params).then(() => {
        ElMessage.success('操作成功');
        handleClose();
      });
    }
  });
}

// 问题类型对应详情描述渲染
// const renderText = computed(() => {
//   switch (detailInfo.value?.type) {
//     case 'HIDDEN_PROBLEM':
//       return '隐患';
//     case 'SUGGESTION':
//       return '合理化建议';
//     case 'PROBLEM_COMPLAINT':
//       return '投诉';
//     default:
//       return '隐患';
//   }
// });

// 问题类型对应详情内容渲染开关
const renderFlag = computed(() => detailInfo.value?.type === 'HIDDEN_PROBLEM');

// 审核流程工具函数
const getAuditWay = (auditList: ConfigUserInfo[]) => {
  return auditList.find((item) => item.way)?.way;
};

const isLevelPassed = (auditList: ConfigUserInfo[]) => {
  if (!auditList.length || isLevelRejected(auditList)) return false;

  const auditWay = getAuditWay(auditList);
  if (auditWay === '2') {
    return auditList.some((item) => item.pass === '1');
  }

  return auditList.every((item) => item.pass === '1');
};

const isLevelRejected = (auditList: ConfigUserInfo[]) => {
  return auditList.some((item) => item.pass === '0');
};

const getLevelStatus = (auditList: ConfigUserInfo[]) => {
  if (isLevelRejected(auditList)) return 'rejected';
  if (isLevelPassed(auditList)) return 'passed';
  return 'pending';
};

const hasRejectReason = (auditList: ConfigUserInfo[]) => {
  return auditList.some((item) => item.pass === '0' && item.reason);
};

const getRejectReason = (auditList: ConfigUserInfo[]) => {
  const rejectedItem = auditList.find((item) => item.pass === '0');
  return rejectedItem?.reason || '';
};

// dialog关闭事件
function handleClose() {
  detailInfo.value = {};
  form.value = {};
  modalOpen.value = false;
  emits('init');
}

defineExpose<{
  open: (row?: ReportReviewListVo) => void;
}>({
  open: (row?: ReportReviewListVo) => {
    rowData.value = { ...row };
    modalOpen.value = true;
  },
});
</script>
<template>
  <DefaultDialog width="900px" :model-value="modalOpen" title="问题审核" @opened="handleOpened" :before-close="handleClose" destroy-on-close>
    <div v-loading="loading" style="min-height: 50vh; overflow: hidden">
      <div class="flex h-full">
        <!-- 左侧问题信息 -->
        <el-scrollbar height="600" class="left-panel w-1/2 pr-4 overflow-y-auto">
          <div class="title mb-4">问题信息</div>
          <div class="bg-[#f8f9fa] p-3 rounded-[10px]">
            <div class="info-item mb-3">
              <span class="label">标段名称：</span>
              <span class="value">{{ detailInfo?.orgCode || '-' }}</span>
            </div>

            <div class="info-item mb-3">
              <span class="label">问题编号：</span>
              <span class="value">{{ detailInfo?.num || '-' }}</span>
            </div>

            <div class="info-item mb-3">
              <span class="label">报告类型：</span>
              <span class="value">{{ IDENTITY_TYPE[detailInfo?.open ?? ''] || '-' }}</span>
            </div>

            <div class="info-item mb-3">
              <span class="label">姓名：</span>
              <span class="value">{{ detailInfo?.open === '1' ? detailInfo?.name || '' : '****' }}</span>
            </div>

            <div class="info-item mb-3">
              <span class="label">联系方式：</span>
              <span class="value">{{ detailInfo?.open === '1' ? detailInfo?.phoneNumber || '' : '****' }}</span>
            </div>

            <div class="info-item mb-3" v-if="renderFlag">
              <span class="label">问题类型：</span>
              <span class="value">{{ HAZARD_TYPE_ENUM[detailInfo?.type ?? ''] ?? '-' }}</span>
            </div>

            <div class="info-item mb-3">
              <span class="label">报告日期：</span>
              <span class="value">{{ detailInfo?.createTime || '-' }}</span>
            </div>

            <div class="info-item mb-3" v-if="detailInfo?.fileData?.length">
              <span class="label">问题照片：</span>
              <div class="photo-container mt-2">
                <AppViewer :viewerType="'picture'" :fileList="detailInfo?.fileData" />
              </div>
            </div>

            <div class="info-item mb-3 flex">
              <span class="label">问题描述：</span>
              <div class="value">{{ detailInfo?.description || '-' }}</div>
            </div>

            <div class="info-item mb-3 flex" v-if="renderFlag">
              <span class="label">问题依据：</span>
              <div class="value">{{ detailInfo?.basis || '-' }}</div>
            </div>

            <div class="info-item mb-3 flex">
              <span class="label">整改建议：</span>
              <div class="value">{{ detailInfo?.rectificationSuggestions || '-' }}</div>
            </div>
          </div>

          <!-- 审核流程 -->
          <div v-if="detailInfo?.pdAuditFlowVos && Object.keys(detailInfo?.pdAuditFlowVos).length > 0" class="audit-flow mt-6">
            <div class="flow-title">审核流程</div>
            <div class="audit-timeline p-3">
              <div class="timeline-line"></div>

              <template v-for="([level, auditList], index) in Object.entries(detailInfo?.pdAuditFlowVos || {})" :key="index">
                <div class="timeline-level">
                  <div class="level-icon" :class="getLevelStatus(auditList)">
                    <!-- 不通过 -->
                    <el-icon v-if="isLevelRejected(auditList)"><Close /></el-icon>
                    <!-- 通过 -->
                    <el-icon v-else-if="isLevelPassed(auditList)"><Check /></el-icon>
                    <!-- 在等待 -->
                    <el-icon v-else><MoreFilled /></el-icon>
                    <!-- <span v-else>{{ index + 1 }}</span> -->
                  </div>
                  <span class="level-title"> {{ level === '1' ? '一' : level === '2' ? '二' : level === '3' ? '三' : level }}级审核 </span>
                </div>

                <!-- 审核人员列表 -->
                <div class="audit-list bg-[#f8f9fa] rounded-[10px]">
                  <div class="audit-card" v-for="item in auditList" :key="item.id">
                    <div class="audit-main">
                      <div class="audit-avatar">
                        <img v-if="item.img" :src="defile(item.img[0]?.filePath) || ''" />
                        <span v-else>{{ item.createBy?.name?.charAt(0) || '?' }}</span>
                        <div v-if="item.pass === '1'" class="avatar-check">
                          <el-icon size="10"><Check /></el-icon>
                        </div>
                      </div>
                      <div class="audit-info">
                        <div class="audit-name-row">
                          <span class="audit-name">{{ item.userName || '-' }}</span>
                          <span class="audit-time" v-if="item.auditTime">{{ item.auditTime || '-' }}</span>
                        </div>
                        <div class="audit-position">
                          {{
                            item?.departmentName && item?.postName
                              ? `${item.departmentName} - ${item.postName}`
                              : item?.postName || item?.departmentName || '-'
                          }}
                        </div>
                      </div>
                    </div>
                    <!-- 附件 -->
                    <div v-if="item.fileData?.length" class="audit-attachment">
                      <FileUpload
                        :showDel="false"
                        :showDownload="false"
                        :showUploadBtn="false"
                        :showUpload="false"
                        v-model="item.fileData"
                        class="w-full"
                        :nameWidth="430"
                        :show-tips="false"
                        :file-type="['png', 'jpg', 'jpeg', 'pdf']">
                      </FileUpload>
                    </div>
                  </div>

                  <!-- 不通过原因 -->
                  <div v-if="hasRejectReason(auditList)" class="reject-reason">
                    {{ getRejectReason(auditList) }}
                  </div>
                </div>
              </template>
            </div>
          </div>
        </el-scrollbar>

        <!-- 右侧审核操作 -->
        <div class="right-panel w-1/2 pl-4 border-l">
          <el-form v-if="renderFlag" :model="otherForm" label-position="top" :rules="otherFormRules" ref="otherFormRef">
            <el-form-item prop="pdCategoryId">
              <template #label
                >隐患类别 <span class="text-[#999] text-[12px] ml-8px">选择隐患类别且审核通过后奖励将按照此类别自动计算</span></template
              >
              <el-select
                v-model="otherForm.pdCategoryId"
                placeholder="请选择"
                clearable
                style="width: 100%"
                :disabled="detailInfo?.pdCategoryId != null">
                <el-option v-for="dict in pdCategoryOpts" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>
          </el-form>

          <el-form :model="form" label-position="top" :rules="rules" ref="formRef" class="mt-4">
            <el-form-item label="审核结果" prop="pass">
              <el-select v-model="form.pass" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="dict in objectToEnum(AUDIT_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select>
            </el-form-item>

            <el-form-item label="原因" prop="reason" v-if="form.pass === '0'">
              <el-input v-model="form.reason" placeholder="请输入" style="width: 100%" />
            </el-form-item>

            <el-form-item label-position="top" style="width: 100%">
              <template #label>附件 <span class="text-[#999] text-[12px] ml-8px">仅支持上传.pdf.png.jpeg.jpg格式文件</span> </template>
              <FileUpload
                v-model="form.fileId"
                class="w-full"
                :nameWidth="430"
                :limit="5"
                :projectId="projectId"
                :orgId="orgId"
                :show-tips="false"
                :file-type="['png', 'jpg', 'jpeg', 'pdf']">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="50" class="el-icon--upload"><UploadFilled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template></FileUpload
              >
            </el-form-item>
          </el-form>

          <!-- 底部按钮 -->
          <div class="button-group mt-6">
            <el-button :type="'default'" :disabled="loading" @click="handleClose" class="mr-4">取消</el-button>
            <el-button :type="'primary'" :disabled="loading" @click="handleSubmit" class="submit-btn">提交</el-button>
          </div>
        </div>
      </div>
    </div>
  </DefaultDialog>
</template>
<style scoped lang="scss">
/* 通用样式 */
.title {
  font-size: 16px;
  // font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 16px;
}

/* 左侧面板样式 */
// .left-panel {
//   border-right: 1px solid var(--el-border-color);
// }

.info-item {
  margin-bottom: 12px;
  .label {
    font-weight: 500;
    color: var(--el-text-color-primary);
    margin-right: 8px;
  }
  .value {
    color: var(--el-text-color-primary);
    word-break: break-word;
  }
}

.photo-container {
  margin-top: 8px;
  max-width: 100%;
  :deep(.app-viewer) {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  :deep(.app-viewer-item) {
    width: 80px;
    height: 80px;
    border-radius: 4px;
    overflow: hidden;
  }
}

/* 审核流程样式 */
.audit-flow {
  margin-top: 24px;
  .flow-title {
    font-size: 15px;
    color: var(--el-text-color-primary);
    margin-bottom: 12px;
  }
}

/* 审核时间线 */
.audit-timeline {
  position: relative;
  padding-left: 28px;
}

/* 时间线连接线 */
.timeline-line {
  position: absolute;
  left: 8px;
  top: 18px;
  bottom: 0;
  width: 2px;
  border-left: 2px dashed #d9d9d9;
}

/* 审核级别标题 */
.timeline-level {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  position: relative;
  right: 27px;
  z-index: 1;
}

.level-icon {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  margin-right: 10px;
  flex-shrink: 0;
  &.passed {
    background-color: #10d2a9;
    color: #fff;
  }
  &.rejected {
    background-color: #ff2b2b;
    color: #fff;
  }
  &.pending {
    background-color: #ffb36a;
    color: #fff;
  }
}

.level-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

/* 审核人员列表 */
.audit-list {
  margin-bottom: 24px;
  padding: 10px;
}

/* 审核人员卡片 */
.audit-card {
  // padding: 12px 16px;
  // background-color: #fff;
  border-radius: 8px;
  margin-bottom: 8px;
  position: relative;
}

.audit-main {
  display: flex;
  align-items: center;
  width: 100%;
}

.audit-avatar {
  width: 48px;
  height: 48px;
  // background-color: #409eff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  flex-shrink: 0;
  margin-right: 12px;
  position: relative;

  img {
    display: block;
    width: 48px;
    height: 48px;
    object-fit: cover;
  }
}

/* 头像上的通过标记 */
.avatar-check {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 16px;
  height: 16px;
  background-color: #10d2a9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 10px;
  border: 2px solid #fff;
}

.audit-info {
  flex: 1;
  min-width: 0;
}

.audit-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.audit-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.audit-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}

.audit-position {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.audit-attachment {
  width: 100%;
  margin-top: 8px;
}

/* 不通过原因 */
.reject-reason {
  margin: 8px 16px 0;
  padding: 12px;
  background-color: #fff;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  border: 1px solid #f5f5f5;
}

/* 右侧面板样式 */
.right-panel {
  padding-left: 24px;
  border-left: 1px solid var(--el-border-color);
}

.warning-text {
  font-size: 12px;
  color: var(--el-color-warning);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
}

:deep(.uploadFileUploader) {
  width: 100% !important;
}

:deep(.el-upload) {
  width: 100% !important;
}

/* 按钮组样式 */
.button-group {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  .submit-btn {
    background-color: var(--el-color-primary);
    border-color: var(--el-color-primary);
    &:hover {
      background-color: var(--el-color-primary-light-3);
      border-color: var(--el-color-primary-light-3);
    }
  }
}

/* 表单样式 */
:deep(.el-form-item) {
  margin-bottom: 16px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-primary);
  margin-bottom: 8px;
}

:deep(.el-select),
:deep(.el-input) {
  width: 100%;
}

:deep(.el-upload-list__item) {
  margin-top: 8px;
}

:deep(.el-upload-list__item-name) {
  font-size: 12px;
  color: var(--el-text-color-primary);
}

:deep(.el-upload-list__item-delete) {
  color: var(--el-color-danger);
  &:hover {
    color: var(--el-color-danger-light-3);
  }
}

/* 自定义滚动条样式 */
.custom-scrollbar {
  // 滚动条整体
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  // 滚动条轨道
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  // 滚动条滑块
  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }

  // 滚动条两端按钮（隐藏）
  &::-webkit-scrollbar-button {
    display: none;
  }

  // 适配火狐浏览器
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
}
</style>
