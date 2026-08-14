<template>
  <div class="body">
    <div class="box" v-loading="loading">
      <!-- 个人信息 -->
      <div class="people_info rounded-tr-none rounded-br-none overflow-hidden h-full flex flex-col">
        <div class="user_info">
          <el-avatar :src="defile(userAccount?.avatar ?? '') || defaultAvatarUrl" class="user-avatar" />
          <div>{{ questionsDetail?.userName || '' }}</div>
        </div>
        <div class="test_statistics">
          <div>{{ `答题量：${questionsDetail?.quantityAnswers || 0}` }}</div>
          <div class="right">{{ `正确率：${isNaN(Number(questionsDetail?.accuracy)) ? 0 : Number(questionsDetail?.accuracy).toFixed(2)}%` }}</div>
          <div>{{ `错题率：${isNaN(Number(questionsDetail?.errorRate)) ? 0 : Number(questionsDetail?.errorRate).toFixed(2)}%` }}</div>
        </div>
        <div class="action">
          <div class="action_button flex items-center" @click="handleMyActivities">
            <span>{{ '竞赛｜考核｜活动' }} </span>
            <span class="notice mt-2px">{{ questionsDetail?.activityNumber ?? 0 }}</span>
          </div>
          <div class="action_button position-relative" @mouseenter="() => (showPractice = true)" @mouseleave="() => (showPractice = false)">
            <span>{{ '考试练习' }} </span>
            <div
              v-show="showPractice"
              class="w-full h-50px z-1 shadow opacity-95 bg-[#fff] position-absolute top-50px rounded-5px flex items-center justify-around">
              <span class="text-[#000]" @click="() => handleFastBrushing()">{{ '快速刷题' }} </span>
              <span class="text-[#000]" @click="() => handlePractice('SPECIAL')">{{ '专项练习' }} </span>
              <span class="text-[#000]" @click="() => handlePractice('FREE')">{{ '模拟考试' }} </span>
            </div>
          </div>

          <div class="action_button" @click="() => handleViewWrongQuestion()">
            <span>
              错题本(<span class="text-[red]">{{ questionsDetail?.errorsNumber ?? 0 }}</span
              >)
            </span>
          </div>
        </div>
        <div class="flex-1 pb-10px overflow-y-hidden overflow-x-auto flex-col rankTabs position-relative">
          <div class="relative w-full">
            <el-tabs v-model="rankActiveName" @tab-change="handleChangeRank">
              <el-tab-pane label="答题量排名" name="solve" />
              <el-tab-pane label="正确率排名" name="accuracy" />
            </el-tabs>
            <img :src="rankExportUrl" @click="handleRankExport" class="cursor-pointer w-18px h-18px absolute right-10px top-6px z-10" alt="导出" />
          </div>
          <ul v-loading="rankLoading" class="flex-1 overflow-auto w-full h-full">
            <template v-for="(item, index) in rankingList" :key="index">
              <li class="flex defaultRankItem py-5px pl-10px pr-20px rounded-8px" :class="rankClassNmaeMap[String(item?.sort) || '4']">
                <div class="rank">{{ item?.sort }}</div>
                <div class="name truncate flex-1">
                  <el-tooltip :content="item?.userName" :placement="'left-start'">
                    {{ sliceName(item) }}
                  </el-tooltip>
                </div>
                <div class="value pr-10px">
                  <div class="accuracy">{{ item?.solve ?? '0' }}</div>
                  <div class="proportion">{{ `${item?.accuracy ?? '0'}%` }}</div>
                </div>
              </li>
            </template>
          </ul>
        </div>
      </div>
      <!-- 答题记录列表 -->
      <div class="online-quiz-record-card h-full overflow-hidden flex flex-col py-10px bg-[#fff] px-20px pos-relative">
        <div class="online-quiz-tabs-row">
          <el-tabs v-if="showTabs" v-model="queryParams.queryType" @tab-change="tabChange" class="customTabs">
            <el-tab-pane v-for="item in getTabOptions" :key="item.value" :label="item.label" :name="String(item.value)" />
          </el-tabs>
        </div>
        <!-- <div
          v-if="
            userIdentity?.type &&
            ['INDUSTRY_SUPERVISION', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(String(userIdentity?.type)) &&
            userIdentity?.id
          ">
          <div class="pos-absolute left-20px top-20px h-full font-600 text-[15px] pointer-events-none">练习记录</div>
          <el-tabs v-model="queryParams.queryType" @tab-change="tabChange" class="customTabs">
            <el-tab-pane
              v-for="item in String(userIdentity?.type) === 'INDUSTRY_SUPERVISION' ? SEARCH_CHECKED_JG_OPTS : SEARCH_CHECKED_OPTS"
              :key="item.value"
              :label="item.label"
              :name="String(item.value)" />
          </el-tabs>
        </div> -->
        <SearchForm
          title="练习记录"
          use-latest-style
          :formConfig="filterConfig"
          placeholder="名称/姓名"
          @reset="() => ((queryParams.pageNumber = 1), (queryParams.pageSize = queryParams.pageSize))"
          @search="getList">
          <template #buttonGroup>
            <div>
              <el-button type="primary" @click="() => handleExport()" plain>台账导出</el-button>
            </div>
          </template>
        </SearchForm>
        <el-table
          v-if="tableConfigReady"
          class="no-border-table"
          border
          v-loading="tableLoading"
          :data="fileList"
          :default-sort="{ prop: 'createTime', order: 'descending' }"
          @sort-change="handleSortChange"
          @header-dragend="handleHeaderDragend">
          <el-table-column label="序号" width="50" align="left" type="index" :resizable="false" />
          <!-- 行业监管、项目监管、企业监管、匠道在线学习监管项目列表需要显示"项目名称"字段 -->
          <el-table-column
            label="项目名称"
            align="left"
            prop="projectName"
            :width="colWidths.projectName"
            min-width="200"
            v-if="
              (supervisionTypes.includes(userIdentity?.type || '') && String(queryParams?.queryType) === '4') ||
              (userIdentity?.type === 'ADMIN' && String(queryParams?.queryType) === '3')
            ">
            <template #default="scope">
              {{ scope.row.projectName || '-' }}
            </template>
          </el-table-column>
          <!-- 仅本人、当前标段 不显示标段号 -->
          <el-table-column
            label="标段号"
            align="left"
            prop="orgCode"
            :width="colWidths.orgCode"
            min-width="200"
            v-if="
              !['0', '1'].includes(String(queryParams.queryType) || '') && (String(queryParams.queryType) !== '3' || userIdentity?.type === 'ADMIN')
            ">
            <template #default="scope">
              {{ scope.row.orgCode || '-' }}
            </template>
          </el-table-column>
          <!-- 仅本人 不显示姓名 -->
          <el-table-column
            label="姓名"
            align="left"
            prop="createBy.name"
            :width="colWidths['createBy.name']"
            min-width="100"
            show-overflow-tooltip
            v-if="!['0'].includes(String(queryParams.queryType) || '')" />
          <!-- 仅本人 显示单位名称 -->
          <el-table-column
            label="单位名称"
            align="left"
            prop="orgName"
            :width="colWidths.orgName"
            min-width="200"
            show-overflow-tooltip
            v-if="['0'].includes(String(queryParams.queryType) || '')">
            <template #default="scope">
              {{ scope.row.orgName || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="类型" align="left" prop="practiceType" :width="colWidths.practiceType" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ ANSWER_TYPE[String(row.practiceType || '')] }}
            </template>
          </el-table-column>
          <!-- <el-table-column label="总题数" width="80" align="center" prop="questionNum" /> -->
          <el-table-column label="总分" :width="colWidths.sorce" min-width="80" align="left" prop="sorce" />
          <el-table-column label="得分" align="left" prop="result" :width="colWidths.result" min-width="100" show-overflow-tooltip />
          <el-table-column label="答题耗时" min-width="100" :width="colWidths.duration" show-overflow-tooltip align="left" prop="duration" sortable>
            <template #default="{ row }">
              {{ row?.practiceType === 'QUICK' || Number.isNaN(row?.duration) ? '-' : formatSecondsWithJS(Number(row?.duration)) }}
            </template>
          </el-table-column>
          <el-table-column
            label="创建时间"
            align="left"
            prop="createTime"
            :width="colWidths.createTime"
            sortable
            min-width="150"
            show-overflow-tooltip>
            <template #default="{ row }">
              {{ dayjs(row.createTime).format('YYYY-MM-DD HH:mm:ss') || '' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
            <template #default="scope">
              <!-- <el-button link type="primary" @click="handleAnswer(scope.row)">
                {{ BUTTON_TYPE['ANSWER_AGAIN'] }}
              </el-button> -->
              <el-button link type="primary" @click="detailsPopUpBox(scope.row)">{{ BUTTON_TYPE['DETAIL'] }} </el-button>

              <el-button
                :disabled="
                  !(userIdentity?.type === 'ADMIN' || userIdentity?.id === scope.row.identityId || ['0'].includes(String(queryParams.queryType)))
                "
                link
                type="danger"
                @click="handleDelete(scope.row)"
                >{{ BUTTON_TYPE['DEL'] }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <BasePagination
          v-show="total > 0"
          :total="total"
          v-model:page="queryParams.pageNumber"
          :page-sizes="defaultPageSizes"
          v-model:limit="queryParams.pageSize"
          @change="() => getList()"
          style="margin-top: 20px" />
      </div>
      <MyActivities ref="MyActivitiesRef" />
      <PracticeDialog ref="PracticeDialogRef" />
      <WrongQuestionBook ref="WrongQuestionBookRef" />
      <SmallTestDrawer ref="SmallTestRef" @init="init" />
      <FastBrushingQuestions ref="FastBrushingRef" @init="init" />
    </div>
  </div>
</template>
<script setup lang="ts">
// -------------------------------------------------------------------- 个人信息交互逻辑 -----------------------------------------------------------------------
import { queryAnswerDel, queryQuestionRanking, queryQuestionPracticeList } from '@/data/onlineLearningApi/onlineQuizApi';
import defaultAvatarUrl from '@/assets/images/icon_people.png?url';
import rankExportUrl from '@/assets/svg/rankExport.svg?url';
import MyActivities from './components/MyActivities.vue';
import PracticeDialog from './components/PracticeDialog.vue';
import WrongQuestionBook from './components/WrongQuestionBook.vue';
import type { rankingAnswerQuantityItem, RankingList, queryTextListParams } from '@/data/onlineLearningApi/eventManagementType';
import SmallTestDrawer from './components/SmallTestDrawer.vue';
import FastBrushingQuestions from './components/FastBrushingQuestions.vue';

const supervisionTypes = ['INDUSTRY_SUPERVISION', 'PROJECT_SUPERVISION', 'ENTERPRISE_SUPERVISION'];

const CURRENT_SECTION_VALUE = '1';

// 我的活动dialog实例
const MyActivitiesRef = ref<InstanceType<typeof MyActivities> | null>(null);
// 练习dialog实例
const PracticeDialogRef = ref();
// 快速刷题drawer实例
const FastBrushingRef = ref<InstanceType<typeof FastBrushingQuestions> | null>(null);
// 错题本实例
const WrongQuestionBookRef = ref();
// 答题排名方式
const rankActiveName = ref('solve');
// 练习类型
const PracticeType = ref('');
// 答题量排名列表
const rankingList = ref<Array<rankingAnswerQuantityItem>>([]);
// 答题信息
const questionsDetail = ref<RankingList>({});
// 开始练习hover弹出层
const showPractice = ref<boolean>(false);
// 错题本查看
const handleViewWrongQuestion = () => {
  if (WrongQuestionBookRef.value) {
    WrongQuestionBookRef.value?.init();
  }
};

const sliceName = (item: rankingAnswerQuantityItem) => {
  // 去除原本可能的 圆括号
  let name = item?.userName?.replace(/[（(].*?[）)]/g, '').trim();
  // tab 为当前项目时 拼接标段号
  if (['2'].includes(String(queryParams.value?.queryType))) {
    name = `${name}`;
    // name = `${name}${item?.orgCode ? `（${item?.orgCode}）` : ''}`;
  }
  return name;
};

// 快速刷题
// const formatAccuracy = (accuracy?: string | number) => {
//   const value = Number(accuracy);
//   return Number.isNaN(value) ? '0.00' : value.toFixed(2);
// };

const handleFastBrushing = () => {
  FastBrushingRef.value?.open();
};

// 模拟考试/专项考试 原-自由/专项练习
const handlePractice = async (type: string) => {
  PracticeType.value = type;
  if (PracticeDialogRef.value) {
    PracticeDialogRef.value.init(type);
  }
};

const rankClassNmaeMap: { [key: string]: string } = {
  '1': 'firstRankItem',
  '2': 'secondRankItem',
  '3': 'thirdRankItem',
  '4': '',
};
// 排序 并 设置名次
const orderBySetSort = (data: Array<rankingAnswerQuantityItem>, sortBy: string) => {
  // 排序
  const sortedData = orderBy(data, [sortBy, 'latestCreateTime'], ['desc', 'asc']);
  let sortValue = 0;

  return sortedData.map((item, index) => {
    // 如果当前元素与前一个元素的排序依据相同 则使用相同的 sort 值
    if (index > 0 && item[sortBy as keyof rankingAnswerQuantityItem] === sortedData[index - 1][sortBy as keyof rankingAnswerQuantityItem]) {
      return { ...item, sort: sortValue };
    }
    // 否则 更新 sort 值
    sortValue++;
    return { ...item, sort: sortValue };
  });
};
// 切换排名方式
// const getRankingSourceList = (detail: RankingList) => {
//   if (String(queryParams.value?.queryType) === '0') {
//     return [
//       {
//         name: detail?.userName || userIdentity.value?.name || '',
//         answerQuantity: detail?.quantityAnswers || '0',
//         accuracy: detail?.accuracy || 0,
//         avatar: detail?.avatar,
//       },
//     ];
//   }

//   return detail?.rankingAnswerQuantity || [];
// };

const handleChangeRank = (name: TabPaneName) => {
  const list = [...rankingList.value];
  const oldList = list;
  rankingList.value = orderBySetSort(oldList, String(name));
};
// -------------------------------------------------------------------- 表格页面逻辑 -----------------------------------------------------------------------
import { ANSWER_TYPE, BUTTON_TYPE, SEARCH_CHECKED_OPTS, SEARCH_CHECKED_JG_OPTS } from './index.config';
import { download, formatSecondsWithJS, objectToEnum } from '@/utils/utils';
import useOnlineQuizStore from '@/store/onlineQuiz';

import { dayjs, ElMessage, ElMessageBox, type TabPaneName } from 'element-plus';
import type { AnswerRecord } from '@/data/onlineLearningApi/eventManagementApi';
import { defile } from '@/utils/jsencrypt';
import { onMounted, reactive, ref, computed } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
import { orderBy } from 'lodash';
import BasePagination from '@/components/base/BasePagination.vue';
import { defaultPageSizes } from '@/constants/app';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

const { loading: tableLoading, wrapLoading: tableWrapLoading } = useLoading();
const { loading, wrapLoading } = useLoading();
const { loading: rankLoading, wrapLoading: rankWrapLoading } = useLoading();
const { userIdentity, userAccount } = storeToRefs(useUserStore());
const TABLE_CONFIG_CODE = 'ONLINE_QUIZ_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
type TableColumnWidths = Record<string, string | number>;
const colWidths = computed<TableColumnWidths>(() => {
  const allTableColWidths = tableColStore.allTableColWidths as Record<string, TableColumnWidths>;
  return allTableColWidths[TABLE_CONFIG_CODE] || {};
});
const handleHeaderDragend = (newWidth: number, _oldWidth: number, column: { columnKey?: string; property?: string }) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const OnlineQuizStore = useOnlineQuizStore();
const { updateDrawerOpen, updateParams, updateActionType, updateTitle } = OnlineQuizStore;
const ids = ref<Array<string | number>>([]);
const multiple = ref(true);
const selectedData = ref<AnswerRecord[]>([]);
const fileList = ref<Array<AnswerRecord[]>>([]);
const total = ref(0);

const sortRules = ref<SortRules>({ sortName: 'create_time', direction: 'desc' });
const queryParams = ref<queryTextListParams>({
  pageNumber: 1,
  pageSize: 10,
  queryType: '0',
});
// 列表排序事件
function handleSortChange(data: { prop: string; order: string }) {
  const { prop, order } = data;
  if (prop && order) {
    const pattern = order.replace(/ending$/, '');
    sortRules.value = { sortName: prop == 'createTime' ? 'create_time' : prop, direction: pattern ?? '' };
  } else {
    sortRules.value = {};
  }
  // console.log('handleSortChange sortRules ===>', sortRules.value);
  getList();
}

const filterConfig: Array<SearchFormConfig> = reactive([
  { label: '答题类型', key: 'practiceType', type: 'select', options: objectToEnum(ANSWER_TYPE) },
  // { label: '答题类型', key: 'practiceType', type: 'select', options: objectToEnum(ANSWER_TYPE) },
]);
// 查询答题量排名列表
const getList = (val?: object) => {
  tableWrapLoading(async () => {
    const res = await queryQuestionPracticeList({ ...queryParams.value, ...sortRules.value, ...val });
    fileList.value = res.rows || [];
    total.value = res.total;
    ids.value = [];
    selectedData.value = [];
    multiple.value = true;
  });
};

const getTabOptions = computed(() => {
  const userType = userIdentity.value?.type || '';

  // 匠道：只显示 仅本人、本单位
  if (userType === 'ADMIN') {
    return [
      { label: '本单位', value: '3' },
      { label: '仅本人', value: '0' },
    ];
  }

  // 监管身份：显示监管配置
  if (supervisionTypes.includes(userType)) {
    return SEARCH_CHECKED_JG_OPTS;
  }

  // 其他身份：默认配置
  return SEARCH_CHECKED_OPTS;
});

// 行业专家不显示 tabs
const showTabs = computed(() => {
  const userType = userIdentity.value?.type || '';
  return userType !== 'INDUSTRY_EXPERT';
});

const tabChange = () => {
  wrapLoading(async () => {
    getList();
    queryInitInfo();
  });
};

const init = async () => {
  await Promise.all([queryInitInfo(), getList()]);
};

/** 新增按钮操作 */
const handleExport = () => {
  download('/system/soPractice/export', { ...queryParams.value }, `答题记录.xlsx`);
};

/** 排名导出按钮操作 */
const handleRankExport = () => {
  if (rankActiveName.value === 'solve') {
    download('/system/soPractice/answerQuantityExport', { queryType: String(queryParams.value?.queryType) }, `答题量排名.xlsx`);
  } else if (rankActiveName.value === 'accuracy') {
    download('/system/soPractice/accuracyRankingExport', { queryType: String(queryParams.value?.queryType) }, `正确率排名.xlsx`);
  }
};

/** 再此答题按钮操作 */
// const handleAnswer = async (row?: AnswerRecord) => {
//   updateActionType('answer');
//   updateParams({ id: String(row?.id) });
//   updateDrawerOpen(true);
//   updateTitle('在线答题');
// };

/** 详情按钮操作 */
const detailsPopUpBox = async (row?: AnswerRecord) => {
  updateActionType('detail');
  updateParams({ ...(row || {}), id: String(row?.id) });
  updateTitle('详情');
  updateDrawerOpen(true);
};

/** 删除按钮操作 */
const handleDelete = async (row?: AnswerRecord) => {
  ElMessageBox.confirm('是否确认删除该答题记录?', { type: 'warning' }).then(async () => {
    const id = row?.practiceType === 'QUICK' ? row?.groupId : row?.id;
    await queryAnswerDel(id).then(async () => {
      ElMessage.success('删除成功');
      getList();
    });
  });
};

// '竞赛｜考核｜活动' 原-我的活动 点击事件
const handleMyActivities = () => {
  MyActivitiesRef.value?.open();
};

// 查询答题量排名以及基本信息
const queryInitInfo = () => {
  rankWrapLoading(async () => {
    try {
      const res = await queryQuestionRanking(String(queryParams.value?.queryType));
      const list = res?.data || res;
      if (Array.isArray(list)) {
        const oneselfData = list.find((item: rankingAnswerQuantityItem) => item.isOneself);
        const tempDetail: RankingList = {
          activityNumber: list[0]?.activityNumber, // 接口会直接将对应数据放到第第一条数据中
          errorsNumber: list[0]?.errorsNumber, // 若无数据 也会默认返回一条
        };
        if (oneselfData) {
          tempDetail.userName = oneselfData.userName;
          tempDetail.quantityAnswers = oneselfData.solve as string;
          tempDetail.accuracy = oneselfData.accuracy as string;
          tempDetail.errorRate = oneselfData.errorRate as string;
        }
        questionsDetail.value = tempDetail;
        rankingList.value = orderBySetSort(list, rankActiveName.value);
      } else {
        questionsDetail.value = {};
        rankingList.value = [];
      }
    } catch (error) {
      console.error(error);
      questionsDetail.value = {};
      rankingList.value = [];
    }
  });
};

onMounted(async () => {
  const userType = userIdentity.value?.type || '';
  const useDefaultOpts = !supervisionTypes.includes(userType) && userType !== 'ADMIN';
  if (useDefaultOpts) {
    queryParams.value.queryType = CURRENT_SECTION_VALUE;
  }
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await Promise.all([getList(), queryInitInfo()]);
});

// onMounted(async () => {
//   // queryParams.value.queryType = String(userInfo.value.sysUserAudit?.type) === '1' ? '0' : userInfo.value.sysUserAudit?.id ? '1' : '0';
//   getList();
//   queryInitInfo();
// });
</script>

<style lang="scss" scoped>
@use './styles/index.scss';

/* 确保 el-table 的容器能够滚动 */
.el-table {
  flex: 1;
}

/* 搜索重置按钮布局 */
.search-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
}

.input-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

/* 使分页组件紧贴底部 */
.pagination {
  margin-top: auto;
}

.user-avatar {
  cursor: pointer;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  margin-top: 10px;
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
      font-family: '楷书';
      font-size: 14px;
    }
  }
}

// tab 样式重置
:deep(.customTabs) {
  .el-tabs__nav-wrap {
    .el-tabs__item:nth-child(2) {
      padding-left: 10px;
    }
    .el-tabs__item:last-child {
      padding-right: 10px;
    }
  }
}
</style>
