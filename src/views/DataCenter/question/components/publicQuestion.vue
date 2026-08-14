<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      :customKey="'description'"
      :form-config="formConfig"
      ref="SearchFormRef"
      placeholder="请输入题干描述"
      @search="getQuestionListSearchFunc"
      @reset="handleSearchReset"
      @value-change="(val) => (exportParams = { ...exportParams, ...val })">
      <template #buttonGroup>
        <div style="display: flex" v-if="props.activeName == 'COMMON' && parentFileIdClone">
          <el-button @click="handleAdd" type="primary" plain v-permission="'system:questionBank:addEditor'">新增题干</el-button>
          <el-button @click="handleMove(2)" v-permission="'system:questionBank:addEditor'" :disabled="!checkedQuestionIds.length" type="primary" plain
            >题干迁移</el-button
          >
          <el-button v-permission="'system:questionBank:importExport'" @click="handleImport" type="primary" plain>题干导入</el-button>
          <el-button v-permission="'system:questionBank:importExport'" @click="handleExport" type="primary" plain>题干导出</el-button>
          <el-button
            v-permission="'system:questionBank:delete'"
            :disabled="!checkedQuestionIds.length"
            @click="() => handleDeleteBatch()"
            type="danger"
            plain
            >批量删除</el-button
          >
        </div>
      </template>
    </SearchForm>

    <!-- 自定义题干卡片列表 -->
    <div class="questionContainer flex-1 overflow-x-hidden pr-20px" v-loading="loading">
      <template v-if="tableData?.length">
        <el-checkbox v-model="isAllChecked" @change="handleAllCheck" class="pl-[15px] pb-[10px]">全选</el-checkbox>
        <QuestionCard
          v-for="item in tableData"
          :key="item.id"
          :question="item"
          :showBtn="props.activeName !== 'PERSONAL'"
          :checked-ids="checkedQuestionIds"
          @update:checked-ids="updateCheckedIds"
          :typeOptions="typeOptions"
          @command="handleCardCommand" />
      </template>
      <el-empty v-else class="flex-1 w-full h-full" />
    </div>

    <!-- 分页 -->
    <BasePagination
      v-show="total > 0"
      v-model:page="pagination.pageNumber"
      v-model:limit="pagination.pageSize"
      :total="total"
      @change="() => getQuestionList()" />
    <!-- 添加抽屉组件 -->
    <QuestionDrawer
      v-model:visible="drawerVisible"
      :title="drawerTitle"
      :form-data="currentQuestion"
      :submitting="props.submitting"
      @submit="handleQuestionSubmit"
      @close="handleDrawerClose" />
    <!-- 添加详情弹框组件 -->
    <DetailQuestion v-model:visible="detailVisible" :form-data="currentDetail" :answer-list="currentAnswers" @close="handleDetailClose" />

    <!-- 导出对话框 -->
    <DefaultDialog title="导出" v-model="exportDialog" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="exportFormRef" :model="exportForm" :rules="bankRules" label-position="top">
        <el-form-item label="选择范围" prop="exportType">
          <el-select v-model="exportForm.exportType" placeholder="请选择" clearable style="width: 100%">
            <el-option label="当前题库" :value="1"></el-option>
            <el-option label="当前页" :value="2"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="() => submitExportForm()">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 题库/题目移动对话框 -->
    <DefaultDialog :title="moveDialog.title" v-model="moveDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="moveFormRef" :model="moveQuestionForm" :rules="bankRules" label-position="top">
        <el-tree-select clearable v-model="moveQuestionForm.fileId" :props="propsTree" :data="treeData" check-strictly />
        <!-- <el-form-item label="题库目录" prop="fileId">
          <el-select v-model="moveQuestionForm.fileId" placeholder="请选择" style="width: 100%">
            <el-option v-for="item in treeData" :key="item.id" :label="item.fileName" :value="item.id" />
          </el-select>
        </el-form-item> -->
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="moveCancel">取 消</el-button>
          <el-button type="primary" @click="submitMoveForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <ImportDialog ref="importDialogRef" title="题干导入" :templateObj="templateObj" manual-submit-loading @submit="submitImport"></ImportDialog>
  </div>
</template>

