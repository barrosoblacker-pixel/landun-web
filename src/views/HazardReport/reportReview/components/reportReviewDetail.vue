<script setup lang="ts">
import { defile } from '@/utils/jsencrypt';
import { getReportReviewDetailInfo } from '@/data/hazardReport/hazard_reportApi';
import { useLoading } from '@/composables/useLoading';
import { HAZARD_TYPE_ENUM, IDENTITY_TYPE } from '../index.config';
import { toChineseNumber } from '@/utils/utils';
import { computed, ref } from 'vue';
import { ReportReviewFormVo, ReportReviewListVo, ConfigUserInfo } from '@/data/hazardReport/hazard_reportType';
import { assign } from 'lodash';
import AppViewer from '@/components/biz/AppViewer.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { Check, Close } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
const { loading, wrapLoading } = useLoading();
const modalOpen = ref<boolean>(false);
const detailInfo = ref<ReportReviewFormVo>({});
const sid = ref<string>('');
const rowData = ref<ReportReviewListVo>({});

// 开启后事件
function handleOpened() {
  wrapLoading(async () => {
    await getReportReviewDetailInfo(sid.value).then((res) => {
      assign(detailInfo.value, { ...res?.data, orgCode: rowData.value?.orgCode });
    });
  });
}

// 问题类型对应详情描述渲染
const renderText = computed(() => {
  switch (detailInfo.value?.type) {
    case 'HIDDEN_PROBLEM':
      return '隐患';
    case 'SUGGESTION':
      return '合理化建议';
    case 'PROBLEM_COMPLAINT':
      return '投诉';
    default:
      return '隐患';
  }
});

// 问题类型对应详情内容渲染开关
const renderFlag = computed(() => detailInfo.value?.type === 'HIDDEN_PROBLEM');

// 审核流程工具函数
const isLevelPassed = (auditList: ConfigUserInfo[]) => {
  return auditList.every((item) => item.pass === '1');
};

const isLevelRejected = (auditList: ConfigUserInfo[]) => {
  return auditList.some((item) => item.pass === '0');
};

const getLevelStatus = (auditList: ConfigUserInfo[]) => {
  if (isLevelPassed(auditList)) return 'passed';
  if (isLevelRejected(auditList)) return 'rejected';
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
  modalOpen.value = false;
}

