<script setup lang="ts">
// 行业专家工作台
import { type RouteRecordRaw } from 'vue-router';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useGetSectionFilterConfig } from '@/data/permissionData';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ref, onMounted, onUnmounted, reactive, watch, computed } from 'vue';
import { defile } from '@/utils/jsencrypt';
import defaultBgUrl from '@/assets/images/loginBackground.png?url';
import { Search } from '@element-plus/icons-vue';
import { usePermissionStore } from '@/store/permissionStore';
import { dayjs, ElMessage, ElMessageBox } from 'element-plus';
import FullPageSwiper from './components/FullPageSwiper.vue';
import TooltipItem from './components/TooltipItem.vue';
// import { searchWeatherService } from '@/data/OperationManage/dataManage';
import AnnouncementBanner from './components/AnnouncementBanner.vue';
import DictTag from '@/components/base/DictTag.vue';
import { confirmTagsOptions, examinationTagsOptions } from '@/enums/examination';
import { checkQuestionTagsOptions } from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/enum';
import { objectToTagsEnum } from '@/utils/utils';
import type { examinationListVo } from '@/data/examination/examinationType';
import { getExpertWorkList } from '@/data/examination/examinationApi';
import { getQuestionList, delQuestion, batchQuestion } from '@/data/checkQuestion/checkQuestion';
import { useLoading } from '@/composables/useLoading';
import ExpertOpinion from '../OnlineLetterReview/components/ExpertOpinion.vue';
import ExpertArgumentation from '../OnlineLetterReview/components/ExpertArgumentation.vue';
import addEditDrawer from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/addEditDrawer.vue';
import detailDrawerBank from '@/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import 'dayjs/locale/zh-cn'; // 引入中文语言包
dayjs.locale('zh-cn');
interface WeatherData {
  currentDate?: string;
  province?: string;
  city?: string;
  distinguish?: string;
  temperature?: string;
  weather?: string;
  maxTemperature?: string;
  minTemperature?: string;
}
const ApplicationList = ref<RouteRecordRaw[]>([]);
const { routesRegistry } = storeToRefs(usePermissionStore());
// 天气
const weatherData = ref<WeatherData>({
  weather: '',
});
const { loading, wrapLoading } = useLoading();
const greeting = ref<string>('');
const userStore = useUserStore();
const { userAccount, userIdentity } = storeToRefs(userStore);
const ExpertArgumentationRef = ref<InstanceType<typeof ExpertOpinion> | null>(null);
const exportList = ref<examinationListVo[]>([]);
const messageList = ref<NoticeInfoType[]>([]);
const personnelDateSelect = reactive({
  year: '',
  date: '',
});
const searchWord = ref<string>('');
function getSystemModule() {
  const allModule = routesRegistry.value ? routesRegistry.value.filter((item) => item?.meta?.visible) : [];
  ApplicationList.value = allModule;
}
getSystemModule();
import { getMyNoticeSend } from '@/data/globalData';
import { uniqBy } from 'lodash';
import MessageNoticeList from '@/components/biz/MessageNoticeList.vue';
// import NotepadLoading from '../Home/components/NotepadLoading.vue';
import { router } from '@/router';

// const { mapper } = examinationOptions;
const getMessageList = async () => {
  await getMyNoticeSend({ pageNumber: 1, pageSize: 10 }).then(async (res) => {
    const list = (res.rows as Array<NoticeInfoType>).map((item: NoticeInfoType) => {
      return { ...item, isDown: true };
    });
    messageList.value = uniqBy(list ?? [], 'id');
  });
};

const handleSearchUp = () => {
  router.push({
    name: 'publicSearch',
    query: {
      keyWord: searchWord.value,
    },
  });
};

const getGreeting = () => {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  let currentGreeting = '';

  if ((hours === 5 && minutes >= 0 && minutes <= 29) || hours === 6 || (hours === 7 && minutes >= 0 && minutes <= 29)) {
    currentGreeting = '早上好';
  } else if ((hours === 7 && minutes >= 30 && minutes <= 59) || (hours >= 8 && hours <= 10) || (hours === 10 && minutes >= 0 && minutes <= 59)) {
    currentGreeting = '上午好';
  } else if ((hours === 11 && minutes >= 0 && minutes <= 59) || (hours === 12 && minutes >= 0 && minutes <= 59)) {
    currentGreeting = '中午好';
  } else if ((hours === 13 && minutes >= 0 && minutes <= 59) || (hours >= 14 && hours <= 18) || (hours === 18 && minutes >= 0 && minutes <= 29)) {
    currentGreeting = '下午好';
  } else {
    currentGreeting = '晚上好';
  }
  greeting.value = currentGreeting;
};