<script setup>
import { ref, watch, reactive, computed } from 'vue';
import QuestionCard from './questionCard.vue';
import QuestionDrawer from './questionDrawer.vue';
import DetailQuestion from './detailQuestion.vue';
import ImportDialog from '@/components/biz/ImportDialog.vue';
import {
  detailQuestionApi,
  importWordApi,
  moveQuestion,
  questionSearchPage,
  deleteQuestionItemApi,
  addQuestionItemApi,
  editQuestionItemApi,
  deleteQuestionItemBatchApi,
} from '@/data/onlineLearningApi/questionMangerApi.js';
import { download, objectToEnum } from '@/utils/utils';
import { ANSWER_QUESTION_TYPE } from '@/views/DataCenter/eventManagement/component/QuestionConfigurationList/config';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getQuestionMaintainersService } from '@/data/onlineLearningApi/questionApi';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { ElMessageBox } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const emits = defineEmits(['newSearchTree']);
const templateObj = ref([
  {
    title: '导入模板（适用于单选题、多选题、判断题）.xlsx',
    url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH81YAbTwcnnWbockt0KFslAChMaDJkdPTsPUyvqM4ahiiRY6TBjMHYqOcg0hxDtHCSfSFEObQhSJCHtWdqJ37AWLtULg8y+9Ylhs7HSdGiWRTWY+kZX4YwI9U/i0AeJuARzhnFq4Q/donHGxBfE2aCXzIeyFgx0DNx5A4S2eENASzcV7BtM2on/LziKuqfBhBDQ==',
  },
  {
    title: '导入模板（适用于案例题）.xlsx',
    url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerEpsdTh2ptdJpjd+uarMXJKjfFiFbevz/ptoTFk6vZFeYeioC72oQaZ8KQ6I7T+rKDhCTfWD8xJzTEKgs20xUf+4/3o/ZwAq7qY4mpr8iLTpOHkUUO5kAg8LS+A5AeXtjAnfb6Fn46LJ+XYKUcnUTtMQ==',
  },
]);
const importDialogRef = ref(null);
const props = defineProps({
  treeDataMove: {
    type: Array,
    default: () => [],
  },
  activeName: {
    type: String,
    default: '',
  },
  bankConfig: {
    type: Array,
    default: () => [],
  },
});
const propsTree = {
  label: 'fileName',
  value: 'id',
  children: 'children',
};
// 用户状态
const pagination = ref({
  pageNumber: 1,
  pageSize: 10,
  // total: 0,
});
const paramsListSearch = ref({});
const bankListIds = ref([]);
const parentFileIdClone = ref('');
const total = ref(0);
const SearchFormRef = ref(null);
const tableData = ref([]);
const exportParams = ref({});
const actionType = ref('add');
const byIdeations = ref([]);
// drawer部分状态
const drawerVisible = ref(false);
const drawerTitle = ref('新增问题');
const currentQuestion = ref({
  questionType: '',
  score: 0,
  description: '',
  questionFile: [],
  parse: '',
  answer: [],
});
// 详情相关状态
const detailVisible = ref(false);
const currentDetail = ref({});
const currentAnswers = ref([]);
const typeOptions = [
  { label: '单选题', value: 'SINGLE' },
  { label: '多选题', value: 'MULTIPLE' },
  { label: '判断题', value: 'JUDGE' },
  { label: '看图/视频答题', value: 'RESOURCE' },
  { label: '案例题', value: 'CASE_STUDY_QUESTION' },
];

const formConfig = ref([
  { label: '问题描述', key: 'description', type: 'input', props: { placeholder: '请输入' } },
  { label: '问题类型', key: 'types', type: 'checkbox', options: objectToEnum(ANSWER_QUESTION_TYPE) },
]);
// 计算是否“全选”
const isAllChecked = computed({
  get() {
    return tableData.value.length > 0 && checkedQuestionIds.value.length === tableData.value.length;
  },
  set(val) {
    if (val) {
      checkedQuestionIds.value = tableData.value.map((item) => ({
        id: item.id,
        // dataType: 'QUESTION',
      }));
    } else {
      checkedQuestionIds.value = [];
    }
  },
});
// 处理全选按钮的change事件
const handleAllCheck = (val) => {
  isAllChecked.value = val;
};
// 导出相关状态
const exportDialog = ref(false);
const exportFormRef = ref(); // 导出表单的引用
const exportForm = ref({
  exportType: 1, // 导出格式，默认Word
});
const bankRules = ref({
  exportType: [{ required: true, message: '导出格式不能为空', trigger: 'change' }],
});

