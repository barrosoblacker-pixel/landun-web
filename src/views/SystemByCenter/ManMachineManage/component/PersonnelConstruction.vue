<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!--施工队伍/班组信息 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="handleDrawerVisible('add')" v-if="constructionTable.length == 0">新增</el-button>
    </div>
    <el-table v-loading="loading" :data="constructionTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="施工队伍" prop="constructionName">
        <template #default="{ row }">
          <span class="truncate">{{ row.constructionName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="施工班组" prop="teamName">
        <template #default="{ row }">
          <span class="truncate">{{ row.teamName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="作业工种" prop="occupationName">
        <template #default="{ row }">
          <span class="truncate">{{ row.occupationName ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="textType == 'details'" v-if="textType != 'archives'" @click="handleDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="handleDrawerVisible('details', row)">详情</el-button>
          <el-button link type="danger" v-if="textType == 'archives'" v-permission="'system:peopleFile_delete'" @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
          <el-button v-else link type="danger" :disabled="textType == 'details'" @click="constructionDeleteFunc(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-if="textType != 'archives'"
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total"
      @change="() => constructionTableFunc()">
    </BasePagination>

    <!-- 新增 编辑 详情  -->
    <PersonnelConstructionDialog ref="dialogRef" :personnelId="personnelId" @success="constructionTableFunc" />
  </div>
</template>

<script setup>
import { getContractionTeamList, deleteContractionTeam } from '@/data/ManMachineManage/PersonnelManagementPage';
import PersonnelConstructionDialog from './PersonnelConstructionDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { getTeam } from '@/data/ManMachineManage/personnelFile';
import { ref, onMounted, computed, inject } from 'vue';
const loading = ref(false);
const personnelId = computed(() => props.fatherPersonnelId);
const textType = inject('textType');
const dialogRef = ref(null);
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const total = ref(10);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
  personId: personnelId.value,
  historical: 0,
});
const constructionTable = ref([]);
const handleDrawerVisible = (type, row) => {
  dialogRef.value.handleDrawerVisible(type, row);
};

const constructionTableFunc = () => {
  loading.value = true;
  //获取列表
  getContractionTeamList(exportParams.value).then((res) => {
    total.value = res.data.total;
    constructionTable.value = res.data.rows;
    loading.value = false;
  });
};
const constructionDeleteFunc = (row) => {
  //删除
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteContractionTeam(row.id).then((res) => {
      loading.value = true;
      ElMessage.success(res.msg);
      if (textType.value == 'archives') {
        // 此时personnelId就是身份证号码 来源是 人员档案
        getTeamFun();
      } else {
        if (personnelId.value) {
          constructionTableFunc();
        }
      }
    });
  });
};
// 人员档案的接口
const getTeamFun = () => {
  loading.value = true;
  getTeam({
    idNo: personnelId.value,
  }).then((res) => {
    total.value = 0;
    constructionTable.value = res.data;
    loading.value = false;
  });
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    getTeamFun();
  } else {
    if (personnelId.value) {
      // debugger;
      // personnelId.value = props.fatherPersonnelId; //编辑传过来的人员id
      constructionTableFunc();
      // console.log(personnelId.value, '人员施工班组');
    }
  }
});
</script>

<style lang="scss" scoped>
.el-overlay .el-overlay-dialog .jd-custom-dialog .jd-custom-dialog-footer {
  padding: 0;
}
</style>
