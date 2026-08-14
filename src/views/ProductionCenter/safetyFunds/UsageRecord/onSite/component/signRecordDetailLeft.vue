<template>
  <div class="h-[100%] w-full" v-loading="loading">
    <el-table :data="tableData">
      <el-table-column width="80" align="center">
        <template #header>
          <div class="flex items-center justify-center">
            <span class="ml-2">序号</span>
          </div>
        </template>
        <template #default="{ $index }">
          <div class="flex items-center justify-center">
            <span class="ml-2">{{ $index + 1 }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="子目分类" width="200" align="center" prop="categoryId">
        <template #default="{ row }">
          <span class="ml-2">{{ row.categoryName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="子目类型" width="200" align="center" prop="parentId">
        <template #default="{ row }">
          <span class="ml-2">{{ row.typeName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="子目名称" width="200" align="center" prop="directoryId">
        <template #default="{ row }">
          <span class="ml-2">{{ row.directoryName }}</span>
        </template>
      </el-table-column>
      <!-- 自动带入 -->
      <el-table-column label="单位" width="80" align="center" prop="units" />
      <el-table-column label="投入日期" width="200" align="center" prop="inputTime">
        <template #default="{ row }">
          <span class="ml-2">{{ row.inputTime }}</span>
        </template>
      </el-table-column>
      <el-table-column label="位置/用途" align="center" prop="location">
        <template #default="{ row }">
          <span class="ml-2">{{ row.location }}</span>
        </template>
      </el-table-column>
      <el-table-column label="图片" width="80" align="center" prop="files">
        <template #default="{ row, $index }">
          <!--  仅支持上传jpg/jpeg/png，多张 -->
          <div @click="dialogVoucherVisibleFunc(row, $index)" class="w-[100%] h-[100%] text-[#3F97F8] cursor-pointer">
            {{ row.files.length || 0 }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="投入数量" width="110" align="center" prop="amount">
        <template #default="{ row }">
          <span class="ml-2">{{ row.amount }}</span>
        </template>
      </el-table-column>
    </el-table>
    <!-- 图片弹窗 -->
    <ImgDialog ref="imgDialogRef" :imgType="'detail'" @dialogClosed="imgDialogClosed" />
  </div>
</template>

<script setup>
import ImgDialog from '../../../component/imgDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { siteEndorseGetDetail } from '@/data/safetyFunds/onSitePage';
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const props = defineProps({
  // 现场签认（左侧）
  inspectRecordId: {
    type: String,
    default: '',
  },
});
// 当前操作行数据的下标
const currentRowIndex = ref(0);
const imgDialogRef = ref(null);
const dialogVoucherVisibleFunc = (row, index) => {
  currentRowIndex.value = index;
  imgDialogRef.value.dialogVoucherVisibleFunc(row.files || []);
};
// 图片弹窗关闭后 赋值
const imgDialogClosed = async (voucherFileList) => {
  tableData.value[currentRowIndex.value].files = voucherFileList;
};

// 表格数据
const tableData = ref([]);

// 查询现场签认详情
const siteEndorseGetDetailFunc = async () => {
  const res = await siteEndorseGetDetail({
    id: dialogTypeId.value,
    identityId: userIdentity.value.id,
  });

  // 处理详情数据，确保有对应的名称字段
  tableData.value = res.data.map((item) => {
    return {
      // ...rowTemplateData.value,
      ...item,
      isChecked: false, // 添加选中状态
      // 确保有名称字段用于显示
      categoryName: item.categoryName || '',
      typeName: item.typeName || '',
      directoryName: item.directoryName || '',
      // 确保files字段始终是数组
      files: item.files || [],
      // 为每行添加独立的选项列表
      categoryOptions: [],
      typeOptions: [],
      directoryOptions: [],
    };
  });
};

// 打开弹窗
const dialogTypeId = ref('');
const handleDrawerVisible = async () => {
  dialogTypeId.value = props.inspectRecordId;
  await wrapLoading(async () => {
    // 查询现场签认详情
    await siteEndorseGetDetailFunc();
  });
};
onMounted(() => {
  handleDrawerVisible();
});
</script>

<style lang="scss" scoped></style>