// 导出表单提交
const submitExportForm = async (ids) => {
  if (!ids?.length) await exportFormRef.value?.validate();

  const params = {
    ids: ids,
    activeName: props.activeName,
    exportType: exportForm.value.exportType,
    ...pagination.value,
    // bankId: parentFileIdClone.value,
    bankIds: [...new Set([...bankListIds.value, parentFileIdClone.value])],
    // bankIds: bankListIds.value,
  };
  download('/study/online/questions/exportExcelZip', params);
  // exportDialog.value = false;
};
/** 导出按钮操作 */
const handleExport = () => {
  if (!checkedQuestionIds.value?.length) {
    reset();
    submitExportForm();
    // exportDialog.value = true;
  } else {
    submitExportForm(checkedQuestionIds.value?.map((item) => item?.id ?? '')?.filter(Boolean) ?? []);
  }
};
const handleImport = () => {
  importDialogRef.value.showDialog();
};
// done 由 ImportDialog 的 manual-submit-loading 模式传入，用于接口结束后关闭 loading/弹窗。
const submitImport = async (formData, done) => {
  try {
    formData.append('bankId', parentFileIdClone.value);
    formData.append('storeType', props.activeName);
    const res = await importWordApi(formData);
    if (res.data.code === 200) {
      ElMessage.success('导入成功');
      getQuestionList();
      done?.({ close: true });
    } else {
      done?.({ close: false });
    }
  } catch (error) {
    console.log(error, '题干导入错误');
    done?.({ close: false });
  }
};
// 题干迁移
// 移动对话框相关状态
const treeData = ref([]);
const moveDialog = reactive({
  visible: false,
  title: '',
});
const moveFormRef = ref(null);
const moveQuestionForm = ref({});

// 提交移动表单
const submitMoveForm = () => {
  moveFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        await moveQuestion({ oldBankId: parentFileIdClone.value, newBankId: moveQuestionForm.value.fileId, ids: moveQuestionForm.value.ids });
        ElMessage({
          message: '移动成功',
          type: 'success',
        });
        moveDialog.visible = false;
        getQuestionList();
        checkedQuestionIds.value = [];
      } catch (error) {
        console.error('移动失败:', error);
      }
    }
  });
};
watch(
  () => props.treeDataMove,
  (val) => {
    treeData.value = val;
  },
  { deep: true, immediate: true }
);
const handleMove = (value, data) => {
  if (checkedQuestionIds.value.length === 0) {
    ElMessage({
      message: '请选择要移动的题干',
      type: 'warning',
    });
    return;
  }
  moveQuestionForm.value = {
    ids: checkedQuestionIds.value.length > 0 ? checkedQuestionIds.value.map((item) => item.id) : [data?.id],
  };
  moveDialog.title = '题干迁移';
  moveDialog.visible = true;
};

// 取消操作
const moveCancel = () => {
  moveDialog.visible = false;
  moveQuestionForm.value = {};
};

/** 表单重置 */
const reset = () => {
  exportForm.value = {};
  exportFormRef.value?.resetFields();
};
const cancel = () => {
  exportDialog.value = false;
};

const getIsAction = async () => {
  await getQuestionMaintainersService({ identityId: userIdentity.value.id }).then(({ data: res }) => {
    byIdeations.value = res?.data?.byIdentity ?? [];
  });
};

const getQuestionListSearchFunc = (val) => {
  tableData.value = [];
  pagination.value.pageNumber = 1;
  let paramsSearch = { ...val };
  paramsListSearch.value = paramsSearch;
  emits('newSearchTree', paramsSearch);
};

const getQuestionList = (val) => {
  if (val !== undefined) {
    paramsListSearch.value = { ...val };
  }
  wrapLoading(async () => {
    const params = {
      ...pagination.value,
      ...paramsListSearch.value,
      // bankId: parentFileIdClone.value ?? '',
      bankIds: bankListIds.value,
    };
    await questionSearchPage(params).then((res) => {
      tableData.value = res.data.rows;
      total.value = res.data.total;
    });
  });
};

