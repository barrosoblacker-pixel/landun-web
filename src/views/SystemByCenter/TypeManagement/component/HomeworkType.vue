<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      title="作业工种"
      :form-config="[]"
      @search="handleSearch"
      placeholder="名称/编码/简称"
      search-input-mode="hover"
      button-group-position="after-search">
    </SearchForm>
    <div style="flex: 1">
      <el-table
        v-if="tableConfigReady"
        v-loading="tableLoading"
        max-height="700"
        row-key="id"
        header-row-class-name="custom-class"
        :data="tableData"
        class="no-border-table"
        @header-dragend="handleHeaderDragend"
        border>
        <el-table-column
          align="left"
          label-class-name="tableHead"
          prop="managementTypeName"
          column-key="managementTypeName"
          :width="colWidths.managementTypeName"
          label="名称">
          <template #default="scope">
            <span>{{ scope.row.managementTypeName }}</span>
          </template>
        </el-table-column>
        <el-table-column align="left" prop="codeId" column-key="codeId" :width="colWidths.codeId" label="编码">
          <template #default="scope">
            <el-button link type="primary" @click="openCodeDialog(scope.row)">
              {{ scope.row.codeId || '配置' }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column align="left" prop="abbreviation" column-key="abbreviation" :width="colWidths.abbreviation" label="简称" />
        <el-table-column align="left" prop="orderNum" column-key="orderNum" :width="colWidths.orderNum" label="排序" />
        <el-table-column align="left" prop="status" column-key="status" :width="colWidths.status" label="状态">
          <template #default="scope">
            <DictTag :options="objectToTagsEnum(statusOptions)" :value="String(scope.row.status ?? '')" />
          </template>
        </el-table-column>
        <el-table-column align="left" prop="createTime" column-key="createTime" :width="colWidths.createTime" label="创建时间" />
        <!-- v2.18 取消操列 -->
        <!-- <el-table-column align="center" prop="id" label="操作">
          <template #default="scope">
            <el-button
              link
              type="primary"
              size="small"
              :disabled="scope.row.parentId != 0"
              @click="addTheFather(scope.row)"
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:frontDeskTypeManagement:add'"
              >新增</el-button
            >
            <el-button link type="primary" size="small" @click="editorTheFather(scope.row)" v-permission="'system:frontDeskTypeManagement:edit'"
              >编辑</el-button
            >
            <el-button
              link
              type="primary"
              size="small"
              @click="deleteTheFather(scope.row)"
              :disabled="scope.row.managementId"
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:frontDeskTypeManagement:del'">
              删除
            </el-button>
          </template>
        </el-table-column> -->
      </el-table>
    </div>

    <!-- 新增修改项目分类 -->
    <DefaultDialog
      @close="resetForm(formRef)"
      :title="`${actionType === 'edit' ? '修改' : '新增'}`"
      v-model="dialogVisible"
      destroy-on-close
      append-to-bod
      width="520px">
      <div v-loading="loading">
        <el-form ref="formRef" label-position="top" label-width="auto" :model="form" style="max-width: 600px">
          <!-- parentId === 0是父级  不是0就是子集-->
          <el-form-item
            v-if="(columnObj.parentId == 0 && actionType == 'add') || (columnObj.parentId != 0 && actionType == 'edit')"
            label="作业工种类型"
            prop="parentId"
            :rules="[{ required: true, message: '请输入' }]">
            <el-select v-model="form.parentId" placeholder="请选择" clearable>
              <el-option v-for="item in classificationList" :key="item.id" :label="item.managementTypeName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="headTextfun()" prop="managementTypeName" :rules="[{ required: true, message: '请输入' }]">
            <el-input v-model="form.managementTypeName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="排序" prop="orderNum" :rules="[{ required: true, message: '请输入' }]">
            <el-input-number class="w-full" v-model="form.orderNum" controls-position="right" />
          </el-form-item>

          <!-- 设备类型 作业工种类型 -->
          <el-form-item
            label="简称"
            prop="abbreviation"
            :rules="[
              { required: true, message: '请输入' },
              { pattern: '^[A-Z]{2,6}$', message: '请输入2-6位大写字母', trigger: 'blur' },
            ]">
            <el-input v-model="form.abbreviation" placeholder="请输入2～6位设备大写字母简称" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="1" size="large">启用</el-radio>
              <el-radio :value="0" size="large">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="resetForm(formRef)" :disabled="loading">取消</el-button>
        <el-button type="primary" :disabled="loading" @click="submitForm(formRef)">保存</el-button>
      </template>
    </DefaultDialog>

    <!-- 编码配置弹窗 -->
    <CodeConfigDialog v-model="codeDialogVisible" :row="currentRow" :type="'HOMEWORK_OCCUPATION'" :org-id="currentOrgId" @success="queryList" />
  </div>
</template>

