<template>
  <div>
    <DrawerDialog v-model="drawerVisible" :with-header="false" :before-close="handleClose">
      <div>
        <div>
          <div class="cursor-pointer flex items-center" @click="handleClose">
            <el-icon size="20" color="#3F97F8">
              <workInfoBack />
            </el-icon>
            <span style="margin-left: 15px; color: #3f97f8">返回</span>
          </div>
        </div>
        <div class="drawer-container">
          <el-form ref="formRef" :model="formData" :rules="rules" label-position="top" v-loading="formLoading">
            <div class="form-section">
              <el-form-item label="关联检查名称" prop="inspectionNotificationId">
                <el-select clearable v-model="formData.inspectionNotificationId" placeholder="XXX检查通知" @change="handleChange">
                  <el-option v-for="item in notificationList" :key="item.id" :label="item.notificationName" :value="item.id" />
                </el-select>
                <!-- <el-input clearable :maxlength="50"  placeholder="XXX检查通知" :disabled="isEditDisable" /> -->
              </el-form-item>
              <el-form-item label="检查日期" prop="checkDate">
                <el-date-picker
                  disabled
                  clearable
                  v-model="formData.checkDate"
                  type="daterange"
                  startPlaceholder="开始时间"
                  endPlaceholder="结束时间"
                  format="YYYY/MM/DD"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
              <!-- <el-form-item label="检查名称" prop="checkName">
                <el-input disabled clearable :maxlength="50" v-model="formData.checkName" placeholder="请输入" />
              </el-form-item> -->
            </div>
            <!-- <div class="form-section">
              <el-form-item label="检查开始日期" prop="checkStartDate">
                <el-input disabled clearable :maxlength="50" v-model="formData.checkStartDate" placeholder="年/月/日" />
              </el-form-item>
              <el-form-item label="检查结束日期" prop="checkEndDate">
                <el-input disabled clearable :maxlength="50" v-model="formData.checkEndDate" placeholder="年/月/日" />
              </el-form-item>
            </div> -->
            <div>
              <el-form-item label="被检查标段" prop="checkOrgCodes">
                <el-select
                  clearable
                  v-model="formData.checkOrgCodes"
                  @change="inspectionItemsIdHandleChange"
                  disabled
                  placeholder="请选择"
                  style="width: 100%">
                  <el-option v-for="item in projectList" :key="item.id" :label="item.name" :value="item.id"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <el-form-item label="参与检查人员" prop="inspectionParticipants">
              <el-input
                v-model="formData.inspectionParticipants"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 5 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="检查内容" prop="inspectionContent">
              <el-input
                v-model="formData.inspectionContent"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 5 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="总体评价" prop="overallEvaluation">
              <el-input
                v-model="formData.overallEvaluation"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 5 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item label="整改意见" prop="inspectionRecord">
              <el-input
                v-model="formData.inspectionRecord"
                type="textarea"
                maxlength="10000"
                show-word-limit
                :autosize="{ minRows: 5 }"
                placeholder="请输入" />
            </el-form-item>
            <el-form-item>
              <el-text class="pr-5">检查问题</el-text>
              <el-text type="primary" @click="checkIssue" class="cursor-pointer">关联检查问题</el-text>
            </el-form-item>
            <el-form-item prop="rectificationReviewId">
              <el-table :data="checkQuestionTable" style="height: 300px">
                <el-table-column align="center" label="序号" width="55" type="index" fixed />
                <el-table-column label="检查日期" align="center" prop="documentName" width="150">
                  <template #default="scope">
                    <span>{{ scope.row.inspectionDate }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="问题描述" prop="problemDescription" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.problemDescription ? row?.problemDescription : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createBy" label="是否属于隐患" width="130">
                  <template #default="{ row }">
                    <span>{{ row.hiddenDangerIssue === '1' ? '是' : '否' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createTime" label="整改类型" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ rectificationTypeEnum[row?.rectificationType] || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createTime" label="整改截止日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.deadlineRectification ? row?.deadlineRectification : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="{ row }">
                    <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <div class="w-full flex justify-end">
                <BasePagination
                  v-show="questionTotal > 0"
                  @change="handlePageChange"
                  v-model:page="queryParams.pageNumber"
                  v-model:limit="queryParams.pageSize"
                  :total="questionTotal">
                </BasePagination>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DrawerDialog>

    <!-- 检查问题列表 -->
    <DefaultDialog class="dialog min-h-3/5" title="选择问题" v-model="visible" width="60%" append-to-body destroy-on-close>
      <el-form ref="machineryQueryFormRef" :inline="true" class="py-3">
        <el-form-item label="检查日期：" prop="inspectionDate">
          <el-date-picker
            @change="onDataTypeChange"
            v-model="inspectionDate"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :type="'daterange'"
            :clearable="true" />
        </el-form-item>
      </el-form>
      <el-table
        ref="multipleTableRef"
        :data="questionList"
        @selection-change="handleSelection"
        v-loading="loading"
        row-key="id"
        style="height: 300px">
        <el-table-column :selectable="handleSelectable" type="selection" width="55" :reserve-selection="true" />
        <el-table-column align="center" label="序号" width="55" type="index" fixed />
        <el-table-column label="检查日期" align="center" prop="inspectionDate" min-width="100" show-overflow-tooltip />
        <el-table-column label="问题描述" align="center" prop="problemDescription" min-width="100" show-overflow-tooltip />
        <el-table-column label="是否属于隐患" align="center" prop="hiddenDangerIssue" min-width="100" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.hiddenDangerIssue === '1' ? '是' : '否' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" align="center" min-width="100">
          <template #default="{ row }">
            <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <BasePagination
        @change="() => getQuestionLists()"
        v-show="total > 0"
        v-model:page="queryParams.pageNumber"
        v-model:limit="queryParams.pageSize"
        :total="total">
      </BasePagination>
      <template #footer>
        <div class="w-full flex justify-center">
          <el-button @click="visible = false">取 消</el-button>
          <el-button type="primary" @click="confirmSelect">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <detailDrawerBank ref="detailDrawerBankRef" :customModule="'COMPLETEDQUESTION'"></detailDrawerBank>
  </div>
</template>

<script setup>
import { checkNoticeQuetyPage, addCheckRecordService, updateCheckRecordService, infoCheckRecordService } from '@/data/safetyCheck/index';
import BasePagination from '@/components/base/BasePagination.vue';
import detailDrawerBank from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import { getQuestionList } from '@/data/checkQuestion/checkQuestion';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, reactive, watch, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { rectificationTypeEnum } from '@/enums/global';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: formLoading, wrapLoading: formWrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId } = userIdentity.value;
// const projectId = ref(userProjectId || ''); // 行业专家 projectId会为空
const { projectList, orgList } = storeToRefs(useSectionStore());
const currentId = ref(null);
const questionTotal = ref(0);
// 存储选中的问题数据
const selectedQuestions = ref([]);
const multipleTableRef = ref(null); // 表格实例的 ref
const checkedQuestionIds = ref(new Set());
const inspectionDate = ref(null);
const questionList = ref([]);
const drawerVisible = ref(false);
const formRef = ref(null);
const model = ref('add');
const detailDrawerBankRef = ref(null);
const checkQuestionTable = ref([]);
const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const notificationList = ref([]);
// const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const total = ref(0);
const formData = reactive({
  inspectionNotificationId: '',
  // checkStartDate: '',
  // checkEndDate: '',
  notificationName: '',
  rectificationReviewId: [],
  // checkName: '',
  checkDate: [],
});
const visible = ref(false);

const rules = reactive({
  inspectionNotificationId: [{ required: true, message: '请选择关联检查名称', trigger: ['blur'] }],
  checkDate: [{ required: true, message: '请选择检查日期', trigger: 'blur' }],
  // checkEndDate: [{ required: true, message: '请选择检查结束日期', trigger: 'blur' }],
  // checkName: [{ required: true, message: '请输入检查名称', trigger: 'blur' }],
  checkOrgCodes: [{ required: true, message: '请选择被检查标段', trigger: 'blur' }],
  inspectionParticipants: [{ required: true, message: '请输入', trigger: 'blur' }],
  inspectionContent: [{ required: true, message: '请输入', trigger: 'blur' }],
  overallEvaluation: [{ required: true, message: '请输入', trigger: 'blur' }],
  inspectionRecord: [{ required: true, message: '请输入', trigger: 'blur' }],
});

const checkIssue = () => {
  visible.value = true;
  getQuestionLists();
};

const handleSelection = (selected) => {
  selectedQuestions.value = selected;
};

// 处理分页切换
const handlePageChange = () => {
  if (model.value === 'add') {
    getQuestionLists();
  } else if (model.value === 'edit') {
    getInfo();
  }
};

// 检查项目change事件
const inspectionItemsIdHandleChange = (value) => {
  if (!value) {
    formData.inspectionItems = '';
  } else {
    formData.inspectionItems = projectList.value.find((item) => item.id === value)?.name;
  }
  formData.checkOrgIds = '';
};

// 详情逻辑
const questionDetail = (row) => {
  detailDrawerBankRef.value.open(row);
};

const getQuestionLists = () => {
  wrapLoading(async () => {
    await getQuestionList({ ...queryParams.value, orgIds: orgList.value.map((item) => item.id) || [] }).then((res) => {
      const { rows } = res;
      const formattedRows =
        rows?.map((row) => ({
          ...row,
          isChecked: model.value === 'edit' ? checkedQuestionIds.value.has(row.id) : false,
        })) ?? [];
      questionList.value = formattedRows;
      total.value = res.total;

      nextTick(() => {
        if (multipleTableRef.value) {
          // 清空现有勾选状态（避免分页切换时残留勾选）
          multipleTableRef.value.clearSelection();

          // 只有编辑模式才自动勾选已保存的数据
          if (model.value === 'edit') {
            questionList.value.forEach((row) => {
              if (row.isChecked) {
                multipleTableRef.value.toggleRowSelection(row, true);
              }
            });
          }
        }
      });
    });
  });
};

const handleSelectable = () => {
  return true;
};

const open = async (row, type) => {
  resetForm();
  getTableListFunc();
  model.value = type;
  drawerVisible.value = true;
  if (type === 'edit') {
    currentId.value = row.id;
    getInfo(row);
  } else {
    formRef.value?.resetFields();
  }
};

// 详情接口
const getInfo = (row) => {
  const id = row?.id || currentId.value;
  wrapLoading(async () => {
    const { data } = await infoCheckRecordService({ id, orgIds: orgList.value.map((item) => item.id), ...queryParams.value });
    const reviewIds = data.data.rectificationReviewId || [];
    checkedQuestionIds.value = new Set(reviewIds);
    const { inspectionNotificationVO, rectificationCheckIssuesVoTableDataInfo } = data.data;
    if (rectificationCheckIssuesVoTableDataInfo) {
      const { rows, total } = rectificationCheckIssuesVoTableDataInfo;
      checkQuestionTable.value = rows;
      questionTotal.value = total;
    }
    formData.id = data.data.id;
    formData.inspectionNotificationId = data.data.inspectionNotificationId;
    formData.inspectionParticipants = data.data.inspectionParticipants;
    formData.inspectionContent = data.data.inspectionContent;
    formData.overallEvaluation = data.data.overallEvaluation;
    formData.inspectionRecord = data.data.inspectionRecord;
    formData.checkEndDate = inspectionNotificationVO.checkEndDate;
    formData.checkOrgCodes = inspectionNotificationVO.checkOrgCodes;
    formData.checkDate = [inspectionNotificationVO.checkStartDate, inspectionNotificationVO.checkEndDate];
    // formData.checkStartDate = inspectionNotificationVO.checkStartDate;
    // formData.checkName = inspectionNotificationVO.checkName;
    formData.rectificationReviewId = data.data.rectificationReviewId;
  });
};

const onDataTypeChange = (val) => {
  if (val) {
    queryParams.value.createDate = val[0];
    queryParams.value.endDate = val[1];
  } else {
    delete queryParams.value.createDate;
    delete queryParams.value.endDate;
  }
  getQuestionLists();
};

const handleChange = (val) => {
  if (val) {
    const selectedGroup = notificationList.value.find((item) => item.id === val);
    if (selectedGroup) {
      formData.notificationName = selectedGroup.notificationName;
      // formData.checkStartDate = selectedGroup.checkStartDate;
      // formData.checkEndDate = selectedGroup.checkEndDate;
      formData.checkDate = [selectedGroup.checkStartDate, selectedGroup.checkEndDate];
      formData.checkOrgCodes = selectedGroup.checkOrgCodes;
      // formData.checkName = selectedGroup.checkName;
      formData.inspectionContent = selectedGroup.checkContent;
      const fullNameList = JSON.parse(selectedGroup.inspectorString);
      if (Array.isArray(fullNameList)) {
        const hasFullName = fullNameList.some((item) => 'fullName' in item);
        if (hasFullName) {
          formData.inspectionParticipants = fullNameList.map((item) => `${item.orgCode}: ${item.fullName}`).join(', ');
          formData.inspectionParticipants += !selectedGroup.otherPersonnel ? '' : `, ${selectedGroup.otherPersonnel}`;
        } else {
          formData.inspectionParticipants = '';
          formData.inspectionParticipants += selectedGroup.otherPersonnel;
        }
      }
    } else {
      formData.checkDate = '';
      formData.notificationName = '';
      // formData.checkStartDate = '';
      // formData.checkEndDate = '';
      formData.checkOrgCodes = '';
      // formData.checkName = '';
      formData.inspectionContent = '';
    }
  } else {
    formData.notificationName = '';
    formData.checkStartDate = '';
    formData.checkEndDate = '';
    formData.inspectionNotificationId = '';
    formData.checkOrgCodes = '';
    // formData.checkName = '';
    formData.inspectionContent = '';
    formData.inspectionParticipants = '';
  }
};

const confirmSelect = () => {
  checkQuestionTable.value = selectedQuestions.value;
  visible.value = false;
  formData.rectificationReviewId = selectedQuestions.value.map((item) => item.id);
};

const emits = defineEmits(['saveSuccess']);
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        // 保存 和 保存并继续 都传 SAVE
        const params = { ...formData, orgId: orgId };
        const res = model.value === 'add' ? await addCheckRecordService(params) : await updateCheckRecordService(params);
        if (res.data.code === 200) {
          ElMessage.success('保存成功');
          // 保存 直接关闭抽屉
          drawerVisible.value = false;
          emits('saveSuccess');
        }
      } catch (error) {
        console.log(error, '保存错误');
      } finally {
        loading.value = false;
      }
    }
  });
};

