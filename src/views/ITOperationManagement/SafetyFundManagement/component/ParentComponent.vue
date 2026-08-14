<template>
  <div class="flex flex-col h-full w-full">
    <div class="flex pb-4 justify-between">
      <div>
        <el-button type="primary" plain v-permission="'system:safetyFundManagement:parent'" @click="addCategory">新增分类</el-button>
        <el-button type="primary" plain v-permission="'system:safetyFundManagement:import'" @click="showSafetyFundImport">清单导入</el-button>
        <el-button type="primary" plain v-permission="'system:safetyFundManagement:parentExport'" @click="handleExport">清单导出</el-button>
        <el-button
          type="danger"
          plain
          v-permission="'system:safetyFundManagement:parentDel'"
          :disabled="selectedRows.length === 0"
          @click="batchDelete"
          >批量删除</el-button
        >
      </div>
      <el-input
        @change="getList"
        class="search-input"
        v-model="searchName"
        clearable
        maxlength="50"
        style="width: 300px"
        placeholder="子目编码/子目分类">
        <template #prefix>
          <el-icon class="cursor-pointer el-input__icon" @click="getList"><search /></el-icon>
        </template>
      </el-input>
    </div>
    <el-table
      @selection-change="handleSelectionChange"
      class="flex-1"
      :data="tableData"
      lazy
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading">
      <el-table-column type="selection" width="55" />
      <el-table-column class="name" label="子目编码" align="left" key="code" prop="code" min-width="150" fixed />
      <el-table-column label="子目分类" label-class-name="tableHead" min-width="300" key="name" prop="name" show-overflow-tooltip>
        <template #default="{ row }">
          <el-text @click="changeList(row)" class="mx-1 cursor-pointer" type="primary">{{ row.name }}</el-text>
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
          <WithPermission :menu-code="'system:safetyFundManagement:parentEdit'">
            <el-button link type="primary" :disabled="row.parentId !== '-1'" @click="handleEdit(row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:safetyFundManagement:parentDeatils'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:safetyFundManagement:parentDelete'">
            <el-button link @click="handleDelete(row)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑 -->
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="title" @close="handleClose" v-model="visible" ref="dialogRef" width="35%">
      <div v-loading="addLoading" class="loading">
        <el-form ref="formRef" :model="form" label-position="top">
          <el-form-item label="子目编码" prop="code" :rules="[{ required: true, message: '请输入' }]">
            <el-input maxlength="50" show-word-limit clearable v-model="form.code" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="子目名称" prop="name" :rules="[{ required: true, message: '请输入' }]">
            <el-input maxlength="50" show-word-limit clearable v-model="form.name" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="负面清单" prop="negativeList">
            <el-input maxlength="800" show-word-limit type="textarea" v-model="form.negativeList" placeholder="请输入" :rows="5" />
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

    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="'详情'"
      @close="handleClose"
      v-model="visibleDetails"
      ref="dialogRef"
      width="35%"
      class="min-h-3/6">
      <div v-loading="addLoading" class="p-2">
        <el-row class="pb-4">
          <el-col :span="12">子目编码：{{ form.code ? form.code : '-' }}</el-col>
          <el-col :span="12" class="truncate"
            >子目分类：
            <el-tooltip class="box-item" effect="dark" :content="form.name" placement="top-start">
              {{ form.name ? form.name : '-' }}
            </el-tooltip>
          </el-col>
        </el-row>
        <el-row class="pb-4">
          <el-col :span="12">创建人：{{ form.createBy ? form.createBy?.name : '-' }}</el-col>
          <el-col :span="12">创建时间：{{ form.createTime ? form.createTime : '-' }}</el-col>
        </el-row>
        <el-row class="pb-4">
          <el-col :span="24">负面清单：{{ form.negativeList ? form.negativeList : '-' }}</el-col>
        </el-row>
      </div>
    </DefaultDialog>
    <!-- 设备导入 -->
    <Import ref="importDialogRef" title="安全经费清单导入" :templateObj="templateObj" @submit="submitImportListList"></Import>
  </div>