<!-- managementList 类由类型管理里面的接口 经过产品有限解决列表查询不对的问题，新增编辑删除未做修改，后续开发注意 -->
<script setup>
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import {
  // userTypeList,
  // userTypeDetail,
  // userTypeDelete,
  userTypeAdd,
  userTypeEdit,
} from '@/data/productionCenter/frontDeskTypeManagementPage';
import CodeConfigDialog from './CodeConfigDialog.vue';
import {
  ref,
  onMounted,
  watch,
  computed,
  // inject,
} from 'vue';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'HOMEWORKTYPE_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { objectToTagsEnum, arrayToTree } from '@/utils/utils';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DictTag from '@/components/base/DictTag.vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { sectionId } = storeToRefs(useSectionStore());
const { loading, wrapLoading } = useLoading();
// const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// const sectionInfo = ref(getCurOrgAndProjectId(2));
const { loading: tableLoading, wrapLoading: updateTableLoading } = useLoading();
// 表格状态枚举
const statusOptions = ref({
  1: { type: 'success', label: '正常' },
  0: { type: 'danger', label: '停用' },
});
const tableData = ref([]);
const searchName = ref();
const handleSearch = (params) => {
  searchName.value = params?.keywords || '';
  queryList();
};
const queryList = async () => {
  let obj = {
    managementTypeName: searchName.value,
    managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
    orgId: userIdentity.value.type == 'CONSTRUCTION_COMPANY' ? userIdentity.value.orgId : sectionId.value, //type施工类型的取当前身份的orgid，非施工的取上面下拉的orgid
  };
  updateTableLoading(async () => {
    const res = await managementList(obj);
    tableData.value = arrayToTree(res.data || []);
  });
};
const actionType = ref('add');
// const loading = ref(false);
const formRef = ref(null);
const form = ref({
  orderNum: 0, //排序
  status: 1, //状态
});

// 分类列表
const classificationList = ref([]);
const columnObj = ref({});
const dialogVisible = ref(false);
const headTextfun = () => {
  return '名称';
};

// 编码相关
const codeDialogVisible = ref(false);
const currentRow = ref({});
const currentOrgId = computed(() => (userIdentity.value.type === 'CONSTRUCTION_COMPANY' ? userIdentity.value.orgId : sectionId.value));

const openCodeDialog = (row) => {
  currentRow.value = row;
  codeDialogVisible.value = true;
};
// // 新增父级
// const addTheFather = async (row) => {
//   // form.value = {
//   //   status: 1, //状态默认
//   // };
//   // 获取项目类型的父级列表
//   await getProjectType();
//   columnObj.value = row;
//   form.value.parentId = row.id;
//   form.value.managementDifferentiation = row.managementDifferentiation;
//   //项目类型
//   dialogVisible.value = true;
// };
// //编辑父级 or 子集
// const editorTheFather = async (row) => {
//   columnObj.value = row;
//   form.value.parentId = row.id;
//   form.value.managementDifferentiation = row.managementDifferentiation;
//   // 获取项目类型的父级列表
//   await getProjectType();
//   loading.value = true;
//   userTypeDetail(row.id).then((res) => {
//     form.value = res.data;
//     loading.value = false;
//   });

//   actionType.value = 'edit';
//   dialogVisible.value = true;
// };
const resetForm = (formEl) => {
  if (!formEl) return;
  formEl.resetFields();
  form.value.orderNum = 0;
  form.value.status = 1;
  form.value.managementTypeName = '';
  form.value.managementDifferentiation = '';
  form.value.remake = '';
  dialogVisible.value = false;
};
// // 获取项目类型的父级列表
// const getProjectType = async () => {
//   let obj = {
//     managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
//     parentId: '0',
//     orgId: userIdentity.value.type == 'CONSTRUCTION_COMPANY' ? userIdentity.value.orgId : sectionId.value, //type施工类型的取当前身份的orgid，非施工的取上面下拉的orgid
//   };
//   userTypeList(obj).then((res) => {
//     classificationList.value = res.data;
//   });
// };
// // 删除
// const deleteTheFather = (row) => {
//   ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(async () => {
//     userTypeDelete(row.id).then((res) => {
//       if (res.code == '200') {
//         ElMessage.success('删除成功');
//         queryList();
//       }
//     });
//   });
// };
// 提交表单
const submitForm = (formEl) => {
  if (!formEl) return;
  formEl.validate(async (valid) => {
    if (valid) {
      if (actionType.value === 'add') {
        try {
          // 正确 await wrapLoading 返回的 Promise
          form.value.orgId = userIdentity.value.orgId;
          const res = await wrapLoading(async () => {
            // 注意这里使用 async 箭头函数，并返回异步操作的结果
            return userTypeAdd(form.value);
          });
          if (res.code == '200') {
            ElMessage.success('新增成功');
            resetForm(formRef.value);
            queryList();
          }
        } catch (error) {
          ElMessage.error(error.message);
        }
      } else {
        userTypeEdit(form.value).then((res) => {
          if (res.code == '200') {
            ElMessage.success('修改成功');
            resetForm(formRef.value);
            queryList();
          }
        });
      }
    } else {
      console.log('error submit!');
    }
  });
};
watch(
  () => sectionId.value,
  () => {
    queryList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  queryList();
});
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  // height: 40px;
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left;
}
</style>
