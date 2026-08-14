<script setup>
import { ref } from 'vue';
import { QuestionFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { getQuestionListDetail, getExternalQuestionListDetail } from '@/data/checkQuestion/checkQuestion';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { rectificationTypeEnum } from '@/enums/global';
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
const rectificationMethodMap = ref({
  0: '由管理部门整改',
  1: '由施工队伍/班组整改',
});
const statusShow = ref(false);
const sortedGroups = ref([]);
const open = async (row) => {
  statusShow.value = row.problemStatus;
  // row.problemStatus == 'THE_REVIEW_HAS_NOT_BEEN_PASSED'

  // 同步app安全检查模块数据，外部检查调用getExternalQuestionListDetail默认调用getExternalQuestionListDetail（内部检查）
  const res = row?.distinguishType === 'external' ? await getExternalQuestionListDetail(row.id) : await getQuestionListDetail(row.id);
  if (res.code === 200) {
    // 行业专家登记的检查问题 需要默认 由管理部门整改
    if (res.data.inspectorsType == 'INDUSTRY_EXPERT' && res.data.rectificationMethod === '') {
      res.data.rectificationMethod = '0';
    }
    formData.value = {
      ...res.data,
    };

    const grouped = res.data?.rectificationReviewRecordList?.reduce((acc, item) => {
      const sortKey = item.sort;
      if (!acc[sortKey]) {
        acc[sortKey] = {
          sort: parseInt(sortKey),
          rectification: null, // 存储单条整改记录
          reviews: [], // 存储多条复查记录
        };
      }

      if (item.buttonType === 'ISSUES_TO_BE_RECTIFIED') {
        // 如果是整改记录，存储为对象
        acc[sortKey].rectification = item;
      } else if (item.buttonType === 'ISSUES_PENDING_REVIEW') {
        // 如果是复查记录，推入数组
        acc[sortKey].reviews.push(item);
      }

      return acc;
    }, {});

    // 按sort排序，并对每组内的reviews按时间排序
    sortedGroups.value = Object.values(grouped)
      .sort((a, b) => a.sort - b.sort)
      .map((group) => ({
        ...group,
        reviews: group.reviews.sort((a, b) => new Date(a.createTime) - new Date(b.createTime)),
      }));

    // console.log('sortedGroups ===>', sortedGroups.value);
  }
  drawerVislble.value = true;
};
const prompt =
  '1、针对于参建三方检查的问题遵循检查人即复查人规则\n2、行业监管、行业专家检查的问题遵循系统中心-规则配置下整改复查配置规则\n2、针对作业人员提交的问题检查人将会变更为问题下发人，同时也将指定为整改复查人员';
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
    <!-- <div class="position-absolute top-42px left-40px">
      <div class="cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">返回</span>
      </div>
    </div> -->
    <div class="drawer-container">
      <div>
        <div class="mb-5px section-title">问题信息</div>
        <div class="backColor" style="width: 100%; padding: 20px">
          <!-- <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查通知：</span>
                <span class="info-value">{{ formData.checkId }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">检查名称：</span>
                <span class="info-value">{{ formData.checkName }}</span>
              </div>
            </el-col>
          </el-row> -->

          <el-row :gutter="20" class="mb-5px">
            <el-col :span="6">
              <div class="info-item">
                <span class="info-label">检查项目：</span>
                <span class="info-value">{{ formData.inspectionItems }}</span>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="info-item">
                <span class="info-label">检查标段号：</span>
                <span class="info-value">{{ formData.checkOrgCode }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">作业活动/工艺类型：</span>
                <span class="info-value">{{ formData.problemCategoryName ?? '-' }}</span>
              </div>
            </el-col>
          </el-row>
          <el-row class="mb-5px">
            <div class="info-item">
              <span class="info-label">问题描述：</span>
              <div class="info-value w-s-p-line">{{ formData.problemDescription }}</div>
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
                <span class="info-label">危险有害因素：</span>
                <span class="info-value">{{ formData.questionTypeName ?? '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">可能导致的事故类型：</span>
                <div class="info-value w-s-p-line">{{ formData.typeFinallyName ?? '-' }}</div>
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">是否属于隐患：</span>
                <span class="info-value">{{ formData.hiddenDangerIssue === '1' ? '是' : '否' }}</span>
              </div>
            </el-col>
            <el-col :span="12" v-if="formData.hiddenDangerIssue === '1'">
              <div class="info-item">
                <span class="info-label">隐患类别：</span>
                <span class="info-value">{{ formData.selectHazardCategory === '0' ? '一般事故隐患' : '重大事故隐患' }}</span>
              </div>
            </el-col>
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
                <span class="info-label"
                  >检查人：
                  <el-tooltip class="box-item" effect="dark" placement="top">
                    <template v-slot:content>
                      <div class="text-wrapper">
                        {{ prompt }}
                      </div>
                    </template>
                    <el-icon size="17" color="#9d9d9d">
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                </span>

                <span class="info-value">{{ formData.inspectorsName }}</span>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">整改类型：</span>
                <span class="info-value">{{ rectificationTypeEnum[formData.rectificationType] || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">整改截止日期：</span>
                <span class="info-value">{{ formData.deadlineRectification }}</span>
              </div>
            </el-col>
          </el-row>

          <el-row class="mb-5px">
            <div class="info-item">
              <span class="info-label">整改建议：</span>
              <div class="info-value">{{ formData.rectificationSuggestions || '-' }}</div>
            </div>
          </el-row>

          <div>
            <div class="info-item">
              <span class="info-label">问题照片：</span>
              <span class="info-value" v-if="!formData.sysFiles || formData?.sysFiles?.length === 0">-</span>
            </div>
            <div style="line-height: 1.2; width: 100%">
              <FileUpload
                :customModule="props.customModule"
                :disabled="true"
                :show-tips="false"
                :show-label="true"
                :upload-type="'picture'"
                v-model="formData.sysFiles"
                :limit="formData.sysFiles?.length || 0"
                :file-type="['png', 'jpeg', 'jpg']" />
              <!-- <FileUpload
                :customModule="props.customModule"
                :show-label="true"
                :labelRequired="false"
                :show-del="false"
                :listBac="'#ffffff'"
                :showUploadBtn="false"
                :limit="formData.sysFiles?.length || 0"
                :show-tips="false"
                :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                v-model="formData.sysFiles">
              </FileUpload> -->
            </div>
          </div>
        </div>
      </div>
      <div>
        <div class="mt-15px mb-5px section-title">整改信息</div>
        <div class="backColor" style="width: 100%; padding: 20px">
          <el-row :gutter="20" class="mb-5px">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">问题所在网格区域：</span>
                <span class="info-value">{{ formData.problemIsLocatedName || '-' }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">责任部门/班组：</span>
                <span class="info-value">{{
                  `${rectificationMethodMap[formData.rectificationMethod] || '-'} ${formData.selectDepartmentName ? `- ${formData.selectDepartmentName}` : ''}`
                }}</span>
              </div>
            </el-col>
          </el-row>

          <el-row :gutter="20" class="mb-5px" v-if="formData.rectificationPersonnelIdentityName">
            <el-col :span="12">
              <div class="info-item">
                <span class="info-label">整改人员：</span>
                <span class="info-value">{{ formData.rectificationPersonnelIdentityName }}</span>
              </div>
            </el-col>
            <!-- <el-col :span="12">
              <div class="info-item">
                <span class="info-label">问题整改负责人：</span>
                <span class="info-value">{{ formData.problemRectificationName }}</span>
              </div>
            </el-col> -->
          </el-row>
        </div>
      </div>
      <div v-if="sortedGroups?.length > 0">
        <div class="mt-15px mb-5px section-title">整改情况</div>
        <!-- 外层循环分组 -->
        <div v-for="(group, groupIndex) in sortedGroups" :key="'group-' + groupIndex">
          <div class="backColor" style="width: 100%; padding: 20px">
            <!-- 整改信息 -->
            <el-row :gutter="20" class="mb-10px">
              <el-col :span="12">
                <span class="info-label">回复内容:</span>
                <span class="info-value">{{ group.rectification?.rectificationResponse }}</span>
              </el-col>
              <el-col :span="12">
                <span class="info-label">回复时间:</span>
                <span class="info-value">{{ group.rectification?.createTime ?? '-' }}</span>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <span class="info-label">回复人:</span>
                <span class="info-value">{{ group.rectification?.createBy?.name || '-' }}</span>
              </el-col>
            </el-row>
            <!-- 整改照片 -->
            <div class="mt-10px" v-if="group.rectification">
              <div class="info-label">整改照片：</div>
              <div>
                <div style="line-height: 1.2; width: 100%">
                  <FileUpload
                    :customModule="props.customModule"
                    :show-label="true"
                    :labelRequired="false"
                    :show-del="false"
                    :listBac="'#ffffff'"
                    :showUploadBtn="false"
                    :limit="group.rectification.sysFiles?.length || 0"
                    :show-tips="false"
                    :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                    v-model="group.rectification.sysFiles">
                  </FileUpload>
                </div>
              </div>
            </div>
            <el-divider v-if="group.reviews?.length > 0" border-style="dashed" class="my-15px custom-dashed"></el-divider>
            <!-- 整改复查 -->
            <div>
              <el-timeline>
                <el-timeline-item
                  :color="item.passThrough === '1' ? 'red' : '#22bf88'"
                  v-for="item in group.reviews"
                  :key="item.id"
                  :timestamp="item.createTime"
                  placement="top"
                  :class="{ 'no-node': group.reviews?.length <= 1 }"
                  type="primary">
                  <div class="answer">
                    <el-row :gutter="20">
                      <el-col :span="12">
                        <span class="info-label">整改复查结论:</span>
                        <span class="info-value">{{ item.passThrough === '0' ? '通过' : '不通过' }}</span>
                      </el-col>
                      <el-col :span="12">
                        <span class="info-label">复查人:</span>
                        <span class="info-value">{{ item.createBy.name }}</span>
                      </el-col>
                    </el-row>
                    <div class="mt-10px">
                      <span class="info-label">备注:</span>
                      <span class="info-value">{{ item?.rectificationResponse || '-' }}</span>
                    </div>
                    <div class="mt-10px">
                      <div class="info-label">复查照片：</div>
                      <div>
                        <div style="line-height: 1.2; width: 100%">
                          <FileUpload
                            :customModule="props.customModule"
                            :show-label="true"
                            :labelRequired="false"
                            :show-del="false"
                            :listBac="'#ffffff'"
                            :showUploadBtn="false"
                            :limit="item.sysFiles?.length || 0"
                            :show-tips="false"
                            :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                            v-model="item.sysFiles">
                          </FileUpload>
                        </div>
                      </div>
                    </div>
                  </div>
                </el-timeline-item>
              </el-timeline>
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
.text-wrapper {
  /* white-space: normal;
  word-wrap: break-word; */
  white-space: pre-line;
  line-height: 1.5;
}
</style>
