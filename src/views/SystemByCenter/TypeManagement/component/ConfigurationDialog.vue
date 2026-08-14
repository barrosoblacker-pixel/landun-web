<template>
  <DefaultDialog @close="resetForm()" :title="props.actionType" v-model="dialogVisible" destroy-on-close append-to-bod width="820px">
    <div class="h-340px" style="display: flex; flex-direction: column; gap: 8px; overflow: auto">
      <div class="mb-2">
        <el-button type="primary" plain @click="addHandle()" v-permission="'system:equipmentConfiguration:addEdit'">新增</el-button>
        <el-button type="danger" plain @click="handleDeleteBatch" v-permission="'system:equipmentConfiguration:delete'">删除</el-button>
      </div>
      <el-table
        v-loading="tableLoading"
        class="table-container"
        @selection-change="handleSelectionChange"
        border
        :data="tableDataConfiguration"
        style="width: 100%; flex: 1">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="checkItem" label="自检项目" align="center" width="220px">
          <template #default="scope">
            <el-input
              v-if="dialogTypeText !== 'detail'"
              v-model="scope.row.checkItem"
              placeholder="请输入自检项目"
              :disabled="dialogTypeText === 'detail'"
              maxlength="800" />
            <div v-else>{{ scope.row.checkItem }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="checkContent" label="自检内容" align="center">
          <template #default="scope">
            <el-input v-if="dialogTypeText !== 'detail'" v-model="scope.row.checkContent" placeholder="请输入自检内容" maxlength="800" />
            <div v-else>{{ scope.row.checkContent }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="移动" align="center" width="80px">
          <template #default="scope">
            <div class="!flex justify-center" v-if="scope.row.checkItem && scope.row.checkContent" @click="moveUp(scope.row, scope.$index)">
              <img :src="moveUpIcon" alt="上移" style="width: 24px; height: 24px; cursor: pointer" />
            </div>
            <!-- <el-button v-if="scope.row.checkItem && scope.row.checkContent" link type="primary" size="small" @click="moveUp(scope.row, scope.$index)">
              上移~
            </el-button> -->
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <el-button @click="resetForm()" v-permission="'system:equipmentConfiguration:addEdit'">取消</el-button>
      <el-button type="primary" @click="submitForm()" v-permission="'system:equipmentConfiguration:addEdit'">保存</el-button>
    </template>
  </DefaultDialog>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, computed } from 'vue';
import moveUpIcon from '@/assets/images/moveUp.svg?url';
// 抛出事件
const emit = defineEmits(['submit', 'deleteBatch', 'moveUp', 'addHandle']);
const props = defineProps({
  actionType: {
    type: String,
    default: '',
  },
  tableDataConfiguration: {
    type: Array,
    default: () => [],
  },
  tableLoading: {
    type: Boolean,
    default: false,
  },
});
const tableLoading = computed(() => props.tableLoading);
const tableDataConfiguration = computed(() => props.tableDataConfiguration);
const dialogVisible = ref(false);
// 重置表单
const resetForm = () => {
  dialogVisible.value = false;
};
// 打开弹窗
const dialogTypeText = ref('');
const openDialog = (row, dialogType) => {
  dialogTypeText.value = dialogType;
  dialogVisible.value = true;
};
// 新增
const addHandle = () => {
  emit('addHandle');
};
// 提交表单
const submitForm = () => {
  // 校验数据
  if (tableDataConfiguration.value.some((item) => !item.checkItem || !item.checkContent)) {
    ElMessage.warning('请填写完整自检项目和自检内容');
    return;
  }
  // 抛出提交事件
  emit('submit', tableDataConfiguration.value);
};
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 批量删除
// 还要考虑到没有id的情况，比如新增的项
const handleDeleteBatch = () => {
  // 1. 先判断是否有选中项，无选中直接提示
  if (selectionList.value.length === 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }

  // 2. 拆分选中项：有id（需接口删除）和无id（新增未提交，也交由父组件处理）
  const hasIdItems = selectionList.value.filter((item) => item.id); // 有id的项
  const noIdItems = selectionList.value.filter((item) => !item.id); // 无id的新增项

  // 3. 提取需要传递给父组件的核心数据
  const ids = hasIdItems.map((item) => item.id); // 有id项的id数组（供父组件调用接口）
  const noIdDeleteItems = [...noIdItems]; // 无id项的完整对象数组（供父组件处理）

  // 4. 统一抛出事件到父组件，携带两类删除数据
  // 父组件可通过解构接收这两个参数，分别处理接口删除和无id项的逻辑
  emit('deleteBatch', {
    ids, // 需接口删除的id数组
    noIdItems: noIdDeleteItems, // 需处理的无id新增项数组
  });
};
// 上移 抛出上移事件
const moveUp = (row, index) => {
  if (index === 0) {
    ElMessage.warning('已到顶部，无法上移');
    return;
  }
  // 先创建当前表格数据的副本（避免直接修改 computed 数据）
  const newTableData = [...tableDataConfiguration.value];

  // 3. 交换当前行与上一行的数据（实现上移动效）
  // 方式1：解构赋值交换（简洁优雅，无临时变量）
  [newTableData[index], newTableData[index - 1]] = [newTableData[index - 1], newTableData[index]];
  // 1. 接收子组件传递的交换后数组，遍历重排sort字段
  const updatedTableData = newTableData.map((item, index) => {
    return {
      ...item, // 保留原有字段数据
      sort: index + 1, // 重新赋值sort，索引从0开始，sort从1开始递增
    };
  });

  emit('moveUp', updatedTableData);
};

defineExpose({
  openDialog,
  resetForm,
  submitForm,
});
</script>

<style lang="scss" scoped>
// 给父容器添加自定义类名，提高选择器权重 表格底部边框
.table-container :deep(.el-table__inner-wrapper:before) {
  height: 1px;
  background-color: #e4e7ed !important;
}
</style>
