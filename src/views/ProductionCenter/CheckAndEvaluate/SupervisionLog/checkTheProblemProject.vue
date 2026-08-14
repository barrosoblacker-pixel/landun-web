<template>
  <!-- 检查问题组件 -->
  <el-table :data="checkQuestionTable" style="padding: 0 0 15px" row-key="id" class="w-full">
    <el-table-column align="center" label="序号" width="55" type="index" fixed />
    <el-table-column align="center" label="检查日期" prop="inspectionDate" />
    <el-table-column align="center" label="问题描述" prop="problemDescription" width="440" show-overflow-tooltip />
    <el-table-column align="center" label="是否属于隐患" prop="hiddenDangerIssue">
      <template #default="{ row }">
        <p v-if="row.hiddenDangerIssue !== '1'">{{ row.hiddenDangerIssue === '1' ? '是' : '否' }}</p>
        <p v-if="row.hiddenDangerIssue === '1'">{{ row.selectHazardCategory === '0' ? '一般事故隐患' : '重大事故隐患' }}</p>
      </template>
    </el-table-column>
    <el-table-column align="center" label="整改类型" prop="rectificationType">
      <template #default="{ row }">
        <p>{{ rectificationTypeEnum[row.rectificationType] || '-' }}</p>
      </template>
    </el-table-column>

    <el-table-column align="center" label="整改截止日期" prop="deadlineRectification" />
    <el-table-column label="操作" fixed="right" align="center" min-width="100">
      <template #default="{ row }">
        <el-button link type="primary" @click="questionDetail(row)">详情</el-button>
      </template>
    </el-table-column>
  </el-table>
  <div class="flex justify-end w-full">
    <BasePagination
      @change="() => getTableList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
  </div>

  <detailDrawerBank ref="detailDrawerBankRef" :customModule="'QUESTIONBANK'"></detailDrawerBank>
</template>

<script setup>
import detailDrawerBank from '../../CheckAndEvaluate/checkQuestion/components/detailDrawerBank.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { getQuestionList } from '@/data/checkQuestion/checkQuestion';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ref } from 'vue';
import dayjs from 'dayjs';
import { rectificationTypeEnum } from '@/enums/global';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const { sectionId } = storeToRefs(sectionStore); //下拉的标段id
const { userIdentity } = storeToRefs(useUserStore());
const { projectId } = userIdentity.value;
const checkQuestionTable = ref([]);
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 查询列表
const getTableList = async (createTime) => {
  try {
    // loading.value = true;
    const params = {
      ...paginationParams.value,
      createDate: dayjs(createTime).format('YYYY-MM-DD'),
      orgIds: [sectionId.value],
      projectId: projectId,
      // buttonType: 'PROBLEM_BASE',
    };
    const res = await getQuestionList(params);

    if (res.code === 200) {
      const list = res?.rows ?? [];
      checkQuestionTable.value = list;
      total.value = res?.total ?? 0;
    }
  } catch (error) {
    console.log(error, '查询列表错误');
  } finally {
    // loading.value = false;
  }
};
const questionList = (createTime) => {
  getTableList(createTime);
};
// 详情逻辑
const detailDrawerBankRef = ref(null);
const questionDetail = (row) => {
  detailDrawerBankRef.value.open(row);
};
defineExpose({
  questionList,
});
</script>

<style lang="scss" scoped></style>
