<script setup>
import { workGetQuestionList } from '@/data/checkQuestion/checkQuestion';
import { onMounted, ref, h } from 'vue';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
const { loading, wrapLoading } = useLoading();
import dayjs from 'dayjs';
import { rectificationTypeEnum } from '@/enums/global';
const spacer = h(ElDivider, { direction: 'vertical' });
import detailDrawerBank from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import rectifiedQuestionAnswer from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/rectifiedQuestionAnswer.vue';
defineProps({
  isAudit: Boolean,
});

// const { mapper } = approvalResultOptions;
const rectifiedQuestionAnswerRef = ref(null);
// 表格数据
const tableData = ref([]);
// 表格多选--选中数据
const detailDrawerBankRef = ref(null);
const totals = ref(0);
const queryInit = { pageNumber: 1, pageSize: 10 };
// 初始化数据---{ 表单、校验规则、查询表单参数 }
const queryParams = ref({ ...queryInit });

// 详情逻辑
const questionDetail = (row) => {
  // const result = handleRectifyReplyOrReview(row);
  // if (result === '整改回复') {
  detailDrawerBankRef.value.open(row);
  // }
};

const rectifiedAnswer = (row) => {
  // 根据状态判断是整改回复还是问题复查
  const isRectifyReply = ['TO_BE_RECTIFIED', 'TIME_EXPIRED', 'THE_REVIEW_HAS_NOT_BEEN_PASSED'].includes(row?.problemStatus);

  if (isRectifyReply) {
    // 整改回复
    rectifiedQuestionAnswerRef.value.open(row, 'ISSUES_TO_BE_RECTIFIED');
  } else {
    // 问题复查
    rectifiedQuestionAnswerRef.value.open(row, 'ISSUES_PENDING_REVIEW');
  }
};

const handleRectifyReplyOrReview = (item) => {
  if (['TO_BE_RECTIFIED', 'TIME_EXPIRED', 'THE_REVIEW_HAS_NOT_BEEN_PASSED'].includes(item?.problemStatus)) {
    return '整改回复';
  } else {
    return '问题复查';
  }
};

const getIsButtonClickable = (item) => {
  const result = handleRectifyReplyOrReview(item);
  return result !== '问题复查' || item.review;
};

const getList = () => {
  wrapLoading(async () => {
    const { rows, total } = await workGetQuestionList({ ...queryParams.value });
    tableData.value = rows;
    totals.value = total;
  });
};

onMounted(() => {
  getList();
});
</script>
<template>
  <div v-loading="loading" class="h-full w-full flex flex-col px-10px py-20px overflow-hidden">
    <template v-if="tableData.length > 0">
      <el-scrollbar>
        <div class="audit_list">
          <ul class="audit_list_ul">
            <li v-for="item in tableData" :key="item.id" class="auditItem">
              <div class="w-full flex justify-start items-center">
                <div class="audit_content">
                  <el-form :inline="true" style="width: 90%">
                    <el-row :gutter="10" class="audit_content_grid">
                      <el-col :span="8">
                        <el-form-item label="检查日期：">
                          <div class="text">{{ item.inspectionDate || '-' }}</div>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label="检查人：">
                          <div class="text max-w-200px">{{ item?.inspectorsName || '-' }}</div>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label="是否属于隐患:">
                          <div class="text">{{ item.hiddenDangerIssue === '1' ? '是' : '否' }}</div>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label="整改类型：">
                          <div class="text">{{ rectificationTypeEnum[item.rectificationType] || '-' }}</div>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label="整改截止日期：">
                          <div class="text">{{ dayjs(item.deadlineRectification).format('YYYY-MM-DD') }}</div>
                        </el-form-item>
                      </el-col>
                      <el-col :span="8">
                        <el-form-item label="状态：">
                          <span class="type"> {{ '待整改' }}</span>
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </el-form>
                  <div>
                    <el-space :spacer="spacer">
                      <el-button link type="primary" :disabled="!getIsButtonClickable(item)" @click="rectifiedAnswer(item)">
                        {{ handleRectifyReplyOrReview(item) }}
                      </el-button>
                      <el-button link type="primary" @click="questionDetail(item)">详情 </el-button>
                    </el-space>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </el-scrollbar>

      <!-- <el-pagination
        v-show="totals > 0"
        class="pt-6 flex justify-end"
        v-model:current-page="queryParams.pageNumber"
        layout="total, prev, pager, next"
        :total="totals"
        @size-change="getList"
        @current-change="getList">
      </el-pagination> -->
      <BasePagination
        class="pt-6 flex justify-end"
        v-model:page="queryParams.pageNumber"
        v-model:limit="queryParams.pageSize"
        :total="totals"
        @change="getList" />
      <!-- 整改回复 -->
      <rectifiedQuestionAnswer ref="rectifiedQuestionAnswerRef" @save-success="getList" :customModule="'RECTIFIEDQUESTION'"></rectifiedQuestionAnswer>
      <detailDrawerBank ref="detailDrawerBankRef" :customModule="'RECTIFIEDQUESTION'"></detailDrawerBank>
      <!-- 问题复查 -->
    </template>
    <el-empty class="flex-1" v-else />
  </div>
</template>
<style scoped lang="scss">
.audit_list {
  padding: 0 0 5px;
  flex: 1;
  // overflow-y: auto;
  height: 100%;

  .audit_list_ul {
    display: flex;
    flex-direction: column;
    gap: 16px; // 调整列表项间距
  }

  .auditItem {
    width: 100%;
    background-color: #f7f7f7;
    border-radius: 8px;
    box-sizing: border-box;
    // overflow: hidden;
    display: flex;
    flex-direction: column;

    .auditCheckbox {
      // padding: 0 12px 0 8px;
      display: flex;
      align-items: center;
    }

    .audit_content {
      flex: 1;
      display: flex;
      flex-wrap: nowrap;
      padding: 15px 20px;
      align-items: center;
    }
  }
}
:deep(.audit_content) {
  .el-form-item {
    margin-bottom: 0;
  }
}

.text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 20px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
}
:deep(.el-form-item__label) {
  color: #000;
}
:deep(.btn) {
  color: rgb(61, 129, 229);
  margin-left: 0;
  border-top: none;
  font-size: 12px;
}
.type {
  color: #ff8726;
}
</style>
