<script setup>
// 培训考核 - 考核记录弹窗
import { ref, reactive } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { ElMessage } from 'element-plus';
import { getTitleType } from '@/utils/titleTypeShow';
import BasePagination from '@/components/base/BasePagination.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import searchName from '@/components/biz/inputSearch.vue';
import DictTag from '@/components/base/DictTag.vue';
import { download, objectToTagsEnum } from '@/utils/utils';
import QuestionContainer from './questionContainer.vue';
import trainingRecordDetails from './trainingRecordDetails.vue';
import { queryQuestionRecordPage, queryRecordCutList, rewardBlueCoin } from '@/data/onlineLearningApi/trainingAssessment.js';

const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();

// 弹窗显隐
const dialogVisible = ref(false);

// 当前打开的活动/培训行数据
const currentRow = ref({});
const activityName = ref('');

// 搜索参数
const searchParams = reactive({
  likeName: '',
});

const statusOptions = {
  0: { type: 'warning', label: '待发放', class: 'customClass' },
  1: { type: 'success', label: '已发放', class: 'customClass' },
  // FAIL: { type: 'danger', label: '发放失败', class: 'customClass' },
};
const questionContainerRef = ref();
const trainingRecordDetailsRef = ref();

// 分页参数
const paginationParams = reactive({
  pageNumber: 1,
  pageSize: 10,
  orderByColumn: '',
  isAsc: 'DESC',
  orderParams: '',
});

// 列表数据
const recordList = ref([]);
const total = ref(0);

// 选中的数据
const selectedRecords = ref([]);

// 获取考核记录列表
const getRecordList = async () => {
  const trainingId = currentRow.value?.id || '';

  if (!trainingId) {
    recordList.value = [];
    total.value = 0;
    return;
  }

  wrapLoading(async () => {
    try {
      const queryParams = {
        projectId: currentRow.value?.projectId || '',
        orgIds: currentRow.value?.orgIds || [],
        likeName: searchParams.likeName,
        trainingId: trainingId,
        orderParams: paginationParams.orderParams || '',
        pageSize: paginationParams.pageSize,
        pageNumber: paginationParams.pageNumber,
        orderByColumn: paginationParams.orderByColumn,
        isAsc: paginationParams.isAsc,
      };

      const res = await queryQuestionRecordPage(queryParams);
      console.log('res: ', res);

      recordList.value = res?.data?.rows || [];
      total.value = res?.data?.total || 0;
    } catch (error) {
      console.error('获取考核记录失败:', error);
      ElMessage.error('加载数据失败');
    }
  });
};

// 🌟 修改：排序处理逻辑
const handleSortChange = ({ prop, order }) => {
  paginationParams.orderByColumn = '';
  paginationParams.isAsc = '';
  paginationParams.orderParams = '';

  if (!order) {
    paginationParams.pageNumber = 1;
    getRecordList();
    return;
  }

  if (prop === 'blueCoinNum') {
    if (order === 'ascending') {
      paginationParams.orderParams = '1'; // 蓝盾币升序
    } else if (order === 'descending') {
      paginationParams.orderParams = '2'; // 蓝盾币降序
    }
  } else {
    paginationParams.orderByColumn = prop;
    paginationParams.isAsc = order === 'ascending' ? 'asc' : 'desc';
  }

  paginationParams.pageNumber = 1;
  getRecordList();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRecords.value = selection;
};

// 成绩导出
const handleExport = async () => {
  wrapLoading(async () => {
    const ids = selectedRecords.value.map((item) => item.id);
    download('/training/exportRecord', {
      ids,
      trainingId: currentRow.value?.id,
    });
    ElMessage.success('导出成功');
  });
};

// 搜索
const handleSearch = () => {
  paginationParams.pageNumber = 1;
  getRecordList();
};

