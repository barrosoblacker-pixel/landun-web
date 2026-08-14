<script setup>
// 施工/班组
import { ref, reactive, onMounted, watch, computed } from 'vue';
import DictTag from '@/components/base/DictTag.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { getWorkCrewList, addWorkCrew, editWorkCrew, deleteWorkCrew, detailWorkCrew } from '@/data/bidSectionGroup/bidSectionGroup';
import { orgPersonQueryList } from '@/data/ManMachineManage/PersonnelManagementPage';
import { useLoading } from '@/composables/useLoading';
import WithPermission from '@/components/base/WithPermission.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
const { loading, wrapLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'BIDSECTIONGROUP_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const { orgList } = storeToRefs(useSectionStore());
const { orgId, projectId } = userIdentity.value;
const searchName = ref('');
const constructionData = ref([]);
const constructionDialog = reactive({
  dialogVisible: false,
  dialogTitle: '',
  type: '',
});
const statusType = {
  false: { type: 'danger', label: '停用' },
  true: { type: 'success', label: '正常' },
};

const selectedOpt = ref([]);

const formRef = ref(null);
const initState = {
  orgId: '',
  crewName: '', //名称
  sort: 0, //排序
  status: 1, //状态
  parentId: null,
  constructionTeamName: '',
  codeId: '',
};
// const totals = ref(0);
// const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const formLoading = ref(false);
const form = ref({ ...initState });

const handleAdd = () => {
  constructionDialog.dialogVisible = true;
  constructionDialog.dialogTitle = '新增施工队伍';
  constructionDialog.type = 'construction';
  orgPersonQueryListFunc(userIdentity.value.orgId);
};

const convertStatus = (status) => (status ? 1 : 0);

// 新增、编辑
const handleEdit = async (title, type, row) => {
  constructionDialog.dialogTitle = row?.parentId ? '编辑班组' : title;
  constructionDialog.type = row?.parentId ? 'team' : type;
  constructionDialog.dialogVisible = true;
  await orgPersonQueryListFunc(userIdentity.value.orgId);
  if (!row) {
    await getSelectedOptList();
    return;
  }
  formLoading.value = true;

  try {
    if (!row.parentId && type === 'team') {
      form.value.parentId = row.id;
      form.value.constructionTeamName = row.crewName;
    } else {
      const { data } = await detailWorkCrew(row.id);
      Object.assign(form.value, data);
      form.value.status = convertStatus(data.status);
      form.value.responsibleId = data.responsibleId;
    }
  } catch (error) {
    ElMessage.error(`${error}`);
  } finally {
    formLoading.value = false;
  }
  await getSelectedOptList();
};

const getSelectedOptList = async () => {
  const { data } = await getWorkCrewList({ orgId: userIdentity.value.orgId });
  selectedOpt.value = data.reduce((acc, item) => {
    if (item.parentId === null) {
      acc.push({
        crewName: item.crewName,
        id: item.id,
      });
    }
    return acc;
  }, []);
};

function hasChildren(node) {
  if (node.children && node.children.length > 0) {
    return true;
  } else {
    return false;
  }
}

const handleDelete = async (row) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    if (hasChildren(row)) {
      ElMessage({
        message: '存在班组不允许删除!',
        type: 'error',
      });
    } else {
      await deleteWorkCrew([row.id]);
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      getList();
    }
  });
};

const resetForm = () => {
  constructionDialog.dialogVisible = false;
  form.value = { ...initState };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

const formatCode = () => {
  if (form.value.codeId && form.value.codeId.length === 1 && !isNaN(Number(form.value.codeId))) {
    form.value.codeId = '0' + form.value.codeId;
  }
};
const submitForm = async () => {
  formRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        await formRef.value.validate();
        const formData = {
          ...form.value,
          status: { 0: false, 1: true }[form.value.status] ?? form.value.status,
          orgId: form.value?.orgId ? form.value?.orgId : orgId,
          projectId: form.value?.projectId ? form.value?.projectId : projectId,
        };
        formLoading.value = true;
        if (formData.id) {
          await editWorkCrew(formData).then(() => {
            ElMessage.success('编辑成功！');
          });
        } else {
          await addWorkCrew(formData).then(() => {
            ElMessage.success('新增成功！');
          });
        }
        constructionDialog.dialogVisible = false;

        getList();
      } finally {
        formLoading.value = false;
      }
    }
  });
};

const handleClose = () => {
  constructionDialog.dialogVisible = false;
  resetForm();
};

const getList = () => {
  let obj = {
    // orgId: userIdentity.value.orgId,
    crewName: searchName.value,
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
  };
  wrapLoading(async () => {
    // const { pageNumber, pageSize } = form.value;
    const { data } = await getWorkCrewList(obj);
    constructionData.value = data;
    // initState.total = total;
  });
};
const labelName = computed(() => {
  return constructionDialog.type === 'team' ? '班组' : '名称';
});
const personnelOptions = ref([]);
//获取这个人的单位下的人
const orgPersonQueryListFunc = async (params) => {
  orgPersonQueryList({
    orgIds: params ? [params] : [],
  }).then((res) => {
    // 过滤掉res.data.inOutStatus为OUT的数据
    personnelOptions.value = res.data.filter((item) => item.inOutStatus === 'IN');
  });
};
const handleSearch = (params) => {
  searchName.value = params?.crewName || '';
  getList();
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});

