<template>
  <div class="w-full h-full flex-1 flex flex-col overflow-hidden pb-12px">
    <div class="mb-10px">
      <el-button v-if="dataStatus != 'PUBLISHED'" type="primary" @click="() => handleChangeQuestion('add')">新增题干</el-button>
      <el-button v-if="dataStatus != 'PUBLISHED'" type="primary" plain @click="handleChangeBank">题库选择</el-button>
      <el-button v-if="dataStatus != 'PUBLISHED'" type="primary" plain @click="handleQuestionImport">试题导入</el-button>
      <el-button v-if="dataStatus != 'PUBLISHED'" type="danger" :disabled="selectionList.length == 0" plain @click="delRows">批量删除</el-button>
      <span class="text-[#919191] text-[13px] ml-10px">{{
        `单选题共${Statistic?.singleNum ?? 0}题,多选题${Statistic.multipleNum ?? 0}题, 判断题${Statistic.judgeNum ?? 0}题; `
      }}</span>
    </div>
    <el-table @selection-change="handleSelectionChange" height="520" :data="questionList" v-loading="loading">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column type="index" align="center" label="序号" width="60" />
      <el-table-column prop="describetion" label="题干" align="center">
        <template #default="{ row }">
          <el-tooltip :content="row.title ?? ''" placement="top">
            <span class="truncate px-24px">{{ row.title ?? '-' }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column prop="questionType" label="类型" align="center">
        <template #default="{ row }">
          {{ QUESTION_CONFIG_TYPE[row.type] ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="180" fixed="right">
        <template #default="{ row }">
          <el-button v-show="dataStatus != 'PUBLISHED'" type="primary" link @click="() => handleChangeQuestion('edit', row)">编辑</el-button>
          <el-button type="primary" link @click="() => handleGetDetail(row)">详情</el-button>
          <el-button v-show="dataStatus != 'PUBLISHED'" type="danger" link @click="() => handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNumber"
      v-model:limit="queryParams.pageSize"
      @change="() => getQuestionList()" />
    <ChangeQuestion ref="ChangeQuestionRef" @init="getQuestionList" :id="props.id" :is-case="false" />
    <DetailQuestion ref="DetailQuestionRef" />
    <Import ref="importDialogRef" title="试题导入" :templateObj="templateObj" @submit="submitImport" />
    <QuestionBankSelection ref="QuestionBankSelectionRef" :ModuleType="'自主学习'" @getDataList="handleAfterBankSelection" />
  </div>
</template>
<script setup>
import QuestionBankSelection from '../../../eventManagement/component/QuestionBankSelection.vue';
import { importTestQuestionApi, delTestQuestionApi, getTestQuestionApi, staticTestQuestionApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import ChangeQuestion from './questionAction.vue';
import DetailQuestion from './questionDetail.vue';
import { QUESTION_CONFIG_TYPE } from '../../constants';
import { onMounted, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import Import from '@/components/biz/ImportDialog.vue';
const ChangeQuestionRef = ref(null);
const DetailQuestionRef = ref(null);
const importDialogRef = ref(null);
const { loading, wrapLoading } = useLoading();
const total = ref(0);
const queryParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const questionList = ref([]);
const Statistic = ref({});
const props = defineProps({
  id: {
    type: String,
    default: '',
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
// const emits = defineEmits(['init']);
const handleChangeQuestion = (type, row) => {
  ChangeQuestionRef.value?.open(type, row);
};

const getQuestionList = () => {
  wrapLoading(async () => {
    await getTestQuestionApi({ ...queryParams.value, courseId: props.id }).then((res) => {
      total.value = res.data?.total;
      questionList.value = res.data?.rows ?? [];
      getStaticInfo();
    });
  });
};
function getStaticInfo() {
  staticTestQuestionApi({ courseId: props.id }).then((res) => {
    Statistic.value = res?.data || {};
  });
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 导入的方法
const submitImport = async (formData) => {
  wrapLoading(async () => {
    formData.append('courseId', props.id);
    await importTestQuestionApi(formData).then(() => {
      getQuestionList();
    });
  });
};
const handleGetDetail = (row) => {
  DetailQuestionRef.value?.open(row);
};

const handleQuestionImport = () => {
  importDialogRef.value?.showDialog();
};

const handleDelete = (row) => {
  ElMessageBox.confirm('是否确认删除该题目?', '提示', { type: 'warning' }).then(async () => {
    wrapLoading(async () => {
      await delTestQuestionApi([row.id]).then(() => {
        ElMessage.success('删除成功');
        getQuestionList();
      });
    });
  });
};

// 导入
const templateObj = ref({
  title: '试题导入模板.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH81YAbTwcnnWbockt0KFslAChMaDJkdPTsPUyvqM4ahiiRY6TBjMHYqOcg0hxDtHCSfSFEObQhSJCHtWdqJ37AWLtULg8y+9Ylhs7HSdGiWRTWY+kZX4YwI9U/i0AeJuARzhnFq4Q/donHGxBfE2aCXzIeyFgx0DNx5A4S2eENASzcV7BtM2on/LziKuqfBhBDQ==',
});
//批量删除
function delRows() {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    let ids = selectionList.value.map((i) => i.id);
    await delTestQuestionApi(ids).then(() => {
      getQuestionList();
      ElMessage.success('操作成功!');
    });
  });
}
const QuestionBankSelectionRef = ref(null);
// 题库选择按钮事件
const handleChangeBank = () => {
  QuestionBankSelectionRef.value?.open(props.id);
};
// 题库选择完成后
const handleAfterBankSelection = () => {
  getQuestionList();
};
onMounted(() => {
  getQuestionList();
});
</script>
