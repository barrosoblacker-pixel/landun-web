<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 紧急联系人 -->
    <el-table v-loading="loading" :data="identityTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" />
      <el-table-column align="center" label="标段号" prop="orgCode" />
      <el-table-column align="center" label="紧急联系人" prop="contactPerson">
        <template #default="{ row }">
          {{ row.contactPerson }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="联系电话" prop="cellphone">
        <template #default="{ row }">
          {{ row.cellphone || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" prop="createTime" />
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="danger" v-if="textType == 'archives'" v-permission="'system:peopleFile_delete'" @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue';
import { queryContactPerson, deleteContactPerson } from '@/data/ManMachineManage/personnelFile';
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const textType = inject('textType');
const personnelId = computed(() => props.fatherPersonnelId);
const identityTable = ref([]);
const loading = ref(false);
const queryContactPersonFunc = () => {
  loading.value = true;
  queryContactPerson({ idNo: personnelId.value }).then((res) => {
    identityTable.value = res.data;

    loading.value = false;
  });
};
const constructionDeleteFunc = (row) => {
  //删除
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteContactPerson({ id: row.id }).then((res) => {
      // holdCertificateTableLoading.value = true;
      ElMessage.success(res.msg);
      queryContactPersonFunc();
    });
  });
};
onMounted(() => {
  queryContactPersonFunc();
});
</script>

<style lang="scss" scoped></style>
