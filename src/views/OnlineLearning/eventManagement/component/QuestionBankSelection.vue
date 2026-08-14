<script setup lang="ts">
import {
  getimportPublicQuestionApi,
  questionsQueryPages,
  questionBankQueryActivityList,
  getQuestionByBankApi,
  type QuestionBankVo,
  type QuestionListVo,
} from '@/data/onlineLearningApi/eventManagementApi';
import { ElMessage, type FilterNodeMethodFunction } from 'element-plus';
import folder from '@/assets/images/folder.svg?component';
import DetailQuestionBank from './QuestionConfigurationList/detailQuestionBank.vue';
import { objectToEnum } from '@/utils/utils';
import { QUESTION_CONFIG_TYPE } from './QuestionConfigurationList/config';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import { QuestionBankTypeEnum, QuestionBankTypeOptions } from '@/enums/global';
import { uniqueBy } from 'remeda';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';

import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { projectId, sectionId } = storeToRefs(useSectionStore());
import { useUserStore } from '@/store/userStore';
const { userAccount, userIdentity } = storeToRefs(useUserStore());

const { loading, wrapLoading } = useLoading();
const emits = defineEmits(['getDataList']);

const modalOpen = ref(false);
const keyWords = ref<string>('');
const treeRef = ref();
const mainId = ref<string>('');
const currentNodeKey = ref<string>('');
const selectedData = ref<QuestionListVo[]>([]);
const tableRef = ref();
const { mapper } = QuestionBankTypeOptions;
// 题库目录数据
const questionBankTree = ref<QuestionBankVo[]>([]);
const questionBankType = ref<keyof typeof QuestionBankTypeEnum>();
const DetailQuestionBankRef = ref<InstanceType<typeof DetailQuestionBank> | null>(null);
const questionList = ref<QuestionListVo[]>([]);
const total = ref(0);
const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const queryForm = ref<{
  description?: string;
  questionType?: keyof typeof QUESTION_CONFIG_TYPE;
}>({});

const props = defineProps({
  ModuleType: {
    type: String,
    default: '',
  },
});

const handleSelectChange = (_selection: QuestionListVo[], row: QuestionListVo) => {
  const keys = selectedData.value.map((item) => item.id);
  if (keys.includes(row.id)) {
    selectedData.value = selectedData.value.filter((item) => item.id !== row.id);
  } else {
    selectedData.value.push(row);
  }
};

const all = ref<QuestionListVo[]>([]);
const handleSelectAll = (selection: QuestionListVo[]) => {
  if (selection.length && !all.value?.length) all.value = selection;
  if (selection.length && all.value?.length) {
    selectedData.value = uniqueBy([...all.value, ...selectedData.value], (obj) => obj.id);
  } else {
    const keys = all.value.map((item) => item.id);
    selectedData.value = selectedData.value.filter((item) => !keys.includes(item.id));
  }
};

const getQuestionData = async () => {
  wrapLoading(async () => {
    await questionBankQueryActivityList({
      fileName: null,
      projectId: userIdentity.value?.projectId ?? projectId.value,
      orgId: userIdentity.value?.orgId ?? sectionId.value,
      accountId: userAccount.value?.id || '',
      supervisionId: ['INDUSTRY_SUPERVISION'].includes(userIdentity.value?.type || '') ? userIdentity.value?.supervisionId : null, // 注意当登录人为行业监管的时传 其他身份为null
    }).then((res) => {
      if (res.code == 200) {
        questionBankTree.value = res.data;
      }
    });
  });
};

// table默认勾选
const toggleSelection = (selectedData: Array<QuestionListVo>) => {
  const selectKeys = selectedData.map((item) => item.id);
  if (questionList.value?.length) {
    questionList.value.forEach((row: QuestionListVo) => {
      if (selectKeys.includes(row.id)) {
        // 判断当前行是否为默认回显行  数组多个数据回显情况
        tableRef.value.toggleRowSelection(row, true); // 默认勾选
      } else {
        tableRef.value.toggleRowSelection(row, false); // 不选中
      }
    });
  } else {
    tableRef.value.clearSelection();
  }
};

const getQuestionApi = async () => {
  wrapLoading(async () => {
    const params = {
      ...queryParams.value,
      // ...queryForm.value,
      description: queryForm.value?.description || null,
      types: !queryForm.value.questionType ? null : [queryForm.value.questionType],
      bankId: currentNodeKey.value,
    };
    await questionsQueryPages(params)
      .then((res) => {
        // console.log('questionsQueryPages res ===>', res);
        questionList.value = res.rows ?? [];
        total.value = res.total ?? 0;
        all.value = [];
      })
      .finally(() => {
        toggleSelection(selectedData.value ?? []);
      });
  });
};

// 选择题库目录
const handleChange = (data: QuestionBankVo) => {
  currentNodeKey.value = data.id ?? '';
  questionBankType.value = data.storeType;
  getQuestionApi();
};

// 定义过滤方法
const filterNode: FilterNodeMethodFunction = (value, data) => {
  if (!value) return true;
  return data.fileName?.indexOf(value) !== -1;
};

const cancel = () => {
  modalOpen.value = false;
  selectedData.value = [];
  currentNodeKey.value = '';
  mainId.value = '';
  questionBankTree.value = [];
  questionBankType.value = undefined;
  questionList.value = [];
};

// 题库数据查询
const handleSearch = debounceFn(() => {
  getQuestionApi();
}, 500);