const queryExpertList = () => {
  wrapLoading(async () => {
    await getExpertWorkList(userIdentity.value?.id ?? '').then((res) => {
      exportList.value = res?.data ?? [];
    });
  });
};

const handleViewOpinion = (type: 'expert' | 'view', id: string) => {
  ExpertArgumentationRef.value?.openDrawer(type, id ?? '');
};

// 获取天气数据
// function getWeatherData() {
//   searchWeatherService().then((res: ApiResult) => {
//     weatherData.value = res?.data || {
//       weather: '',
//     };
//   });
// }

watch(
  () => personnelDateSelect.date,
  async (newVal) => {
    if (newVal) {
      const selectedYear = new Date(newVal).getFullYear().toString();
      personnelDateSelect.year = selectedYear;
    }
  }
);

// tab相关
const activeTab = ref(0);
const TABS = [
  {
    label: '我参与的论证',
    value: 0,
  },
  {
    label: '检查问题登记',
    value: 1,
  },
];
const handleTabChange = () => {
  if (activeTab.value === 1) {
    // 获取 检查问题
    getCheckQuestionList();
  } else {
    // 获取 我参与的论证
    queryExpertList();
  }
};

// 检查问题登记 相关
// 筛选组件
const searchFormRef = ref<InstanceType<typeof SearchForm> | null>(null);
// 跟踪搜索表单的当前值
const formValues = ref<Record<string, FormValueType>>({ inspectionItemsId: undefined });
// 项目名称 选项
const projectOptions = ref<{ value: string; label: string }[]>([]);
// 标段号 选项
const sectionOptions = ref<{ value: string; label: string }[]>([]);
// 初始化时 显示所有项目、标段选项
const initeOptions = () => {
  projectOptions.value = projectList.value?.map((item) => ({ label: item.name, value: item.id })) || [];
  // 初始化时不设置标段选项，等待用户选择项目后再设置
  sectionOptions.value = [];
};
// 筛选数据
const sectionStore = useSectionStore();
const { sectionList, projectList } = storeToRefs(sectionStore);

if (!sectionList.value || sectionList.value?.length === 0) {
  // API调用
  const { getSectionFilterConfigResult } = useGetSectionFilterConfig({
    onSuccess() {
      // areaList.value = getSectionFilterConfigResult.value?.data?.areaList; // 地区list
      // supervisionList.value = getSectionFilterConfigResult.value?.data?.sysSupervisionBOList; // 监管单位list
      const newProjectList = getSectionFilterConfigResult.value?.data?.sysProjectVOList || [];
      const newSectionList = getSectionFilterConfigResult.value?.data?.sysOrgVOList || [];
      // 同步到 store 中
      sectionStore.projectList = newProjectList;
      sectionStore.sectionList = newSectionList;
      // 同时本地引用
      projectList.value = newProjectList;
      sectionList.value = newSectionList;
    },
  });
} else {
  initeOptions();
}
// useGetSectionFilterConfig 获取数据后 触发初始化
watch(projectList, () => {
  initeOptions();
});
// 搜索表单值改变
const handleSearchValueChange = (val: Record<string, FormValueType>) => {
  // 只在项目ID真正变化时才更新标段选项
  if (val.inspectionItemsId !== undefined && val.inspectionItemsId !== formValues.value.inspectionItemsId) {
    updateSectionOptions(val.inspectionItemsId);
  }
  // 更新本地表单值
  formValues.value = { ...val };
};