// 获取关联检查名称列表 - 原关联通知名称列表
const getTableListFunc = () => {
  formWrapLoading(async () => {
    checkNoticeQuetyPage({ pageNumber: 1, pageSize: 99999, orgIds: orgList.value.map((item) => item.id) }).then((res) => {
      if (res.data.rows && res.code === 200) {
        const data = res.data.rows;
        // const data = res.data.rows.filter((item) => item.checkStatus === 'COMPLETED');
        notificationList.value = data;
      }
    });
  });
};
const handleClose = () => {
  drawerVisible.value = false;
  resetForm();
};
// 新增：重置表单的方法
const resetForm = () => {
  delete formData.id;
  currentId.value = null;
  Object.assign(formData, {
    inspectionNotificationId: '',
    checkStartDate: '',
    checkEndDate: '',
    notificationName: '',
    rectificationReviewId: [],
    inspectionParticipants: '',
    inspectionContent: '',
    overallEvaluation: '',
    inspectionRecord: '',
    // checkName: '',
    checkOrgCodes: '',
  });
  questionTotal.value = 0;
  checkQuestionTable.value = [];
};
defineExpose({
  open,
});
watch(
  () => formData,
  (newValue) => {
    for (const key in newValue) {
      if (newValue[key] === null || newValue[key] === undefined) {
        formData[key] = '';
      }
    }
  },
  { deep: true, immediate: true }
);
</script>

<style scoped>
.drawer-container {
  padding: 0 200px;
  height: calc(100vh - 120px);
  /* overflow-y: auto; */
}

.form-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  position: relative;
}

.drawer-footer {
  margin-top: 30px;
  text-align: center;
}

.el-form-item {
  margin-bottom: 20px;
}
:deep(.el-upload) {
  width: 100%;
}
</style>
