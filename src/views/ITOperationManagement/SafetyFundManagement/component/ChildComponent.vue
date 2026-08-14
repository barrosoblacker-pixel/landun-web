<template>
  <div class="flex flex-col h-full w-full">
    <div class="flex pb-4 justify-between">
      <div>
        <el-button :icon="Fa6SolidReply" @click="goBack" type="primary">返回</el-button>
        <el-button type="primary" plain v-permission="'system:safetyFundManagement:child'" @click="addType(null)">新增类型</el-button>
        <!-- <el-button type="primary" plain v-permission="'system:safetyFundManagement:childImport'" @click="batchImport">批量导入</el-button> -->
      </div>
      <el-input
        @change="getList"
        class="search-input"
        v-model="searchName"
        clearable
        maxlength="50"
        style="width: 300px"
        placeholder="子目编码/子目名称">
        <template #prefix>
          <el-icon class="cursor-pointer el-input__icon" @click="getList"><search /></el-icon>
        </template>
      </el-input>
    </div>
    <el-table
      ref="tableRef"
      class="flex-1"
      :data="tableData"
      lazy
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading">
      <el-table-column label-class-name="tableHead" class="name" label="子目编码" key="code" prop="code" min-width="150" fixed />
      <el-table-column label-class-name="tableHead" label="子目名称" min-width="250" key="name" prop="name" show-overflow-tooltip>
        <template #default="{ row }">
          <el-text>{{ row.name }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="单位" min-width="150" align="center" key="units" prop="units">
        <template #default="{ row }">
          <el-text>{{ row.units }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" key="createTime" prop="createTime" min-width="170" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy ? row?.createBy.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" key="createTime" prop="createTime" min-width="170" show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:safetyFundManagement:childAdd'">
            <el-button link type="primary" :disabled="!row.level" @click="addType(row)">新增</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:safetyFundManagement:childEdit'">
            <el-button link type="primary" @click="handleDetails(row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:safetyFundManagement:childDelete'">
            <el-button link @click="handleDelete(row)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="title" @close="handleClose" v-model="visible" ref="dialogRef" width="35%">
      <div v-loading="addLoading" class="loading">
        <el-form ref="formRef" :model="form" label-position="top">
          <el-form-item label="子目编码" prop="code" :rules="[{ required: true, message: '请输入子目名称' }]">
            <el-input maxlength="50" show-word-limit clearable v-model="form.code" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="子目名称" prop="name" :rules="[{ required: true, message: '请输入子目名称' }]">
            <el-input maxlength="50" show-word-limit clearable v-model="form.name" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="单位" prop="units" :rules="[{ required: true, message: '请输入单位' }]">
            <el-input maxlength="50" show-word-limit clearable v-model="form.units" placeholder="请输入" :rows="5" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer v-if="!addLoading">
        <div class="dialog-footer">
          <el-button @click="resetForm">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import Fa6SolidReply from '~icons/fa6-solid/reply';
import { ref, onMounted, watch, reactive } from 'vue';
import { Search } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { addSafetyFundList, queryList, deleteSafetyFundList, safetyFundListDetail, updateSafetyFundList } from '@/data/safetyFundList/safetyFundList';
import WithPermission from '@/components/base/WithPermission.vue';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateLoading } = useLoading();
const emit = defineEmits(['goBack']);
const props = defineProps({
  currentNode: {
    type: Object,
    default: () => ({}),
  },
  parentValue: {
    type: Object,
    default: () => ({}),
  },
});
const tableData = ref([]);
const searchName = ref('');
const visible = ref(false);
const formRef = ref();
const form = reactive({
  provincial: '',
  parentId: '',
  code: '',
  name: '',
  units: '',
});
const title = ref('');
const queryId = ref('');
const tableRef = ref();

const handleDelete = async (row) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (row?.children && row?.children?.length > 0) {
      ElMessage({
        message: '存在子目分类不允许删除!',
        type: 'error',
      });
    } else {
      await deleteSafetyFundList(row?.id);
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      getList();
    }
  });
};

// const batchImport = () => {
//   ElMessage.warning('功能开发中！');
// };

const addType = (row) => {
  title.value = '新增子目';
  visible.value = true;
  if (row) {
    form.parentId = row.id;
    form.provincial = row.provincial;
  } else {
    form.parentId = queryId.value;
  }
};

const resetForm = () => {
  visible.value = false;
  form.code = '';
  form.name = '';
  form.units = '';
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    updateLoading(async () => {
      if (valid) {
        try {
          await formRef.value.validate();
          if (form.id) {
            await updateSafetyFundList(form).then(() => {
              ElMessage.success('编辑成功！');
            });
          } else {
            await addSafetyFundList(form).then(() => {
              ElMessage.success('新增成功！');
            });
          }
          visible.value = false;
          getList();
        } finally {
          // formLoading.value = false;
        }
      }
    });
  });
};

const handleDetails = (row) => {
  visible.value = true;
  updateLoading(async () => {
    const { data } = await safetyFundListDetail(row.id);
    Object.assign(form, data);
  });
};

const getList = () => {
  wrapLoading(async () => {
    const { data } = await queryList({
      provincial: form.provincial,
      parentId: queryId.value,
      likeName: searchName.value ? searchName.value : undefined,
    });
    tableData.value = data.map((item) => ({ ...item, level: true }));
  });
};

const goBack = () => {
  emit('goBack');
};

const handleClose = () => {
  visible.value = false;
  resetForm();
};

onMounted(() => {});

watch(
  () => props.parentValue,
  (val) => {
    if (val) {
      form.provincial = val.provincial;
      form.parentId = val.id;
      queryId.value = val.id;
      getList();
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => props.currentNode,
  (val) => {
    if (val) {
      form.provincial = val.id;
      getList();
    }
  },
  { deep: true }
);
</script>
<style scoped lang="scss">
.search-input {
  :deep(.el-input__wrapper) {
    border-radius: 20px;
  }
}

:deep(.tableHead .cell) {
  text-align: center !important;
}
</style>