</template>

<script setup>
import Import from '@/components/biz/ImportDialog.vue';
import { ref, onMounted, watch, reactive } from 'vue';
import { Search } from '@element-plus/icons-vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { download } from '@/utils/utils';
import {
  addSafetyFundList,
  queryList,
  deleteSafetyFundList,
  safetyFundListDetail,
  updateSafetyFundList,
  deleteBatch,
  importList,
} from '@/data/safetyFundList/safetyFundList';
import WithPermission from '@/components/base/WithPermission.vue';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateLoading } = useLoading();
const emit = defineEmits(['change']);
const props = defineProps({
  currentNode: {
    type: Object,
    default: () => ({}),
  },
});
const importDialogRef = ref(null);
const templateObj = ref({
  title: '安全经费清单导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8z8LbULjHLzAPPGgn6TTv8Ctrbq4mVbegdfjmjZP+YIYCIjNhzhGQnMF/UcPO6WDOpgK/KM4HAqwTth79OxGBgp0rTacUAirYlXktnEU7ZIOfcX30fC9BXFbzmHGSLJ2AOIT4rrY0vlZHtG1evs+ghJVReX8FqSqc0ogeaOWXgOvk8g8WQJwsRNoA0xM2CXW0A==',
});
const selectedRows = ref([]);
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
  negativeList: '', //负面清单
});
const title = ref('');
const visibleDetails = ref(false);

const addCategory = () => {
  title.value = '新增分类';
  visible.value = true;
};

const handleDelete = async (row) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (row.hasChild) {
      ElMessage({
        message: '存在子级不允许删除!',
        type: 'error',
      });
    } else {
      updateLoading(async () => {
        await deleteSafetyFundList(row?.id);
        ElMessage({
          message: '删除成功',
          type: 'success',
        });
        getList();
      });
    }
  });
};

const showSafetyFundImport = () => {
  importDialogRef.value.showDialog();
};

// 清单导入提交
const submitImportListList = (formData) => {
  formData.append('provincial', form.provincial);
  importList(formData).then((res) => {
    if (res.code === 200) {
      ElMessage.success(res.msg);
    }
    getList();
  });
};

const handleExport = async () => {
  const params = {
    provincial: form.provincial,
  };
  await download('/safetyExpenditure/exportExpenditureList', params);
};
const changeList = (value) => {
  emit('change', value);
};

const handleEdit = (row) => {
  title.value = '编辑分类';
  visible.value = true;
  updateLoading(async () => {
    const { data } = await safetyFundListDetail(row.id);
    Object.assign(form, data);
  });
};

const handleDetails = (row) => {
  visibleDetails.value = true;
  updateLoading(async () => {
    const { data } = await safetyFundListDetail(row.id);
    Object.assign(form, data);
  });
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 批量删除
const batchDelete = () => {
  const hasChildren = selectedRows.value.some((row) => row.hasChild);
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (hasChildren) {
      ElMessage({
        message: '存在子级不允许删除!',
        type: 'error',
      });
    } else {
      const ids = selectedRows.value.map((user) => user.id);
      updateLoading(async () => {
        await deleteBatch(ids);
        getList();
      });
    }
  });
};

const resetForm = () => {
  visible.value = false;
  // form.provincial = '';
  // form.parentId = '';
  form.negativeList = '';
  form.code = '';
  form.name = '';
  form.units = '';
  form.id = '';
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

const getList = () => {
  wrapLoading(async () => {
    const { data } = await queryList({
      provincial: form.provincial,
      likeName: searchName.value ? searchName.value : undefined,
    });
    tableData.value = data;
  });
};

const handleClose = () => {
  visible.value = false;
  resetForm();
};

onMounted(() => {});

watch(
  () => props.currentNode,
  (val) => {
    if (val && val.id) {
      form.provincial = val.id;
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