defineExpose<{
  open: (row: ReportReviewListVo) => void;
}>({
  open: (row: ReportReviewListVo) => {
    sid.value = row?.id ?? '';
    modalOpen.value = true;
    rowData.value = row;
  },
});
</script>
<template>
  <DefaultDialog width="800px" title="详情" :model-value="modalOpen" @opened="handleOpened" :before-close="handleClose" destroy-on-close>
    <el-scrollbar height="500" v-loading="loading" style="padding: 0 25px 0 15px">
      <div class="title">{{ '问题描述' }}</div>
      <div class="content">
        <el-row>
          <el-col class="mb-4" :span="24"> 标段号：{{ detailInfo?.orgCode || '-' }} </el-col>
          <el-col class="mb-4" :span="24"> 问题编号：{{ detailInfo?.num || '-' }} </el-col>
          <el-col class="mb-4" :span="24"> 报告方式：{{ IDENTITY_TYPE[detailInfo?.open ?? ''] || '-' }} </el-col>
          <el-col class="mb-4" :span="24">姓名：{{ detailInfo?.open === '1' ? detailInfo?.name || '' : '****' }}</el-col>
          <el-col class="mb-4" :span="24">联系方式：{{ detailInfo?.open === '1' ? detailInfo?.phoneNumber || '' : '****' }}</el-col>
          <el-col class="mb-4" :span="24">{{ `${renderText}类别：` }}{{ detailInfo?.pdCategoryName || '-' }}</el-col>
          <el-col v-if="renderFlag" class="mb-4" :span="24">问题类型：{{ HAZARD_TYPE_ENUM[detailInfo?.type ?? ''] ?? '-' }}</el-col>
          <el-col class="mb-4" v-if="rowData.type !== 'HIDDEN_PROBLEM'" :span="24"
            >{{ `${renderText}类型：` }}{{ detailInfo?.pdTypeName || '-' }}</el-col
          >

          <el-col class="mb-4" :span="24">隐患所在网格区域： {{ detailInfo?.pileRegion || '-' }}</el-col>
          <el-col class="mb-4" :span="24">{{ `${renderText}描述：` }} {{ detailInfo?.description || '-' }}</el-col>
          <el-col class="mb-4" :span="24" v-if="renderFlag">问题依据： {{ detailInfo?.basis || '-' }}</el-col>
          <el-col class="mb-4" :span="24">整改建议： {{ detailInfo?.rectificationSuggestions || '-' }}</el-col>
          <el-col class="mb-4" :span="24" v-if="detailInfo?.fileData?.length"
            >{{ `${renderText}照片：` }}
            <AppViewer :viewerType="'picture'" :fileList="detailInfo?.fileData" />
          </el-col>
        </el-row>
        <!-- <el-row :column="4" style="background: #f9fafb; width: 400px">
          <el-descriptions-item label="标段号：" :span="4">{{ detailInfo?.orgCode || '-' }}</el-descriptions-item>
          <el-descriptions-item label="问题编号：" :span="4">{{ detailInfo?.num || '-' }}</el-descriptions-item>
          <el-descriptions-item label="报告方式：" :span="4">{{ IDENTITY_TYPE[detailInfo?.open ?? ''] || '-' }}</el-descriptions-item>
          <el-descriptions-item label="姓名：" :span="4"> {{ detailInfo?.open === '1' ? detailInfo?.name || '' : '****' }}</el-descriptions-item>
          <el-descriptions-item label="联系方式：" :span="2">{{
            detailInfo?.open === '1' ? detailInfo?.phoneNumber || '' : '****'
          }}</el-descriptions-item>
          <el-descriptions-item v-if="renderFlag" label="问题类型：" :span="2">{{
            HAZARD_TYPE_ENUM[detailInfo?.type ?? ''] ?? '-'
          }}</el-descriptions-item>
          <el-descriptions-item :label="`${renderText}类型：`" :span="2">{{ detailInfo?.pdTypeName || '-' }}</el-descriptions-item>
          <el-descriptions-item :label="`${renderText}类别：`" :span="2">{{ detailInfo?.pdCategoryName || '-' }}</el-descriptions-item>
          <el-descriptions-item v-if="renderFlag" label="隐患所在网格区域：" :span="4">{{ detailInfo?.pileRegion || '-' }}</el-descriptions-item>
          <el-descriptions-item :label="`${renderText}描述：`" :span="4" class-name="custom-content">{{
            detailInfo?.description || '-'
          }}</el-descriptions-item>
          <el-descriptions-item v-if="renderFlag" label="依据：" :span="4">
            <template #label>
              <div style="display: flex">
                <div>依据：</div>
                <div style="word-break: break-all; flex-shrink: 0; flex: 1">{{ detailInfo?.basis || '-' }}</div>
              </div>
            </template>
          </el-descriptions-item>
          <el-descriptions-item label="照片：" :span="4" v-if="detailInfo?.fileData?.length">
            <AppViewer :viewerType="'picture'" :fileList="detailInfo?.fileData" />
          </el-descriptions-item>
        </el-row> -->
      </div>
      <!-- 审核流程 -->
      <div v-if="detailInfo?.pdAuditVos && Object.keys(detailInfo?.pdAuditVos).length > 0" class="audit-flow">
        <div class="flow-title">审核流程</div>
        <div class="audit-timeline p-3">
          <div class="timeline-line"></div>

          <template v-for="([level, auditList], index) in Object.entries(detailInfo?.pdAuditVos || {})" :key="index">
            <!-- 审核级别标题 -->
            <div class="timeline-level">
              <div class="level-icon" :class="getLevelStatus(auditList)">
                <el-icon v-if="isLevelPassed(auditList)"><Check /></el-icon>
                <el-icon v-else-if="isLevelRejected(auditList)"><Close /></el-icon>
                <span v-else>{{ toChineseNumber(index) }}</span>
              </div>
              <span class="level-title"> {{ level === '1' ? '一' : level === '2' ? '二' : level === '3' ? '三' : level }}级审核 </span>
            </div>

            <!-- 审核人员列表 -->
            <div class="audit-list bg-[#f8f9fa] rounded-[10px]">
              <div class="audit-card" v-for="item in auditList" :key="item.id">
                <div class="audit-avatar">
                  <img v-if="item.img" :src="defile(item.img[0]?.filePath) || ''" />
                  <span v-else>{{ item.createBy?.name?.charAt(0) || '?' }}</span>
                  <div v-if="item.pass === '1'" class="avatar-check">
                    <el-icon size="10"><Check /></el-icon>
                  </div>
                </div>
                <div class="audit-info">
                  <div class="flex flex-col">
                    <div class="audit-name-row">
                      <span class="audit-name">{{ item.createBy?.name || '-' }}</span>
                      <span class="audit-time">{{ item.createTime || '-' }}</span>
                    </div>
                    <div class="audit-position">
                      {{
                        item?.departmentName && item?.postName
                          ? `${item.departmentName} - ${item.postName}`
                          : item?.postName || item?.departmentName || '-'
                      }}
                    </div>
                  </div>
                  <!-- 不通过原因 -->
                  <div v-if="hasRejectReason(auditList)" class="reject-reason">
                    {{ getRejectReason(auditList) }}
                  </div>
                  <div class="reject-reason mt-2" v-if="item.fileData?.length">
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

                  <!-- <div class="audit-result" v-if="item.pass">审核结果：{{ AUDIT_TYPE[item.pass] || '-' }}</div> -->
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </el-scrollbar>
  </DefaultDialog>
</template>
<style lang="scss" scoped>
.title {
  font-size: 15px;
  color: var(--el-text-color-primary);
  margin-bottom: 10px;
  padding-left: 10px;
}
.content {
  border-radius: 10px;
  padding: 10px 20px;
  background-color: #f8f9fa;
  margin-bottom: 15px;
}

/* 审核流程样式 */
.audit-flow {
  margin-top: 24px;
  .flow-title {
    font-size: 15px;
    color: var(--el-text-color-primary);
    margin-bottom: 12px;
    padding-left: 10px;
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
  display: flex;
  // align-items: center;
  border-radius: 8px;
  margin-bottom: 8px;
  position: relative;
}

.audit-avatar {
  width: 48px;
  height: 48px;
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
  // background-color: #409eff;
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
  margin-bottom: 5px;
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
  margin-bottom: 5px;
}

.audit-result {
  font-size: 12px;
  color: #666;
}

/* 不通过原因 */
.reject-reason {
  // margin: 8px 16px 0 0;
  padding: 12px;
  background-color: #fff;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  border: 1px solid #f5f5f5;
}
</style>
