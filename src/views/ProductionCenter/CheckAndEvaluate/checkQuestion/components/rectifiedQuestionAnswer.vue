<script setup>
import { ref } from 'vue';
import { QuestionFilled, UploadFilled } from '@element-plus/icons-vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { getQuestionListDetail, editQuestion } from '@/data/checkQuestion/checkQuestion';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
// import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { rectificationTypeEnum } from '@/enums/global';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// const { projectList, orgList } = storeToRefs(useSectionStore());
const drawerVislble = ref(false);
const rectifiedFormData = ref({
  rectificationResponse: '',
  rectificationPhotos: [],
  passThrough: '',
});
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
// const reviewFormData = ref({
//   rectificationResponse: '',

//   rectificationPhotos: '',
// });
// const rectificationFiles = ref([]); // 新增：整改照片文件列表
// const reviewFormDataRef = ref(null);

// 待整改问题是否可保存（默认 true，false 仅待整改问题且 register 为 false）
const rectifiedDisabled = ref(true);
const formData = ref({});
const rectifiedFormDataRef = ref(null);
const handleClose = () => {
  drawerVislble.value = false;
};
const emits = defineEmits(['saveSuccess']);
const rules = ref({
  rectificationResponse: [{ required: true, message: '请输入整改回复内容', trigger: 'blur' }],
  rectificationPhotos: [{ required: true, message: '请上传整改照片', trigger: 'change' }],
  passThrough: [{ required: true, message: '请上传整改照片', trigger: 'change' }],
});
const typeShow = ref('');
const sortedGroups = ref([]);
const open = async (row, type) => {
  resetForm();
  typeShow.value = type;
  detailList(row);
  drawerVislble.value = true;
};
const detailList = async (row) => {
  try {
    loading.value = true;
    const res = await getQuestionListDetail(row.id);
    if (res.code === 200) {
      // 1. 按 sort 分组
      const grouped = res.data?.rectificationReviewRecordList.reduce((acc, item) => {
        const sortKey = item.sort;
        if (!acc[sortKey]) {
          acc[sortKey] = {
            sort: parseInt(sortKey),
            rectification: null, // 存储单条整改记录
            reviews: [], // 存储多条复查记录
          };
        }
        if (item?.buttonType === 'ISSUES_TO_BE_RECTIFIED') {
          // 如果是整改记录，存储为对象
          acc[sortKey].rectification = item;
        } else if (item?.buttonType === 'ISSUES_PENDING_REVIEW') {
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

      formData.value = {
        ...res.data,
      };
      rectifiedDisabled.value = typeShow.value === 'ISSUES_TO_BE_RECTIFIED' && !formData.value.register ? false : true;
    }
  } catch (error) {
    console.log(error, 'detailList error');
  } finally {
    loading.value = false;
  }
};
const resetForm = () => {
  rectifiedFormData.value.rectificationResponse = '';
  rectifiedFormData.value.rectificationPhotos = [];
  rectifiedFormData.value.passThrough = '';
};
const loading = ref(false);
const submitForm = () => {
  try {
    rectifiedFormDataRef.value.validate(async (valid) => {
      // 待整改问题回复
      loading.value = true;
      if (valid) {
        const params = {
          issuesId: formData.value?.id,
          buttonType: typeShow.value,
          passThrough: rectifiedFormData.value.passThrough,
          inspectorsIdentity: formData.value.inspectorsIdentity,
          rectificationReviewRecord: {
            rectificationCheckIssuesId: formData.value.id,
            ...rectifiedFormData.value,
          },
        };
        delete params.rectificationReviewRecord.passThrough;
        const ids = params.rectificationReviewRecord.rectificationPhotos.map((item) => item.id);
        params.rectificationReviewRecord.rectificationPhotos = ids.join(',');
        const res = await editQuestion(params);
        if (res.code === 200) {
          ElMessage.success('整改回复成功');
          handleClose();
          emits('saveSuccess');
        }
      }
    });
  } catch (error) {
    console.log(error, '整改回复错误');
  } finally {
    loading.value = false;
  }
};
const prompt =
  '1、针对于参建三方检查的问题遵循检查人即复查人规则\n2、行业监管、行业专家检查的问题遵循系统中心-规则配置下整改复查配置规则\n2、针对作业人员提交的问题检查人将会变更为问题下发人，同时也将指定为整改复查人员';
defineExpose({
  open,
});
</script>

<template>
  <!-- :body-style="{ padding: '0' }" -->
  <DrawerDialog v-model="drawerVislble" v-if="drawerVislble" :with-header="false" size="90%" :before-close="handleClose" class="drawer">
    <div v-loading="loading">
      <div class="mt-20px ml-40px">
        <div class="cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">返回</span>
        </div>
      </div>
      <div class="drawer-wrapper">
        <div class="scrollable-content">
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
                      <span class="info-value">{{ formData.problemCategoryName }}</span>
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
                    <div class="info-value w-s-p-line">{{ formData.problemBasis }}</div>
                  </div>
                </el-row>
                <el-row :gutter="20" class="mb-5px">
                  <el-col :span="12">
                    <div class="info-item">
                      <span class="info-label">危险有害因素：</span>
                      <span class="info-value">{{ formData.questionTypeName }}</span>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="info-item">
                      <span class="info-label">可能导致的事故类型：</span>
                      <div class="info-value w-s-p-line">{{ formData.typeFinallyName }}</div>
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
                  <el-col :span="12">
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
                    <div class="info-value">{{ formData.rectificationSuggestions || '无' }}</div>
                  </div>
                </el-row>

                <div>
                  <div class="info-label">问题照片：</div>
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
                        :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                        v-model="formData.sysFiles">
                      </FileUpload>
                    </div>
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
                      <span class="info-value">{{ formData.problemIsLocatedName || '无' }}</span>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="info-item">
                      <span class="info-label">责任部门/班组：</span>
                      <span class="info-value">{{
                        `${rectificationMethodMap[formData.rectificationMethod] || '无'} ${formData.selectDepartmentName ? `- ${formData.selectDepartmentName}` : ''}`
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
                <div class="backColor" style="width: 100%; padding: 20px; margin-bottom: 20px">
                  <!-- 整改信息 -->
                  <el-row :gutter="20" class="mb-10px">
                    <el-col :span="12">
                      <span class="info-label">回复内容:</span>
                      <span class="info-value">{{ group.rectification?.rectificationResponse }}</span>
                    </el-col>
                    <el-col :span="12">
                      <span class="info-label">回复时间:</span>
                      <span class="info-value">{{ group.rectification.createTime }}</span>
                    </el-col>
                  </el-row>
                  <el-row :gutter="20">
                    <el-col :span="12">
                      <span class="info-label">回复人:</span>
                      <span class="info-value">{{ group.rectification.createBy.name }}</span>
                    </el-col>
                  </el-row>
                  <!-- 整改照片 -->
                  <div class="mt-10px">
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
                  <el-divider v-if="group.reviews.length > 0" border-style="dashed" class="my-15px custom-dashed"></el-divider>
                  <!-- 整改复查 -->
                  <div>
                    <el-timeline>
                      <el-timeline-item
                        :color="item.passThrough === '1' ? 'red' : '#22bf88'"
                        v-for="item in group.reviews"
                        :key="item.id"
                        :timestamp="item.createTime"
                        placement="top"
                        :class="{ 'no-node': group.reviews.length <= 1 }"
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
                            <span class="info-value">{{ item?.rectificationResponse }}</span>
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
        </div>
        <!-- 新增：固定的整改回复区域 -->
        <div class="fixed-reply-area">
          <div class="pt-20px w-full">
            <el-form ref="rectifiedFormDataRef" :model="rectifiedFormData" :rules="rules" label-position="top">
              <div v-if="typeShow === 'ISSUES_TO_BE_RECTIFIED'">
                <el-form-item label="整改回复" prop="rectificationResponse">
                  <el-input
                    type="textarea"
                    :disabled="!rectifiedDisabled"
                    v-model="rectifiedFormData.rectificationResponse"
                    :autosize="{ minRows: 4, maxRows: 6 }"
                    show-word-limit
                    maxlength="10000"
                    placeholder="请输入整改回复内容"></el-input>
                </el-form-item>
                <el-form-item>
                  <FileUpload
                    :disabled="!rectifiedDisabled"
                    :customModule="props.customModule"
                    class="w-full"
                    :labelRequired="false"
                    :limit="10"
                    :showLabel="true"
                    :formLabel="'整改照片'"
                    :show-tips="true"
                    :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                    v-model="rectifiedFormData.rectificationPhotos"
                    :showDownload="false"
                    :org-id="orgId"
                    :project-id="projectId || ''">
                    <template #default>
                      <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div class="flex item-center">
                          <div style="color: #1892ff">点击上传</div>
                        </div>
                      </div>
                    </template>
                  </FileUpload>
                </el-form-item>
              </div>
              <div v-if="typeShow === 'ISSUES_PENDING_REVIEW'">
                <el-form-item label="整改复查结论" prop="passThrough">
                  <el-select v-model="rectifiedFormData.passThrough">
                    <el-option label="复查通过" value="0"></el-option>
                    <el-option label="复查不通过" value="1"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="备注">
                  <el-input
                    type="textarea"
                    :autosize="{ minRows: 4, maxRows: 6 }"
                    v-model="rectifiedFormData.rectificationResponse"
                    maxlength="10000"
                    show-word-limit
                    placeholder="请输入备注内容"></el-input>
                </el-form-item>
                <el-form-item>
                  <div style="line-height: 1.2; width: 100%">
                    <FileUpload
                      :customModule="props.customModule"
                      :limit="10"
                      :showLabel="true"
                      :formLabel="'复查照片'"
                      :show-tips="true"
                      :file-type="['pdf', 'jpg', 'jpeg', 'png']"
                      v-model="rectifiedFormData.rectificationPhotos"
                      :showDownload="false"
                      :org-id="orgId"
                      :project-id="projectId || ''">
                      <template #default>
                        <div class="w-[540px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md" style="width: 100%">
                          <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                          <div class="flex item-center">
                            <div style="color: #1892ff">点击上传</div>
                          </div>
                        </div>
                      </template>
                    </FileUpload>
                  </div>
                </el-form-item>
              </div>
            </el-form>
          </div>
          <!-- <div v-if="typeShow === 'ISSUES_PENDING_REVIEW'" class="pt-20px">
            <el-form ref="reviewFormDataRef" :model="reviewFormData" :rules="rules" label-position="top"> </el-form>
          </div> -->
          <div class="drawer-footer">
            <el-button @click="drawerVislble = false">取消</el-button>
            <el-button type="primary" @click="submitForm" v-if="rectifiedDisabled">提交</el-button>
          </div>
        </div>
      </div>
    </div>
  </DrawerDialog>
</template>
<style scoped>
/* 新增外层容器 */
.drawer-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.drawer-container {
  padding: 0 200px;
  height: 100%;
  overflow-y: auto;
}
/* 调整可滚动区域 */
.scrollable-content {
  flex: 1;
  overflow-y: auto;
  padding: 30px 0px 400px 0; /* 保持原有padding */
}

/* 调整整改回复区域 */
.fixed-reply-area {
  padding: 0 240px 24px;
  width: 100%; /* 占满整个抽屉宽度 */
  position: fixed;
  bottom: 0;
  left: 0;
  background: white;
  z-index: 2; /* 提高z-index确保阴影覆盖 */
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.backColor {
  background-color: #f9f9f9;
  border-radius: 4px;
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

.upload-tip {
  color: #999;
  font-size: 12px;
  margin-top: 5px;
}
.drawer-footer {
  margin-top: 30px;
  text-align: center;
}
:deep(.el-upload) {
  width: 100%;
}
/* 修改时间线为虚线 */
:deep(.el-timeline-item__tail) {
  border-left: 2px dashed #67e1b5 !important;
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
  border-top: 2px dashed #67e1b5; /* 调整虚线粗细 */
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