// 防抖
let updateSectionOptionsTimer: NodeJS.Timeout | null = null;
// 记录上次更新的项目ID 避免重复更新
let lastUpdatedProjectId: string | null = null;
// 根据选中的项目ID更新标段选项
const updateSectionOptions = (inspectionItemsId: string) => {
  // 如果项目ID没有变化 直接返回
  if (lastUpdatedProjectId === inspectionItemsId) {
    return;
  }
  // 清除之前的定时器
  if (updateSectionOptionsTimer) {
    clearTimeout(updateSectionOptionsTimer);
  }
  // 设置新的定时器 延迟执行
  updateSectionOptionsTimer = setTimeout(() => {
    // 更新记录的项目ID
    lastUpdatedProjectId = inspectionItemsId;

    if (!inspectionItemsId) {
      // 如果没有选中项目，显示所有标段
      sectionOptions.value = sectionList.value?.map((item) => ({ label: item.code, value: item.id })) || [];
      return;
    }
    // 根据项目ID筛选对应的标段
    const filteredSections = sectionList.value?.filter((item) => item.projectId === inspectionItemsId) || [];
    sectionOptions.value = filteredSections.map((item) => ({ label: item.code, value: item.id })) || [];
    // 如果当前选中的标段不在新的选项中，清空标段选择
    if (searchFormRef.value) {
      const currentFormValues = { ...formValues.value };
      if (currentFormValues.checkOrgIds) {
        // 检查当前选中的标段是否在新的选项中
        const isSectionValid = sectionOptions.value.some((option) => option.value === currentFormValues.checkOrgIds);
        if (!isSectionValid) {
          // 如果标段无效，清空标段选择
          delete currentFormValues.checkOrgIds;
          searchFormRef.value.updateForm(currentFormValues);
        }
      }
    }
  }, 100);
};
// 筛选配置
const filterConfig = computed<SearchFormConfig[]>(() => [
  {
    label: '项目名称',
    key: 'inspectionItemsId',
    type: 'select',
    options: projectOptions.value,
    props: { placeholder: '请选择' },
  },
  {
    label: '标段号',
    key: 'checkOrgIds',
    type: 'select',
    options: sectionOptions.value,
    props: { placeholder: '请选择' },
  },
  {
    label: '检查日期',
    key: 'checkDate',
    type: 'date',
    props: {
      placeholder: '请选择',
      type: 'daterange',
      startPlaceholder: '开始时间',
      endPlaceholder: '结束时间',
      valueFormat: 'YYYY-MM-DD HH:mm',
      clearable: true,
    },
  },
]);

// 分页参数
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 总条数
const total = ref(0);
// 请求参数
interface DefaultParams {
  checkDate?: string[];
  stratTime?: string;
  endTime?: string;
  checkOrgIds?: string | null;
  inspectionItemsId?: string | null;
  orgIds?: string[];
  [key: string]: unknown;
}
const defaultParams = ref<DefaultParams>({});
const defaultParamsNew = ref<DefaultParams>({
  checkDate: [],
  stratTime: undefined,
  endTime: undefined,
  checkOrgIds: null, // 标段号 传id-字符串
  inspectionItemsId: null, // 项目名称 传id-字符串
});
// 筛选
const handleSearch = (params: object) => {
  const searchParams = params as { checkDate?: string[] };
  defaultParams.value = {
    ...defaultParamsNew.value,
    ...params,
  };
  if (defaultParams.value.checkDate && defaultParams.value.checkDate.length > 0) {
    defaultParams.value.stratTime = searchParams?.checkDate?.[0] ?? undefined;
    defaultParams.value.endTime = searchParams?.checkDate?.[1] ?? undefined;
  }
  getCheckQuestionList();
};

// 检查问题数据接口
interface CheckQuestionItem {
  id: string;
  // checkName?: string;
  inspectionItems?: string;
  checkOrgCode?: string;
  inspectionDate?: string;
  problemStatus?: string;
  [key: string]: unknown;
}
// 检查问题数据
const checkQuestionList = ref<CheckQuestionItem[]>([]);
// 获取数据
const getCheckQuestionList = async () => {
  try {
    loading.value = true;
    const params = {
      ...defaultParams.value,
      ...paginationParams.value,
      // projectId: projectId, // 此处不传
      orgIds: [userIdentity.value?.id ?? ''], // 此处传当前行业专家的用户id
      buttonType: 'PROBLEM_BASE',
    };
    delete params.checkDate; // 提交时删除日期数组
    const { code, rows, total: totalCount } = (await getQuestionList(params)) as { code: number; rows: CheckQuestionItem[]; total: number };
    if (code === 200) {
      checkQuestionList.value = rows;
      total.value = totalCount;
    }
  } catch (error) {
    console.log(error, '查询列表错误');
  } finally {
    loading.value = false;
  }
};