const handleFilter = debounceFn(() => {
  const keyword = keyWords.value;
  if (Array.isArray(treeRef.value)) {
    treeRef.value.forEach((tree) => {
      if (tree && typeof tree.filter === 'function') {
        tree.filter(keyword);
      }
    });
  } else if (treeRef.value && typeof treeRef.value.filter === 'function') {
    treeRef.value.filter(keyword);
  }
}, 500);

const handleConfirm = async () => {
  const ids = selectedData.value.map((item) => item.id ?? '') ?? [];
  if (props.ModuleType == '自主学习') {
    const res = (await getimportPublicQuestionApi({
      questionIds: ids,
      courseId: mainId.value ?? '',
    })) as { msg?: string };

    ElMessage.success(res.msg || '操作成功！');
    cancel();
    emits('getDataList');
  } else {
    await getQuestionByBankApi({ ids: ids ?? [], activityTopicId: mainId.value ?? '' }).then(() => {
      ElMessage.success('操作成功！');
      cancel();
      emits('getDataList');
    });
  }
};

defineExpose<{
  open: (id: string) => void;
}>({
  open: (id: string) => {
    modalOpen.value = true;
    mainId.value = id;
    getQuestionData();
  },
});
</script>
<template>
  <DefaultDialog
    v-model="modalOpen"
    title="题库选择"
    class="h-60vh min-w-800px overflow-hidden flex flex-col"
    custom-class="custom-dialog"
    body-class="custom-dialog-body"
    destroy-on-close
    :before-close="cancel">
    <div class="w-full h-full flex gap-x-10px" v-loading="loading">
      <div class="min-w-180px max-w-200px h-full bg-[#F5F6FB] p-20px rounded-10px overflow-y-auto">
        <el-input placeholder="请输入..." class="mb-10px header" v-model="keyWords" @input="handleFilter" />
        <div v-for="item in questionBankTree" :key="item.id">
          <h1 class="font-bold text-14px">{{ mapper[item.storeType] }}</h1>
          <el-tree
            v-if="item?.children?.length"
            :data="item.children"
            ref="treeRef"
            :node-key="'id'"
            :current-node-key="currentNodeKey"
            @current-change="handleChange"
            :filter-node-method="filterNode">
            <template #default="{ data }: { data: QuestionBankVo }">
              <div class="flex w-full overflow-hidden">
                <folder class="mr-10px w-15px" />
                <el-tooltip :content="data.fileName" placement="top">
                  <span class="truncate flex-1">{{ data.fileName }}</span>
                </el-tooltip>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
      <div class="flex flex-1 flex-col overflow-x-auto">
        <el-form :model="queryForm" class="flex gap-x-10px">
          <el-form-item prop="description" label="题干：">
            <el-input v-model="queryForm.description" placeholder="请输入" style="min-width: 140px; width: 100%" clearable @input="handleSearch" />
          </el-form-item>
          <el-form-item prop="questionType" label="问题类型：">
            <el-select v-model="queryForm.questionType" placeholder="请选择" style="min-width: 140px; width: 100%" clearable @change="handleSearch">
              <el-option v-for="item in objectToEnum(QUESTION_CONFIG_TYPE)" :key="item.value" :value="item.value" :label="item?.label" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="w-full flex flex-col flex-1 overflow-hidden pb-15px">
          <el-table style="flex: 1" row-key="id" :data="questionList" ref="tableRef" @select="handleSelectChange" @select-all="handleSelectAll">
            <el-table-column type="selection" align="center" width="60" />
            <el-table-column prop="describetion" align="center" label="题干">
              <template #default="{ row }">
                <el-tooltip :content="row?.description" placement="top">
                  <div style="overflow: hidden; text-wrap: nowrap; text-overflow: ellipsis">{{ row?.description ?? '-' }}</div>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="score" label="问题类型" align="center" width="100">
              <template #default="{ row }">
                {{ QUESTION_CONFIG_TYPE[row?.questionType] ?? '-' }}
              </template>
            </el-table-column>
            <!-- <el-table-column prop="score" label="分值" align="center" width="80">
              <template #default="{ row }">
                {{ row?.score ?? '-' }}
              </template>
            </el-table-column> -->
            <el-table-column label="操作" align="center" fixed="right" width="100">
              <template #default="{ row }">
                <el-button link type="primary" @click="() => DetailQuestionBankRef?.open(row?.id ?? '')">{{ '详情' }}</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="w-full overflow-auto">
            <BasePagination
              :size="'small'"
              v-show="total > 0"
              :total="total"
              :background="false"
              :field-props="{ layout: 'prev, pager, next, jumper' }"
              v-model:page="queryParams.pageNumber"
              v-model:limit="queryParams.pageSize"
              @change="() => getQuestionApi()" />
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-between w-full items-center">
        <div>
          已选择 <span class="text-[#79BBFF]">{{ selectedData.length }}</span>
          条
        </div>
        <div class="">
          <el-button :disabled="loading" @click="cancel">取消</el-button>
          <el-button :disabled="loading" type="primary" @click="handleConfirm">确定</el-button>
        </div>
      </div>
    </template>
  </DefaultDialog>
  <DetailQuestionBank ref="DetailQuestionBankRef" />
</template>
<style scoped>
:deep(.header) {
  .el-input__wrapper {
    border-radius: 50px;
  }
}
:deep(.el-tree) {
  background: none !important;
}
:global(.custom-dialog-body) {
  flex: 1;
}
</style>