const handleSearchReset = () => {
  pagination.value = {
    pageNumber: 1,
    pageSize: pagination.value.pageSize,
  };
  paramsListSearch.value = {};
};

const handleAdd = () => {
  actionType.value = 'add';
  currentQuestion.value = {
    questionType: '',
    score: 0,
    description: '',
    questionFile: [],
    parse: '',
    answer: [],
  };
  drawerTitle.value = '新增问题';
  drawerVisible.value = true;
};

// 新增卡片事件处理
const handleCardCommand = async (command, question) => {
  let res = null;
  switch (command) {
    case 'edit':
      actionType.value = 'edit';
      res = await getDetailQuestion(question);
      if (res?.code === 200) {
        currentQuestion.value = res.data;
      }
      drawerVisible.value = true;
      break;

    case 'detail':
      res = await getDetailQuestion(question);
      if (res?.code === 200) {
        currentDetail.value = res.data;
        currentAnswers.value = res.data?.answer || [];
      }
      detailVisible.value = true;
      break;

    case 'delete':
      {
        const params = { id: question.id, bankId: question.bankId };
        handleDelete(params);
      }

      break;
    default:
      console.warn(`未知命令: ${command}`);
  }
};
const getDetailQuestion = async (question) => {
  try {
    const params = {
      id: question.id,
    };
    const res = await detailQuestionApi(params);
    return res.data;
  } catch (error) {
    console.log(error, '详情查询');
  }
};
// 选中的问题ID数组
const checkedQuestionIds = ref([]);

// 更新选中ID数组
const updateCheckedIds = (newIds) => {
  checkedQuestionIds.value = newIds;
};

const handleDrawerClose = () => {
  drawerVisible.value = false;
};
const handleDetailClose = () => {
  detailVisible.value = false;
};

const handleDelete = (row) => {
  if (!row && checkedQuestionIds.value.length === 0) return ElMessage.warning('请选择要删除的问题');
  ElMessageBox.confirm(`确定要删除选中的问题吗？`, '提示', { type: 'warning' }).then(async () => {
    const res = await deleteQuestionItemApi(row);
    if (res.data.code === 200) {
      ElMessage.success('删除成功');
      getQuestionList();
      checkedQuestionIds.value = [];
    }
  });
};
// 批量删除
const handleDeleteBatch = () => {
  if (checkedQuestionIds.value.length === 0) return ElMessage.warning('请选择要删除的问题');
  ElMessageBox.confirm(`确定要删除选中的问题吗？`, '提示', { type: 'warning' }).then(async () => {
    const ids = checkedQuestionIds.value.map((item) => item.id);
    const res = await deleteQuestionItemBatchApi({ oldBankId: parentFileIdClone.value, ids: ids });
    if (res.data.code === 200) {
      ElMessage.success('删除成功');
      getQuestionList();
      checkedQuestionIds.value = [];
    }
  });
};
// 添加提交处理方法
const handleQuestionSubmit = async (formData) => {
  if (actionType.value === 'add') {
    addOrEditQuestion(formData, 'add');
  } else if (actionType.value === 'edit') {
    addOrEditQuestion(formData, 'edit');
  }
  drawerVisible.value = false;
};

const addOrEditQuestion = async (formData, type) => {
  wrapLoading(async () => {
    const files = formData.fileIdList.map((file) => file.id)?.filter(Boolean);
    const params = {
      ...formData,
      bankId: parentFileIdClone.value,
      storeType: props.activeName,
      fileIds: files?.length ? files : null,
    };
    if (type === 'edit') {
      await editQuestionItemApi(params).then(() => {
        getQuestionList();
      });
    } else {
      await addQuestionItemApi(params).then(() => {
        getQuestionList();
      });
    }
  });
};
defineExpose({
  getListInfo: async (id, bankIds, paramsSearch) => {
    if (id) {
      paramsListSearch.value = paramsSearch;
      bankListIds.value = bankIds;
      checkedQuestionIds.value = [];
      parentFileIdClone.value = id;
      await getIsAction();
      getQuestionList(paramsSearch);
    } else {
      paramsListSearch.value = {};
      bankListIds.value = [];
      parentFileIdClone.value = '';
      checkedQuestionIds.value = [];
      byIdeations.value = [];
      tableData.value = [];
      total.value = 0;
    }
  },
});
</script>