const selectionList = ref<CheckQuestionItem[]>([]);
// 检查问题登记 - 勾选
const checkQuestionSelection = (val?: boolean, item?: CheckQuestionItem) => {
  if (val) {
    selectionList.value.push(item ?? ({} as CheckQuestionItem));
  } else {
    selectionList.value = selectionList.value.filter((sel) => sel.id !== item?.id);
  }
  // console.log('checkQuestionSelectionChange ===>', val);
  // console.log('checkQuestionSelectionChange selectionList ===>', selectionList.value);
};
// 问题下发
const issuedQuestion = async () => {
  if (selectionList.value.length === 0) {
    ElMessage.warning('请至少选择一条记录');
    return;
  }
  try {
    loading.value = true;
    const params = {
      ids: selectionList.value.map((item) => item.id),
    };
    const res = (await batchQuestion(params)) as { code: number };
    if (res.code === 200) {
      ElMessage.success('下发成功');
      selectionList.value = [];
      getCheckQuestionList();
    }
  } catch (error) {
    console.log(error, '下发失败');
  } finally {
    loading.value = false;
  }
};

interface DrawerRef {
  open: (type: string, item?: CheckQuestionItem) => void;
}
const addEditDrawerRef = ref<DrawerRef | null>(null);
// 新增
const checkQuestionAdd = () => {
  addEditDrawerRef.value?.open('add');
};
// 编辑
const checkQuestionEdit = (item: CheckQuestionItem) => {
  addEditDrawerRef.value?.open('edit', item);
};

interface detailDrawerRef {
  open: (item: CheckQuestionItem) => void;
}
const detailDrawerBankRef = ref<detailDrawerRef | null>(null);
// 详情
const checkQuestionDetail = (item: CheckQuestionItem) => {
  detailDrawerBankRef.value?.open(item);
};
// 删除
const deleteCheckQuestion = (item: CheckQuestionItem) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    try {
      const params = {
        ids: [item.id],
      };
      const { code } = (await delQuestion(params)) as { code: number };
      if (code === 200) {
        ElMessage.success('删除成功');
        getCheckQuestionList();
      }
    } catch (error) {
      console.log(error, '删除失败');
    } finally {
      loading.value = false;
    }
  });
};

onMounted(() => {
  getGreeting();
  queryExpertList();
  getMessageList();
  // getWeatherData();
});