// 奖励发放
const handleGrantReward = async () => {
  ElMessageBox.confirm('是否确认发放当前考核奖励？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    try {
      wrapLoading(async () => {
        const queryParams = {
          projectId: currentRow.value?.projectId || '',
          orgIds: currentRow.value?.orgIds || [],
          ids: selectedRecords.value.map((item) => item.id),
          trainingId: currentRow.value?.id || '',
        };
        const res = await rewardBlueCoin(queryParams);
        ElMessage.success(res.msg);
        getRecordList();
      });
    } catch (error) {
      console.log('取消发放: ', error);
    }
  });
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
  searchParams.likeName = '';
  paginationParams.pageNumber = 1;
  paginationParams.orderByColumn = '';
  paginationParams.isAsc = '';
  paginationParams.orderParams = '';
  recordList.value = [];
  total.value = 0;
  selectedRecords.value = [];
};

const switchRecords = ref([]);

const handleViewRecord = (id) => {
  recordWrapLoading(async () => {
    await queryRecordCutList({ recordId: id }).then((res) => {
      switchRecords.value = res?.data ?? [];
    });
  });
};

// 打开错题本
const openBook = (row, type) => {
  if (!row) return;
  questionContainerRef.value?.init({
    trainingId: row.trainingId,
    errorFlag: type,
  });
};

const handleDetails = (row) => {
  trainingRecordDetailsRef.value?.open(row, activityName.value);
};

// 暴露给父组件的方法
defineExpose({
  open: (row) => {
    currentRow.value = row || {};
    if (row?.orgIds) {
      currentRow.value.orgIds = Array.isArray(row.orgIds) ? row.orgIds : [row.orgIds];
    } else if (row?.orgId) {
      currentRow.value.orgIds = [row.orgId];
    } else {
      currentRow.value.orgIds = [];
    }

    dialogVisible.value = true;
    activityName.value = row?.name || row?.title || '-';

    getRecordList();
  },
  close: handleClose,
});
</script>