watch(
  () => orgList.value,
  () => {
    getList();
  }
);
</script>
<template>
  <div class="p-2 flex flex-col h-full w-full new-settings">
    <SearchForm
      title="施工队伍/班组"
      :form-config="[]"
      @search="handleSearch"
      custom-key="crewName"
      placeholder="名称"
      search-input-mode="hover"
      button-group-position="after-search">
      <template #buttonGroup>
        <div class="bid-section-toolbar-actions">
          <WithPermission :menu-code="'systemCenter:bidSectionGroup:addWorkCrewTeam'">
            <el-button class="secondary-action-button batch-btn" plain @click="handleEdit('新增班组', 'team', null)">新增班组</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:bidSectionGroup:addWorkCrewTeam'">
            <el-button type="primary" @click="handleAdd">新增施工队伍</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      :data="constructionData"
      lazy
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      v-loading="loading"
      @header-dragend="handleHeaderDragend"
      border>
      <el-table-column
        align="left"
        class="name"
        label="施工队伍/班组"
        key="crewName"
        prop="crewName"
        column-key="crewName"
        :width="colWidths.crewName"
        min-width="150" />
      <el-table-column label="编码" align="left" key="codeId" prop="codeId" column-key="codeId" :width="colWidths.codeId">
        <template #default="{ row }">
          <span>{{ row.parentId ? '-' : row.codeId || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="排序" align="left" key="sort" prop="sort" column-key="sort" :width="colWidths.sort" />
      <el-table-column label="状态" align="left" key="status" prop="approveStatus" column-key="status" :width="colWidths.status">
        <template #default="{ row }">
          <DictTag round :options="objectToTagsEnum(statusType)" :value="String(row.status ?? '')" />
        </template>
        <!-- <template #default="{ row }">
          <el-tag :class="getStatusClass(row.status)" round :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template> -->
      </el-table-column>
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" column-key="createBy" :width="colWidths.createBy">
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="left" key="createTime" prop="createTime" column-key="createTime" :width="colWidths.createTime" />
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <!-- <WithPermission :menu-code="'systemCenter:bidSectionGroup:addWorkCrew'">
            <el-button link type="primary" v-if="row.parentId !== null" @click="handleEdit('新增班组', 'team', row)">新增</el-button>
          </WithPermission> -->
          <div class="bid-section-table-actions">
            <WithPermission :menu-code="'systemCenter:bidSectionGroup:editWorkCrew'">
              <el-button link type="primary" @click="handleEdit('编辑施工队伍', 'construction', row)">编辑</el-button>
            </WithPermission>
            <WithPermission :menu-code="'systemCenter:bidSectionGroup:delWorkCrew'">
              <el-button link @click="handleDelete(row)" type="danger">删除</el-button>
            </WithPermission>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" /> -->

    <!-- 新增/编辑 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="constructionDialog.dialogTitle"
      @close="handleClose"
      destroy-on-close
      v-model="constructionDialog.dialogVisible"
      ref="dialogRef"
      width="30%">
      <div v-loading="formLoading" class="loading">
        <el-form ref="formRef" :model="form" label-position="top">
          <el-form-item v-if="constructionDialog.type === 'team'" label="施工队伍" prop="parentId" :rules="[{ required: true, message: '请选择' }]">
            <el-select clearable v-model="form.parentId" placeholder="请选择">
              <el-option v-for="item in selectedOpt" :key="item.id" :label="item.crewName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="labelName" prop="crewName" :rules="[{ required: true, message: '请输入' }]">
            <el-input clearable v-model="form.crewName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="施工队伍负责人" v-if="constructionDialog.type !== 'team'">
            <el-select clearable v-model="form.responsibleId" placeholder="请选择">
              <el-option v-for="item in personnelOptions" :key="item.id" :label="item.fullName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="constructionDialog.type !== 'team'" prop="codeId">
            <template #label>
              <span>编码 </span>
              <span style="color: #999; font-size: 12px; font-weight: normal">用于人员/设备编码的生成</span>
            </template>
            <el-input v-model="form.codeId" placeholder="仅支持输入两位数例：00、01、99" maxlength="2" @blur="formatCode" />
          </el-form-item>
          <el-form-item label="排序" prop="sort" :rules="[{ required: true, message: '请输入' }]">
            <el-input clearable v-model="form.sort" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="状态" prop="status" :rules="[{ required: true, message: '请输入' }]">
            <el-radio-group v-model="form.status">
              <el-radio :value="1">启用</el-radio>
              <el-radio :value="0">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
      <template #footer v-if="!formLoading">
        <div class="dialog-footer">
          <el-button @click="resetForm">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<style scoped lang="scss">
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.danger,
.el-tag.el-tag--success.is-hit {
  border-color: #ff3c3c !important;
  color: #ff3c3c;
}
.btn {
  :deep(.el-form-item__content) {
    display: flex;
    justify-content: center;
  }
}
.search-input {
  :deep(.el-input__wrapper) {
    border-radius: 20px;
  }
}

// :deep(.tableHead .cell) {
//   text-align: center !important;
// }

.bid-section-toolbar-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;

  :deep(.el-button) {
    margin-left: 0 !important;
    height: 32px;
  }

  :deep(.secondary-action-button) {
    background-color: #f1f2f4 !important;
    border-color: #f1f2f4 !important;
    color: #303133 !important;
    border-radius: 6px !important;
    font-weight: 500 !important;

    &:hover,
    &:focus {
      background-color: #e4e7ed !important;
      border-color: #e4e7ed !important;
      color: #303133 !important;
    }
  }

  :deep(.el-dropdown) {
    line-height: 1;
  }
}

.bid-section-table-actions {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  white-space: nowrap;

  :deep(.el-button) {
    margin-left: 0 !important;
    padding: 0;
  }
}
</style>
