<template>
  <div class="">
    <!-- 风险辨识库导入 -->
    <DefaultDialog :title="'风险辨识库导入'" v-model="dialogVisible" destroy-on-close height="55vh" append-to-body width="50vw" @close="dialogClosed">
      <div class="dialogCOntent">
        <div class="flex gap-2 mb-2">
          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="单位工程">
              <el-select style="width: 210px" v-model="searchForm.unitLikeId" placeholder="请选择" @change="updateUnit" clearable>
                <el-option v-for="item in unitOpts" :key="item.id" :label="item.name" :value="item.id"> </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="分部工程">
              <el-select style="width: 210px" v-model="searchForm.branchLikeId" placeholder="请选择" @change="updateBranch" clearable>
                <el-option v-for="item in branchOpts" :key="item.id" :label="item.name" :value="item.id"> </el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="分项工程">
              <el-select style="width: 210px" v-model="searchForm.itemLikeId" placeholder="请选择" @change="updateItem" clearable>
                <el-option v-for="item in itemOpts" :key="item.id" :label="item.name" :value="item.id"> </el-option>
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        <el-table height="600" ref="tableRef" :data="dataList" @selection-change="handleSelectionChange" row-key="id" class="w-full">
          <el-table-column type="selection" :selectable="selectable" width="55" />
          <el-table-column fixed align="center" label="风险代码" prop="code" show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.code ? row.code : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column align="center" label="风险名称" prop="name" show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.name ? row.name : '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column align="center" label="风险点" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row?.point ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="风险等级" show-overflow-tooltip>
            <template #default="{ row }">
              <span :style="{ color: getLevelInfo(row?.level)?.bgColor || '' }">{{ getLevelInfo(row?.level)?.label || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column align="center" label="可能导致的事故类型" width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row?.accidentTypeName ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="管控措施" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row?.measure ?? '-' }}
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { getLevelInfo } from '../../constants';
import { findTreeNodeById, findPathById } from '../../tool';
import { getRiskUnitList } from '@/data/riskSource/module/unitDivision';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getRiskListService } from '@/data/riskSource';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const emit = defineEmits(['refreshData']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
let sectionInfo = getCurOrgAndProjectId(2);
let curRows = ref([]);
let curSource = null;
function showDialog(rows, source) {
  curSource = source;
  curRows.value = rows || [];
  sectionInfo = getCurOrgAndProjectId(2);
  dialogVisible.value = true;
  getUnitOpts();
  getDataList();
}
const searchForm = ref({});
// 单位
const unitOpts = ref([]);
// 获取单位工程
function getUnitOpts() {
  let { orgId } = sectionInfo;
  getRiskUnitList({ orgIds: [orgId] }).then((res) => {
    unitOpts.value = res.data?.data || [];
  });
}
function updateUnit(val) {
  let { unitLikeId } = searchForm.value;
  searchForm.value = { unitLikeId };
  branchOpts.value = [];
  itemOpts.value = [];
  let res = findTreeNodeById(unitOpts.value, val, 'id', 'childrenList');
  branchOpts.value = res?.childrenList || [];
  getDataList();
}
// 分部工程
const branchOpts = ref([]);
function updateBranch() {
  let { unitLikeId, branchLikeId } = searchForm.value;
  searchForm.value = { unitLikeId, branchLikeId };
  itemOpts.value = [];
  let res = findTreeNodeById(unitOpts.value, branchLikeId, 'id', 'childrenList');
  itemOpts.value = res?.childrenList || [];
  getDataList();
}
// 分项
const itemOpts = ref([]);
function updateItem() {
  getDataList();
}
const tableRef = ref(null);
// 风险列表
const dataList = ref([]);
function getDataList() {
  // 风险辨识库导入
  getRiskList();
}
// 获取风险库列表
function getRiskList() {
  let { orgId } = sectionInfo;
  getRiskListService({ orgIds: [orgId], ...searchForm.value }).then((res) => {
    //较大风险上报/动态辨识
    let arr = (res.data?.data || []).filter((i) => ['IMPORTANT', 'MORE'].includes(i.level));
    dataList.value = curSource == 'dynamic' ? res.data?.data || [] : arr;
    nextTick(() => {
      selectionList.value.forEach((row) => {
        tableRef.value.toggleRowSelection(row, true);
      });
    });
  });
}
// 可选行
function selectable(row) {
  //已选过的无法再选
  let res = curRows.value.some((i) => i.code == row.code && i.point == row.point && i.unitId == row.unitId);
  return !res;
}
// 行选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 弹窗关闭
function dialogClosed() {
  selectionList.value = [];
  dataList.value = [];
  branchOpts.value = [];
  itemOpts.value = [];
  unitOpts.value = [];
  searchForm.value = {};
  dialogVisible.value = false;
}
function submitForm() {
  if (!selectionList.value.length) {
    ElMessage.warning('至少选择一条数据!');
    return;
  }
  submitLoading.value = true;
  ElMessage.success('操作成功!');
  dialogVisible.value = false;
  submitLoading.value = false;
  let arr = selectionList.value.map((item) => {
    delete item.id;
    let { path } = findPathById(unitOpts.value, item?.unitId, 'childrenList');
    return { ...item, pathName: path };
  });
  emit('refreshData', arr, 'add');
}

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.custom-delete-icon {
  color: #ff4c4c;
  width: 20px;
  height: 20px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.custom-delete-icon.is-disabled {
  color: #fababa; /* 禁用时的颜色 */
  cursor: not-allowed;
  pointer-events: none; /* 禁止点击 */
}
.dialogContent {
  min-height: 33vh;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
  &_row {
    display: flex;
    align-items: center;
    &_left {
      flex: 1;
    }
    &_right {
      width: 15%;
      display: flex;
      justify-content: center;
      cursor: pointer;
    }
  }
}
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border: 2px dashed #3a98ef;
  border-radius: 4px;
  cursor: pointer;
  .btn {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3a98ef;
  }
}
</style>
