<template>
  <div class="flex flex-col h-full w-full">
    <SearchForm
      button-group-position="after-search"
      :form-config="[]"
      @search="handleSearch"
      placeholder="子目编码/子目名称"
      search-input-mode="hover">
      <template #title>
        <el-button :icon="Fa6SolidReply" @click="goBack" type="primary">返回</el-button>
      </template>
      <template #buttonGroup>
        <div class="user-manage-toolbar-actions">
          <el-button type="primary" plain @click="addType(null)" v-permission="'systemCenter:safetyFundList:addType'">新增类型</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      ref="tableRef"
      class="flex-1 no-border-table"
      :data="tableData"
      lazy
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading"
      @header-dragend="handleHeaderDragend"
      border>
      <el-table-column
        label-class-name="tableHead"
        class="name"
        label="子目编码"
        key="code"
        prop="code"
        column-key="code"
        :width="colWidths.code"
        min-width="160"
        fixed />
      <el-table-column
        label-class-name="tableHead"
        label="子目名称"
        min-width="300"
        key="name"
        prop="name"
        column-key="name"
        :width="colWidths.name"
        show-overflow-tooltip>
        <template #default="{ row }">
          <el-text>{{ row.name }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="单位" min-width="130" align="center" key="units" prop="units" column-key="units" :width="colWidths.units">
        <template #default="{ row }">
          <el-text>{{ row.units }}</el-text>
        </template>
      </el-table-column>
      <el-table-column label="启用状态" min-width="100" key="type" prop="name" column-key="type" :width="colWidths.type">
        <template #default="{ row }">
          <el-switch v-model="row.type" :active-value="true" :inactive-value="false" @change="changeType(row)" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建人"
        align="center"
        key="createBy"
        prop="createTime"
        column-key="createBy"
        :width="colWidths.createBy"
        min-width="150"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy ? row?.createBy.name : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        key="createTime"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="170"
        show-overflow-tooltip />
      <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <WithPermission :menu-code="'systemCenter:safetyFundList:add'">
            <el-button link type="primary" :disabled="!row.level" @click="addType(row)">新增</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:safetyFundList:edit'">
            <el-button link type="primary" :disabled="!row.level && !row.allowChange" @click="handleDetails(row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:safetyFundList:delete'">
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
            <el-input maxlength="10" show-word-limit clearable v-model="form.units" placeholder="请输入" :rows="5" />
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
import { ref, onMounted, watch, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import {
  addSafetyFundList,
  safetyFundListDetail,
  queryList,
  deleteSafetyFundList,
  updateSafetyFundList,
  updateType,
} from '@/data/safetyFundList/safetyFundList';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'SAFETYFUNDLIST_SUBSET_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { userIdentity } = storeToRefs(useUserStore());
const { projectId } = userIdentity.value;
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
const handleSearch = (params) => {
  searchName.value = params?.keywords || '';
  getList();
};
const visible = ref(false);
const formRef = ref();
const initForm = {
  provincial: '',
  parentId: '',
  code: '',
  name: '',
  units: '',
};
const form = ref({ ...initForm });
const title = ref('');
const queryId = ref('');
const tableRef = ref();

const handleDelete = async (row) => {
  console.log('row', row);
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

const addType = (row) => {
  title.value = '新增类型';
  visible.value = true;
  if (row) {
    form.value.parentId = row.id;
    form.value.provincial = row.provincial;
    form.value.projectId = row.projectId;
    form.value.allowChange = true;
  } else {
    form.value.parentId = queryId.value;
  }
};

const handleDetails = (row) => {
  title.value = '编辑类型';
  visible.value = true;
  updateLoading(async () => {
    const { data } = await safetyFundListDetail(row.id);
    Object.assign(form.value, data);
  });
};

const resetForm = () => {
  visible.value = false;
  form.value = { ...initForm };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    updateLoading(async () => {
      if (valid) {
        try {
          await formRef.value.validate();
          form.value.projectId = projectId;
          if (form.value.id) {
            await updateSafetyFundList(form.value).then(() => {
              ElMessage.success('编辑成功！');
            });
          } else {
            await addSafetyFundList(form.value).then(() => {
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

const getList = () => {
  wrapLoading(async () => {
    const { data } = await queryList({
      provincial: form.value.provincial,
      parentId: queryId.value,
      likeName: searchName.value ? searchName.value : undefined,
      projectId: projectId,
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
const changeType = (row) => {
  wrapLoading(async () => {
    try {
      await updateType({
        id: row.id,
        type: row.type,
      });
    } catch (error) {
      getList();
      ElMessage.error(`${error}`);
    }
  });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
});

watch(
  () => props.parentValue,
  (val) => {
    if (val) {
      form.value.parentId = val.id;
      queryId.value = val.id;
      form.value.provincial = val.provincial;
      getList();
    }
  },
  { immediate: true, deep: true }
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
