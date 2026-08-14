<template>
  <div class="departPosition">
    <DrawerDialog
      v-model="drawerVisible"
      size="85%"
      :header-class="'myDrawer'"
      style="overflow-x: hidden"
      :show-close="false"
      append-to-body
      destroy-on-close>
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
        <div class="m-auto m-r-10" v-permission="'dutyCheck:edit'">
          <el-button v-show="!isEdit" type="primary" @click="isEdit = true">编辑</el-button>
          <el-button v-show="isEdit" type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
      <div class="formContent">
        <el-table
          :default-sort="{ prop: 'score', order: 'descending' }"
          :data="tableList"
          v-loading="loading"
          @sort-change="sortChange"
          row-key="id"
          class="w-full table-rest">
          <el-table-column align="center" label="序号" width="55" type="index" fixed />
          <el-table-column align="center" v-if="getTitleType('projectName')" label="项目名称" prop="projectName" width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.managerRosterVO.projectName || '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" v-if="getTitleType('bidSectionName')" label="标段号" prop="orgCode" width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.managerRosterVO.orgCode || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="name" label="姓名" min-width="150" align="center">
            <template #default="{ row }">
              <span>{{ row.managerRosterVO.name || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="departmentName" label="部门" min-width="150" align="center">
            <template #default="{ row }">
              <span>{{ row.managerRosterVO.departmentName || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="postName" label="岗位" min-width="180" align="center">
            <template #default="{ row }">
              <span>{{ row.managerRosterVO.postName || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="联系方式" min-width="180" align="center">
            <template #default="{ row }">
              <span>{{ row.managerRosterVO.phone || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="成绩" sortable="custom" align="center" min-width="180">
            <!-- <template #default="{ row, $index }"> -->
            <template #default="{ row, $index }">
              <!-- <el-form-item :prop="'checks.' + $index + '.results'" :rules="rules.results" label-width="0"> -->
              <span v-if="!isEdit">{{ row.score }}</span>
              <el-input v-else type="number" @input="(val) => scoreInput(val, row, $index)" v-model="row.score" placeholder="请输入" />
              <p class="score-tips" v-show="row.isNoValidate === true">请输入最多两位小数的数字</p>
              <!-- </el-form-item> -->
            </template>
          </el-table-column>
        </el-table>
        <BasePagination
          @change="() => getDataList()"
          v-show="total > 0"
          v-model:page="paginationParams.pageNumber"
          v-model:limit="paginationParams.pageSize"
          :total="total">
        </BasePagination>
      </div>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { debounce } from 'lodash';
import { responsibilityAssessmentScoreInfo, responsibilityAssessmentUpdateScore } from '@/data/responsibilitySystem/index';
// import { load } from '@amap/amap-jsapi-loader';
import { SORT } from '../constants';

const emit = defineEmits(['refreshData']);

const isEdit = ref(false);
const rowData = ref(null);
const loading = ref(false);
const total = ref(0);
const searchParams = ref({ sort: 'DESC' });
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
// 被修改的成绩数据
const managerRosterMumsMap = ref({});
const managerRosterMums = ref([]); // {managerId: '', score: 0}
// 排序
function sortChange(data) {
  console.log('sortChange data ===>', data);
  if (!data.order) {
    return;
  }
  // TODO 待接口确定字段
  searchParams.value.sort = SORT[data.order];
  getDataList();
}
// 获取数据详情
const getDataList = () => {
  loading.value = true;
  responsibilityAssessmentScoreInfo({
    ...searchParams.value,
    ...paginationParams.value,
    id: rowData.value.id,
    orgId: rowData.value.orgId,
  })
    .then((res) => {
      // console.log('responsibilityAssessmentScoreInfo res ===>', res);
      tableList.value = (res.data?.managerRosterMumTableDataInfo?.rows || []).map((item) => {
        let key = item.managerRosterVO.id;
        if (managerRosterMumsMap.value[key]) {
          // 如果成绩被编辑过 且通过校验 则直接赋值新成绩
          item.score = managerRosterMumsMap.value[key];
        }
        return item;
      });
      total.value = res.data?.managerRosterMumTableDataInfo?.total;
    })
    .finally(() => {
      loading.value = false;
    });
};

// 成绩修改
const scoreInput = debounce((value, row, index) => {
  // console.log('scoreInput value ===>', value);
  // console.log('scoreInput row ===>', row);
  let key = row.managerRosterVO.id;
  let isNoValidate = !validateSore(value);
  tableList.value[index].isNoValidate = isNoValidate;
  if (isNoValidate) {
    // 不符合校验规则的的数据 会直接删除
    delete managerRosterMumsMap.value[key];
  } else {
    managerRosterMumsMap.value[key] = value;
  }
  // console.log('scoreInput managerRosterMumsMap ===>', managerRosterMumsMap.value);
}, 300);
// 数字最多两位小数验证
const validateSore = (value) => {
  const regex = /^\d+(\.\d{1,2})?$/;
  return regex.test(value);
};
// 保存
const handleSave = async () => {
  // 当前列表数据 不能有校验位通过的成绩
  let canSubmit = true;
  tableList.value.map((item) => {
    if (item.isNoValidate) {
      canSubmit = false;
    }
  });
  if (!canSubmit) return;
  // 组装请求的成绩数据
  managerRosterMums.value = [];
  Object.keys(managerRosterMumsMap.value).forEach((key) => {
    managerRosterMums.value.push({
      managerId: key,
      score: managerRosterMumsMap.value[key],
    });
  });
  if (!managerRosterMums.value.length) {
    ElMessage.warning('请编辑成绩后保存！');
    return;
  }
  try {
    loading.value = true;

    const params = {
      id: rowData.value.id,
      managerRosterMums: managerRosterMums.value,
    };
    // console.log('handleSave params ===>', params);
    const res = await responsibilityAssessmentUpdateScore(params);
    if (res.code === 200) {
      ElMessage.success('提交成功');
      managerRosterMumsMap.value = {};
      managerRosterMums.value = [];
      isEdit.value = false;
      getDataList();
      emit('refreshData');
      // dialogClosed();
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
// drawer-开关
const drawerVisible = ref(false);
function showDrawer(row) {
  rowData.value = row;
  getDataList();
  drawerVisible.value = true;
}
// drawer-关闭
function dialogClosed() {
  tableList.value = [];
  managerRosterMumsMap.value = {};
  managerRosterMums.value = [];
  isEdit.value = false;
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped lang="scss">
.score-tips {
  color: #f56c6c;
  font-size: 12px;
  text-align: left;
}
.table-rest {
  height: calc(100vh - 300px);
}
</style>