onUnmounted(() => {
  // 清理定时器
  if (updateSectionOptionsTimer) {
    clearTimeout(updateSectionOptionsTimer);
    updateSectionOptionsTimer = null;
  }
});
</script>
<template>
  <div class="w-full h-full overflow-hidden pb-24px flex flex-col bg-[#f5f6fb]">
    <AppLayoutHeader :header-title="'工作台'" />
    <el-container class="common-layout flex flex-col flex flex-1 overflow-hidden">
      <el-header class="h-auto pt-4">
        <AnnouncementBanner class="pb-3" />
        <!-- 头像、天气 -->
        <div class="flex items-center justify-between pb-4">
          <div class="flex items-center gap-3">
            <el-avatar :size="38" :src="defile(userAccount?.avatar ?? '') || defaultBgUrl" />
            <div>
              <div class="font-bold pb-2">{{ userAccount?.accountName }},{{ greeting }}</div>
              <div class="text-[13px] text-[#999]">{{ dayjs(weatherData?.currentDate).format('YYYY年M月DD日 dddd') }} 南京 天气多云</div>
            </div>
          </div>
          <el-input
            v-model="searchWord"
            @keydown.enter.stop="handleSearchUp"
            class="w-96 h-10 search-box cursor-pointer"
            size="large"
            placeholder="请输入...">
            <template #suffix>
              <el-icon><Search @click.stop="() => handleSearchUp()" /></el-icon>
            </template>
          </el-input>
        </div>
      </el-header>
      <el-container class="px-5 flex gap-3 flex-1 overflow-hidden">
        <div class="w-1/4 min-w-300px h-full flex flex-col gap-3 bg-transparent m-0 overflow-hidden">
          <div class="w-full overflow-hidden flex gap-x-10px">
            <FullPageSwiper />
          </div>
          <!-- 消息通知 -->
          <MessageNoticeList />
        </div>
        <el-main class="bg-white rounded-lg flex flex-1 flex-col">
          <!-- tab切换 -->
          <el-tabs class="customTabs" v-model="activeTab" type="card" @tab-change="handleTabChange">
            <el-tab-pane v-for="item in TABS" :key="item.value" :label="item.label" :name="item.value"></el-tab-pane>
          </el-tabs>
          <!-- 我参与的论证 -->
          <div class="w-full h-full overflow-hidden flex flex-col" v-show="activeTab === 0" v-loading="loading">
            <div v-if="exportList.length" class="flex-1 flex flex-col gap-y-15px overflow-x-hidden overflow-y-auto">
              <el-row v-for="item in exportList" :key="item.id" class="w-full h-auto bg-[#F9FAFB] flex gap-y-15px px-20px py-10px rounded-10px">
                <el-col :span="8">
                  <TooltipItem label="项目名称" :value="item.projectName ?? '-'" />
                </el-col>
                <el-col :span="8">
                  <TooltipItem label="标段号" :value="item.sectionNo ?? '-'" />
                </el-col>
                <el-col :span="8">
                  <TooltipItem label="名称" :value="item.reviewName ?? '-'" />
                </el-col>
                <el-col :span="8">
                  <TooltipItem label="开始日期" :value="item.startTime ?? '-'" />
                </el-col>
                <el-col :span="8">
                  <TooltipItem label="结束日期" :value="item.endTime ?? '-'" />
                </el-col>
                <el-col :span="8">
                  <div class="w-full h-full flex overflow-hidden">
                    <span>{{ '专家组长二次确认:' }}</span>
                    <span class="truncate">
                      <span class="text-[#409EFF] px-10px">{{ item.memberConfirmCount ?? 0 }}</span>
                    </span>
                  </div>
                </el-col>
                <el-col :span="24" class="flex justify-between">
                  <div class="flex gap-x-5px">
                    <DictTag round :options="objectToTagsEnum(examinationTagsOptions)" :value="item.status ?? ''" />
                    <DictTag round :options="objectToTagsEnum(confirmTagsOptions)" :value="item.leaderConfirmFlag ?? ''" />
                  </div>
                  <div>
                    <el-button class="font-400 text-[13px]" link :type="'warning'" @click="() => handleViewOpinion('expert', item.id ?? '')">{{
                      '开始论证'
                    }}</el-button>
                    <el-button class="font-400 text-[13px]" link :type="'primary'" @click="() => handleViewOpinion('view', item.id ?? '')">{{
                      '详情'
                    }}</el-button>
                  </div>
                </el-col>
              </el-row>
            </div>
            <div v-else class="flex-1 gap-y-15px overflow-hidden">
              <el-empty />
            </div>
          </div>
          <!-- 检查问题登记 -->
          <div class="w-full h-full overflow-hidden flex flex-col" v-show="activeTab === 1" v-loading="loading">
            <!-- 筛选框及按钮 -->
            <SearchForm
              ref="searchFormRef"
              :formConfig="filterConfig"
              :custom-key="'keywords'"
              @value-change="handleSearchValueChange"
              @search="handleSearch"
              placeholder="检查人姓名">
              <template #buttonGroup>
                <div>
                  <el-button type="primary" plain @click="checkQuestionAdd">问题登记</el-button>
                  <el-button type="primary" plain :disabled="selectionList.length === 0" @click="issuedQuestion">问题下发</el-button>
                  <!-- 撤销下发 暂时不开发 -->
                  <!-- <el-button type="primary" plain @click="checkQuestionAdd">撤销下发</el-button> -->
                </div>
              </template>
            </SearchForm>
            <div v-if="checkQuestionList.length" class="flex-1 mb-[20px] flex flex-col gap-y-15px overflow-x-hidden overflow-y-auto">
              <!-- 行数据 - 拟表格 -->
              <el-row
                v-for="item in checkQuestionList"
                :key="item.id"
                class="w-full h-auto bg-[#F9FAFB] flex gap-y-15px px-20px py-10px rounded-10px">
                <!-- 仅支持对待下发状态进行下发 -->
                <el-checkbox
                  class="check-question-item"
                  :disabled="item.problemStatus !== 'TO_BE_ISSUED'"
                  @change="(val) => checkQuestionSelection(val as boolean, item)" />
                <!-- <el-col :span="8">
                  <div class="w-full h-full flex overflow-hidden pad-lef-16">
                    <span>{{ '检查名称：' }}</span>
                    <el-tooltip placement="top" :content="item?.checkName ?? ''">
                      <span class="truncate rest-w">{{ item?.checkName ?? '-' }}</span>
                    </el-tooltip>
                  </div>
                </el-col> -->
                <el-col :span="10">
                  <div class="w-full h-full flex overflow-hidden pad-lef-16">
                    <TooltipItem label="项目名称" :value="item?.inspectionItems ?? '-'" />
                  </div>
                </el-col>
                <el-col :span="5">
                  <div class="w-full h-full flex overflow-hidden">
                    <TooltipItem label="标段号" :value="item?.checkOrgCode ?? '-'" />
                  </div>
                </el-col>
                <el-col :span="5">
                  <div class="w-full h-full flex overflow-hidden">
                    <TooltipItem label="检查日期" :value="item?.inspectionDate ?? '-'" />
                  </div>
                </el-col>
                <el-col :span="4">
                  <div class="operate-btn">
                    <!-- 问题下发后内容不可修改 必须撤销后才可以修改 -->
                    <el-button type="primary" :disabled="item.problemStatus !== 'TO_BE_ISSUED'" link @click="checkQuestionEdit(item)">编辑</el-button>
                    <el-divider direction="vertical"></el-divider>
                    <el-button type="primary" link @click="checkQuestionDetail(item)">详情</el-button>
                    <el-divider direction="vertical"></el-divider>
                    <el-button type="danger" :disabled="item.problemStatus !== 'TO_BE_ISSUED'" link @click="deleteCheckQuestion(item)"
                      >删除</el-button
                    >
                  </div>
                </el-col>
                <el-col :span="10">
                  <div class="w-full h-full flex overflow-hidden pad-lef-16">
                    <span>{{ '状态：' }}</span>
                    <DictTag round :options="objectToTagsEnum(checkQuestionTagsOptions)" :value="item.problemStatus ?? '-'" />
                  </div>
                </el-col>
              </el-row>
            </div>
            <div v-else class="flex-1 gap-y-15px overflow-hidden">
              <el-empty />
            </div>
            <!-- TODO 分页 -->
            <BasePagination
              @change="() => getCheckQuestionList()"
              v-show="total > 0"
              v-model:page="paginationParams.pageNumber"
              v-model:limit="paginationParams.pageSize"
              :total="total">
            </BasePagination>
          </div>
        </el-main>
      </el-container>
    </el-container>

    <!-- 我参与的论证 详情 -->
    <ExpertArgumentation ref="ExpertArgumentationRef" @init="queryExpertList" />
    <!-- 检查问题登记 - 新增/编辑 -->
    <addEditDrawer ref="addEditDrawerRef" :fromModule="'WORK_BRANCH_EXPERT'" @save-success="getCheckQuestionList"></addEditDrawer>
    <!-- 检查问题登记 - 详情 与 src/views/ProductionCenter/CheckAndEvaluate/checkQuestion/components/questionBank.vue 中保持一致 -->
    <detailDrawerBank ref="detailDrawerBankRef" :customModule="'QUESTIONBANK'"></detailDrawerBank>
  </div>
</template>
<style scoped lang="scss">
.common-layout {
  height: calc(100vh - 60px);
  .username {
    font-weight: 650;
    font-style: normal;
    font-size: 15px;
  }
  .weather {
    font-weight: 400;
    font-style: normal;
    font-size: 13px;
    color: #999999;
  }
  .search-box {
    :deep(.el-input__wrapper) {
      box-shadow: none;
    }
  }
  :deep(.el-card) {
    border: none;
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
    border: none;
  }
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
    font-weight: bold;
    background-color: white;
    border-radius: 5px;
    height: 30px;
  }
  .view-more {
    color: #3d81e5;
    font-size: 13px;
  }
  .read,
  .el-tag.el-tag--success.is-hit {
    border-color: #ff8726 !important;
  }
  .unread,
  .el-tag.el-tag--success.is-hit {
    border-color: #4690ff !important;
  }
}

.card_header {
  height: 30px;
  background: linear-gradient(to bottom, #ffb163, #ff8873);
  font-size: 14px;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-container {
  padding: 0 16px;
}

.operate-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translate(-20px, -50%);
}

.rest-w {
  width: calc(100% - 80px);
}

.pad-lef-16 {
  padding-left: 16px;
}

.check-question-item {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translate(0, -50%);
}
</style>
