<template>
  <div class="studyPersonal">
    <DrawerDialog
      :show-close="false"
      :model-value="drawerVisible"
      direction="rtl"
      size="85%"
      close-on-click-modal
      append-to-body
      destroy-on-close
      @close="dialogClosed">
      <template #header>
        <!-- <div class="title">{{ titleMap[drawerType] }}</div> -->
        <div style="display: flex; justify-content: space-between">
          <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
            <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
            <div style="color: #027efa">{{ '返回' }}</div>
          </div>
          <div style="font-weight: 600">课程学习人数</div>
          <div></div>
        </div>
      </template>
      <div class="w-full h-full overflow-hidden flex flex-col">
        <el-table :data="tableList" v-loading="loading" style="flex: 1" row-key="id" class="w-full">
          <el-table-column align="center" label="序号" width="55" type="index" fixed />
          <el-table-column align="center" label="姓名" prop="typeName" width="200">
            <template #default="{ row }">
              {{ row.name ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="部门/施工队伍" prop="politicalStatus" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.departmentName ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="岗位/施工班组" prop="name" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.postName ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="已获得学时" prop="code" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.credit || '-' }}
            </template>
          </el-table-column>
          <el-table-column align="center" label="最近一次学习时间" prop="entryDate" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.recentlyDate || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="课程测试详情" fixed="right" align="center" width="200">
            <template #default="{ row }">
              <div class="flex items-center justify-center">
                <el-button type="primary" link @click="showTestDialog(row)"> 查看 </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        <BasePagination
          @change="() => getStudyPersonal()"
          v-model:page="paginationParams.pageNumber"
          v-model:limit="paginationParams.pageSize"
          :total="total">
        </BasePagination>
      </div>
    </DrawerDialog>
    <!-- 测试答题记录 -->
    <AnswerList ref="AnswerListRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import { ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { getStudyPersonalApi } from '@/data/onlineLearningApi/studyDataConfigApi';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { storeToRefs } from 'pinia';
import AnswerList from './AnswerList.vue';
const { userIdentity } = storeToRefs(useUserStore());
const submitLoading = ref(false);
const loading = ref(false);
const total = ref(0);
const tableList = ref([]);
//drawer-开关
const drawerVisible = ref(false);
let dataId = null;
function showDrawer(row) {
  drawerVisible.value = true;
  dataId = row.id || null;
  getStudyPersonal();
}
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 获取学习人数
async function getStudyPersonal() {
  loading.value = true;
  getStudyPersonalApi({ courseId: dataId, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows || [];
      total.value = res.data.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
}
//课程测试详情
const AnswerListRef = ref(null);
function showTestDialog(row) {
  AnswerListRef.value?.getDetail(row.id ?? '', userIdentity.value?.id ?? '', 'autoStudy');
}
// drawer-关闭
function dialogClosed() {
  submitLoading.value = false;
  paginationParams.value = { pageNumber: 1, pageSize: 10 };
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
.identificationResults {
  width: 100%;
  height: 150px;
  background: #fafafa;
  border-radius: 3%;
  border: 1px dashed #cdd0d6;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: auto;
}
.frontPictureImg :hover {
  background-color: #000000;
}

:deep(.document_upload) {
  width: 100%;
  .upload-file {
    flex: 1;
  }
  .el-upload {
    width: 100% !important;
  }
}
</style>
