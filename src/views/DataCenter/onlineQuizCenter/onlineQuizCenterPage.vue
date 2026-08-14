<template>
  <div class="body">
    <div class="box">
      <!-- 个人信息 -->
      <div class="people_info overflow-hidden">
        <div class="w-full h-full pb-10px overflow-hidden flex flex-col">
          <div class="relative w-full rankTabs">
            <el-tabs v-model="rankActiveName" @tab-change="handleChangeRank">
              <el-tab-pane label="答题量排名" name="solve" />
              <el-tab-pane label="正确率排名" name="accuracy" />
            </el-tabs>
            <img :src="rankExportUrl" @click="handleRankExport" class="cursor-pointer w-18px h-18px absolute right-10px top-6px z-10" alt="导出" />
          </div>
          <ul class="flex-1 overflow-y-auto overflow-x-hidden">
            <li
              v-for="(item, index) in rankingList"
              :key="index"
              class="flex defaultRankItem py-5px pl-10px pr-10px rounded-8px"
              :class="rankClassNmaeMap[String(item?.sort) || '4']">
              <div class="rank">{{ item?.sort || index + 1 }}</div>
              <div class="name">{{ item?.userName }}</div>
              <div class="value">
                <div class="accuracy">{{ item?.solve }}</div>
                <div class="proportion">{{ `${item?.accuracy}%` }}</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <!-- 答题记录列表 -->
      <div style="flex: 1; height: 100%; overflow-x: auto">
        <div style="width: 100%; display: flex; flex-direction: column; height: 100%">
          <el-card shadow="hover" style="flex: 1" :body-class="'table_body'">
            <SearchForm
              ref="SearchFormRef"
              :formConfig="filterConfig"
              placeholder="项目名称/姓名"
              @valueChange="(val) => (exportParams = val)"
              @search="handleSearch">
              <template #buttonGroup>
                <div class="header_button">
                  <el-button type="primary" @click="handleExport" plain>导出</el-button>
                </div>
              </template>
            </SearchForm>
            <el-table v-loading="loading" :data="fileList" style="flex: 1">
              <el-table-column label="序号" width="50" align="center" type="index" />
              <el-table-column label="项目名称" align="center" prop="projectName" width="200">
                <template #default="scope">
                  {{ scope.row.projectName || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="标段号" align="center" prop="orgCode" width="200">
                <template #default="scope">
                  {{ scope.row.orgCode || '-' }}
                </template>
              </el-table-column>
              <el-table-column label="姓名" align="center" prop="createBy.name" />
              <el-table-column label="答题类型" align="center" prop="practiceType">
                <template #default="{ row }">
                  {{ ANSWER_TYPE[String(row.practiceType || '')] }}
                </template>
              </el-table-column>
              <el-table-column label="题数" width="80" align="center" prop="questionNum" />
              <el-table-column label="总分" width="80" align="center" prop="sorce" />
              <el-table-column label="得分" width="80" align="center" prop="result" />
              <el-table-column label="答题用时" width="120" align="center" prop="duration">
                <template #default="{ row }">
                  {{ row?.practiceType === 'QUICK' || Number.isNaN(row?.duration) ? '-' : formatSecondsWithJS(Number(row?.duration)) }}

                  <!-- {{ Number.isNaN(row?.duration) ? '-' : formatSecondsWithJS(Number(row?.duration)) }} -->
                </template>
              </el-table-column>
              <el-table-column
                label="答题时间"
                align="center"
                prop="createTime"
                width="140"
                :formatter="(_row, _col, val) => dayjs(val).format('YYYY-MM-DD HH:mm')" />
              <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
                <template #default="scope">
                  <el-button link type="primary" @click="detailsPopUpBox(scope.row)">{{ BUTTON_TYPE['DETAIL'] }} </el-button>
                  <el-button :disabled="false" link type="danger" @click="handleDelete(scope.row)">{{ BUTTON_TYPE['DEL'] }} </el-button>
                </template>
              </el-table-column>
            </el-table>
            <BasePagination
              v-show="total > 0"
              :total="total"
              v-model:page="paginationParams.pageNumber"
              :page-sizes="[10, 20, 30, 50]"
              v-model:limit="paginationParams.pageSize"
              @change="() => getList()"
              style="margin-top: 20px" />
          </el-card>
        </div>
      </div>
      <SmallTestDrawer ref="SmallTestRef" @init="() => getList()" />
    </div>
  </div>
</template>
<script setup>
// -------------------------------------------------------------------- 个人信息交互逻辑 -----------------------------------------------------------------------
import { queryAnswerDel, queryQuestionRanking, queryQuestionPracticeList } from '@/data/onlineLearningApi/onlineQuizApi';
import { ANSWER_TYPE, BUTTON_TYPE } from './index.config';
// import type { rankingAnswerQuantityItem, RankingList, queryTextListParams } from '@/data/onlineLearningApi/eventManagementType';
import rankExportUrl from '@/assets/svg/rankExport.svg?url';
import { orderBy } from 'lodash';
import SmallTestDrawer from './SmallTestDrawer.vue';
import { querySelectionList } from '@/data/IdentityInterface';
import { getProjectList } from '@/data/project';
import { download, formatSecondsWithJS, objectToEnum } from '@/utils/utils';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import { onMounted, reactive, ref, computed } from 'vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
// 答题量排名列表
const rankingList = ref([]);
// 答题信息
const questionsDetail = ref({});
// 答题排名方式
const rankActiveName = ref('solve');

const rankClassNmaeMap = {
  1: 'firstRankItem',
  2: 'secondRankItem',
  3: 'thirdRankItem',
  4: '',
};

// 切换排名方式
const handleChangeRank = (name) => {
  const list = [...rankingList.value];
  const oldList = list;
  rankingList.value = orderBySetSort(oldList, String(name));
};

// 导出排名
const handleRankExport = () => {
  if (rankActiveName.value === 'solve') {
    download('/system/soPractice/answerQuantityExport', {}, `答题量排名.xlsx`);
  } else if (rankActiveName.value === 'accuracy') {
    download('/system/soPractice/accuracyRankingExport', {}, `正确率排名.xlsx`);
  }
};
const filterConfig = reactive([
  {
    label: '项目名称',
    key: 'projectIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: true, filterable: true, collapseTags: true, collapseTagsTooltip: true },
    options: computed(() => projectOpts.value),
    events: {
      change: (v) => {
        getSectionOpts(v);
      },
    },
  },
  { label: '标段名称', key: 'orgId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => sectionOpts.value) },
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '答题类型', key: 'practiceType', type: 'select', options: objectToEnum(ANSWER_TYPE) },
  {
    label: '答题时间',
    key: 'createTime',
    type: 'date',
    props: { startPlaceholder: '开始时间', type: 'daterange', endPlaceholder: '结束时间', valueFormat: 'YYYY-MM-DD' },
  },
]);
const SearchFormRef = ref(null);
const projectOpts = ref([]);
function getProjectOpts() {
  getProjectList({}).then((res) => {
    projectOpts.value = (res.data || []).map((i) => {
      return { label: i.name, value: i.id };
    });
  });
}
//项目选择更新
const sectionOpts = ref([]);
function getSectionOpts(value) {
  SearchFormRef.value?.updateFormByKeys('orgId', null);
  if (!value || value.length === 0) {
    sectionOpts.value = [];
  } else {
    const pId = Array.isArray(value) ? value.join(',') : value;
    querySelectionList({ projectId: pId }).then((res) => {
      sectionOpts.value = (res || []).map((i) => {
        return { label: i.code, value: i.id };
      });
    });
  }
}
// -------------------------------------------------------------------- 表格页面逻辑 -----------------------------------------------------------------------
const ids = ref([]);
const multiple = ref(true);

const selectedData = ref([]);
const loading = ref(false);
const exportParams = ref({});

const fileList = ref([]);
const total = ref(0);
const SmallTestRef = ref();

const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchParams = ref({});
function handleSearch(val) {
  const params = { ...val };
  if (params.createTime && params.createTime.length === 2) {
    params.answerStartTime = params.createTime[0];
    params.answerEndTime = params.createTime[1];
    delete params.createTime;
  } else {
    params.answerStartTime = undefined;
    params.answerEndTime = undefined;
  }
  searchParams.value = params;
  if (!val?.projectIds || val?.projectIds.length === 0) {
    sectionOpts.value = [];
    // searchFom.value.postId = null
    SearchFormRef.value?.updateFormByKeys('orgId', null);
  }
  getList();
}
// 查询答题量排名列表
const getList = async () => {
  loading.value = true;
  const res = await queryQuestionPracticeList({ ...paginationParams.value, ...searchParams.value, isSys: '1' });
  fileList.value = res.rows || [];
  total.value = res.total;
  ids.value = [];
  selectedData.value = [];
  multiple.value = true;
  loading.value = false;
};

/** 新增按钮操作 */
const handleExport = () => {
  const params = { ...exportParams.value };
  if (params.createTime && params.createTime.length === 2) {
    params.answerStartTime = params.createTime[0];
    params.answerEndTime = params.createTime[1];
    delete params.createTime;
  } else {
    params.answerStartTime = undefined;
    params.answerEndTime = undefined;
  }
  download('/system/soPractice/export', params, `答题记录.xlsx`);
};

/** 详情按钮操作 */

const detailsPopUpBox = async (row) => {
  SmallTestRef.value?.open({ ...(row || {}), id: row?.id });
};

/** 删除按钮操作 */
const handleDelete = async (row) => {
  ElMessageBox.confirm('是否确认删除该答题记录?', { type: 'warning' })
    .then(async () => {
      const id = row?.practiceType === 'QUICK' ? row?.groupId : row?.id;
      await queryAnswerDel(id).then(async () => {
        ElMessage.success('删除成功');
        await getList();
      });
    })
    .finally(() => (loading.value = false));
};
const orderBySetSort = (data, sortBy) => {
  // 排序
  const sortedData = orderBy(data, [sortBy, 'latestCreateTime'], ['desc', 'asc']);
  let sortValue = 0;

  return sortedData.map((item, index) => {
    // 如果当前元素与前一个元素的排序依据相同 则使用相同的 sort 值
    if (index > 0 && item[sortBy] === sortedData[index - 1][sortBy]) {
      return { ...item, sort: sortValue };
    }
    // 否则 更新 sort 值
    sortValue++;
    return { ...item, sort: sortValue };
  });
};
onMounted(async () => {
  getList();
  getProjectOpts();
  const res = await queryQuestionRanking(null);
  const result = res?.data || res;
  if (Array.isArray(result)) {
    const oneselfData = result.find((item) => item.isOneself);
    if (oneselfData) {
      questionsDetail.value = {
        quantityAnswers: oneselfData.solve,
        accuracy: oneselfData.accuracy,
        errorRate: oneselfData.errorRate,
      };
    }
    rankingList.value = orderBySetSort(result, rankActiveName.value);
  }
});
</script>

<style lang="scss" scoped>
@use './styles/index.scss';

/* 确保 el-table 的容器能够滚动 */
.el-table {
  flex: 1;
}

/* 使分页组件紧贴底部 */
.pagination {
  margin-top: auto;
}

.rankTabs :deep(.el-tabs__nav-wrap)::after {
  display: none;
}

:deep(.rankTabs) {
  .el-tabs__nav-wrap {
    display: flex;
    .el-tabs__item {
      display: flex;
      justify-content: space-around;
      padding: 5px 0;
      border-radius: 5px;
      height: auto;
      margin: 0 5px;
      font-size: 14px;
    }
  }
}

.defaultRankItem {
  height: auto !important;
  background: linear-gradient(to bottom, #fdfdfd, #fff);
  border-bottom: none !important;

  .rank {
    background-color: transparent !important;
    box-shadow: none !important;
    color: #333;
  }

  .value {
    gap: 15px !important;

    .accuracy {
      width: auto !important;
      min-width: 45px;
      text-align: right;
    }

    .proportion {
      width: auto !important;
      min-width: 55px;
      text-align: right;
    }
  }
}

.firstRankItem {
  background: linear-gradient(to bottom, #fcf1d8, #fff) !important;
  .rank {
    color: #f5be41 !important;
  }
}
.secondRankItem {
  background: linear-gradient(to bottom, #e9e9e9, #fff) !important;
  .rank {
    color: #8a8a8a !important;
  }
}
.thirdRankItem {
  background: linear-gradient(to bottom, #fcf1ec, #fff) !important;
  .rank {
    color: #97623b !important;
  }
}
</style>