<template>
  <DrawerDialog
    v-model="dialogVisible"
    :size="'90%'"
    style="height: 100%; overflow: hidden"
    destroy-on-close
    :show-close="false"
    :before-close="handleClose">
    <template #header>
      <div class="flex items-center w-full">
        <div class="flex items-center gap-10px cursor-pointer" @click="handleClose">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <span class="text-base color-[#027EFA]">返回</span>
        </div>
        <div style="margin: 0 auto" class="text-xl">{{ activityName }}考核记录</div>
      </div>
    </template>

    <div class="w-full h-full flex flex-col overflow-hidden p-20px">
      <!-- 搜索栏 -->
      <div class="flex justify-between mb-10px">
        <div class="flex">
          <el-button type="primary" plain @click="handleExport" :disabled="loading || recordList?.length <= 0">成绩导出</el-button>
          <el-button type="primary" :disabled="loading || recordList?.length <= 0" @click="handleGrantReward">奖励发放</el-button>
        </div>
        <searchName
          v-model="searchParams.likeName"
          class="rounded-se-xl py-2"
          hintText="姓名"
          style="width: 240px"
          @keyup.enter="handleSearch"
          @search-change="handleSearch"></searchName>
      </div>

      <!-- 数据表格 -->
      <el-table
        v-loading="loading"
        :data="recordList"
        @selection-change="handleSelectionChange"
        style="flex: 1; width: 100%"
        @sort-change="handleSortChange">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="序号" type="index" width="60" align="center" />

        <el-table-column label="项目名称" v-if="getTitleType('projectName')" prop="projectName" align="center" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.projectName ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="标段号" v-if="getTitleType('bidSectionName')" prop="orgCode" align="center" min-width="100" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.orgCode ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="姓名" prop="name" align="center" width="100" show-overflow-tooltip />
        <el-table-column label="答题" prop="solve" align="center" width="80" />

        <el-table-column label="答对" prop="correctNum" align="center" width="80">
          <template #default="{ row }">
            <span class="cursor-pointer text-blue-600" @click="openBook(row, 1)">
              {{ row.correctNum ?? '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="答错" prop="errorNum" align="center" width="80">
          <template #default="{ row }">
            <span class="cursor-pointer text-red-600" @click="openBook(row, 0)">
              {{ row.errorNum ?? '-' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="奖励蓝盾币" prop="blueCoinNum" align="center" width="120" sortable="custom">
          <template #default="{ row }">
            {{ row.blueCoinNum ?? '-' }}
          </template>
        </el-table-column>

        <el-table-column v-if="recordList?.[0]?.blueCoinFlag == 1" label="状态" align="center" width="100" prop="issueFlag">
          <template #default="{ row }">
            <DictTag round :options="objectToTagsEnum(statusOptions)" :value="String(row.issueFlag)" />
            <!-- <DictTag round :options="statusOptions" :value="'2'" /> -->
          </template>
        </el-table-column>

        <el-table-column prop="cutSize" label="切换后台记录" align="center" width="120">
          <template #default="{ row }">
            <el-tooltip placement="left-start" trigger="click" effect="light">
              <template #content>
                <div class="w-300px max-h-250px min-h-150px overflow-y-auto p-10px" v-loading="recordLoading">
                  <el-timeline class="max-w-300px h-full" v-if="switchRecords && switchRecords.length > 0">
                    <el-timeline-item v-for="(record, index) in switchRecords" :key="record.id || index" timestamp-placement="top" :color="'#1890ff'">
                      <span class="text-sm font-medium"> {{ record.createTime }}{{ record.type == '1' ? '切入后台' : '切出后台' }} </span>
                    </el-timeline-item>
                  </el-timeline>

                  <el-empty v-else :image-size="50" description="暂无切换记录" class="w-full h-full py-10px" />
                </div>
              </template>

              <span class="text-[#409EFF] cursor-pointer hover:underline" @click.stop="() => handleViewRecord(row.id)">
                {{ row.cutSize ?? row.switchRecords ?? '0' }}
              </span>
            </el-tooltip>
          </template>
        </el-table-column>

        <el-table-column label="联系方式" prop="phoneNumber" align="center" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.phoneNumber ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="部门/施工队伍" prop="departmentName" align="center" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.departmentName ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="岗位/施工班组" prop="postName" align="center" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.postName ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="90" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="mt-10px">
        <BasePagination
          v-show="total > 0"
          :total="total"
          v-model:page="paginationParams.pageNumber"
          v-model:limit="paginationParams.pageSize"
          @change="getRecordList" />
      </div>
    </div>

    <QuestionContainer ref="questionContainerRef" />
    <trainingRecordDetails ref="trainingRecordDetailsRef" />
  </DrawerDialog>
</template>

<style scoped lang="scss">
.p-20px {
  padding: 20px;
}
.mb-20px {
  margin-bottom: 20px;
}
.mt-10px {
  margin-top: 10px;
}
.flex {
  display: flex;
}
.justify-between {
  justify-content: space-between;
}
.items-center {
  align-items: center;
}
.gap-10px {
  gap: 10px;
}
.cursor-pointer {
  cursor: pointer;
}
.text-blue-600 {
  color: #2563eb;
}
.text-red-600 {
  color: #ef4444;
}
.text-red-500 {
  color: #ef4444;
  font-weight: bold;
}
.text-gray-500 {
  color: #1890ff;
}

:deep(.el-table) {
  --el-table-header-text-color: #333;
  --el-table-row-hover-bg-color: #f5f7fa;
}

:deep(.el-pagination) {
  text-align: right;
  padding: 10px 0;
}

:deep(.search-input) {
  .el-input__wrapper {
    border-radius: 20px !important;
    height: 30px;
  }
}

:deep(.el-timeline-item__tail) {
  color: #1890ff !important;
  border-left: 2px solid !important;
}
</style>
