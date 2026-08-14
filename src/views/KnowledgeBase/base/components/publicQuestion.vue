<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      :customKey="'name'"
      :form-config="formConfig"
      ref="SearchFormRef"
      placeholder="文件名称"
      @search="queryPageFun"
      @reset="() => (pagination = { pageNumber: 1, pageSize: 10 })"
      @value-change="(val) => (exportParams = { ...exportParams, ...val })">
      <template #buttonGroup>
        <div class="table-top-btns">
          <FileUpload
            :customModule="'KNOWLEDG_EBASE'"
            :showDel="false"
            :showUploadBtn="true"
            :showFile="false"
            :org-id="orgId || ''"
            :project-id="projectId || ''"
            :limit="10"
            :fileSize="200"
            :multiple="true"
            :file-type="['pdf', 'doc', 'docx', 'xlsx', 'xls', 'png', 'jpg', 'jpeg']"
            @on-success="handleUploadSuccess"
            v-model="attachmentFile">
            <template #default>
              <el-button v-permission="'system:knowledgeBase:upload'" class="upload-btn" type="primary" plain>文件上传</el-button>
            </template>
          </FileUpload>
          <el-button
            v-permission="'system:knowledgeBase:reAnalysis'"
            class="common-btn"
            :disabled="!canParse"
            @click="handleReAnalysis"
            type="primary"
            plain
            >重新解析</el-button
          >
          <el-button
            v-permission="'system:knowledgeBase:deleteBatch'"
            class="common-btn"
            :disabled="!selectedRows.length"
            @click="handleDelete(null)"
            type="danger"
            plain
            >批量删除</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="tableData"
      v-loading="loading"
      style="flex: 1"
      show-overflow-tooltip
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="文件名称" align="center" prop="name" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="解析状态" align="center" width="100" prop="status">
        <template #default="{ row }">
          <DictTag v-if="row.status" :value="row.status" :options="objectToTagsEnum(PARSE_STATUS_TAGS)" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="解析方法" align="center" width="100" prop="status">
        <template #default>
          <!-- 知识库文件的解析方法 与所在知识库一致 -->
          {{ ANALYTIC_METHOD_MAP[knowledgeInfo.analyticMethod] || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="启用状态" align="center" width="100" prop="used">
        <template #default="{ row }">
          <el-switch
            v-permission="'system:knowledgeBase:used'"
            v-model="row.used"
            :active-value="true"
            :inactive-value="false"
            @change="
              (v) => {
                updateRowUsed(v, row);
              }
            " />
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建人" prop="code" width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="上传时间" sortable="createTime" prop="createTime" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-permission="'system:knowledgeBase:rename'" link type="primary" @click="handleRename(row)">编辑</el-button>
          <el-button v-permission="'system:knowledgeBase:download'" link type="primary" @click="handleDownload(row)">下载</el-button>
          <el-button v-permission="'system:knowledgeBase:deleteBatch'" link type="danger" :disabled="row.used" @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <BasePagination v-model:page="pagination.pageNumber" v-model:limit="pagination.pageSize" :total="total" @change="queryPageFun" />

    <!-- 编辑 重命名知识库文件 -->
    <DefaultDialog :title="operateDialog.title" v-model="operateDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="operateFormRef" :model="operateForm" :rules="operateRules" label-position="top">
        <el-form-item label="" prop="name">
          <el-input v-model="operateForm.name" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitOperateForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import {
  knowledgeFileQueryPage,
  knowledgeFileAdd,
  knowledgeFileReAnalysis,
  knowledgeFileDeleteBatch,
  knowledgeFileUsed,
  knowledgeFileRename,
  // knowledgeFileGetFile,
} from '@/data/KnowledgeBase/knowledgeBase';
import { SORT, PARSE_STATUS, PARSE_STATUS_TAGS, ANALYTIC_METHOD_MAP } from '../constants';
import { objectToEnum, objectToTagsEnum, downloadFileByName } from '@/utils/utils';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { ElMessageBox } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// const importDialogRef = ref(null); // TODO

const pagination = ref({
  pageNumber: 1,
  pageSize: 10,
  total: 0,
});
// const parentFileIdClone = ref('');
const total = ref(0);
const SearchFormRef = ref(null);
const tableData = ref([]);
// const byIdeations = ref([]);

const formConfig = ref([
  { label: '文件名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '解析状态', key: 'statusList', type: 'checkbox', options: objectToEnum(PARSE_STATUS) },
]);

// 文件上传
const attachmentFile = ref([]);
const handleUploadSuccess = (file) => {
  // console.log('handleUploadSuccess ===>', file);
  knowledgeFileAdd({
    projectId: projectId || '000000',
    orgId: orgId || '000000',
    fileIds: [file.id],
    name: file.fileName, //文件名称
    baseId: knowledgeInfo.value.id, // 知识库id
    kbId: knowledgeInfo.value.kbId, // RAGFlow中的知识库id
  }).then(() => {
    pagination.value = { pageNumber: 1, pageSize: 10 };
    queryPageFun();
  });
};

// 仅可重新解析 解析失败 的数据
const canParse = computed(() => {
  if (!selectedRows.value.length) {
    return false;
  } else {
    return !selectedRows.value.some((item) => {
      return item.status != 'fail';
    });
  }
});
// 重新解析
const handleReAnalysis = () => {
  if (!selectedRows.value.length) {
    ElMessage.error('请选择要解析的文件');
    return;
  }

  wrapLoading(async () => {
    const ids = selectedRows.value.map((item) => item.id);
    const res = await knowledgeFileReAnalysis(ids);
    if (res.code == 200) {
      ElMessage.success('解析成功');
      queryPageFun();
    }
  });
};

// 批量删除 / 删除
const handleDelete = (row) => {
  if (!row && selectedRows.value.length === 0) return ElMessage.warning('请选择要删除的问题');
  ElMessageBox.confirm(`确定要删除选中的文件吗？`, '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    if (!row) {
      ids = selectedRows.value.map((item) => item.id);
    } else {
      ids = [row.id];
    }
    // console.log('handleDelete ids ===>', ids);
    const res = await knowledgeFileDeleteBatch(ids);
    if (res.code === 200) {
      ElMessage.success('删除成功');
      queryPageFun();
      selectedRows.value = [];
    }
  });
};

// 启用状态 切换
const updateRowUsed = (v, row) => {
  wrapLoading(async () => {
    const params = {
      id: row.id,
      used: v,
    };
    const res = await knowledgeFileUsed(params);
    if (res.code == 200) {
      ElMessage.success('切换成功');
      queryPageFun();
      selectedRows.value = [];
    }
  });
};

// 对话框相关状态
const operateDialog = reactive({
  visible: false,
  title: '',
});
const operateRules = ref({
  name: [{ required: true, message: '文件名称不能为空', trigger: 'blur' }],
});
const operateForm = ref({});
const operateFormRef = ref(null);
const cancel = () => {
  operateDialog.visible = false;
  reset();
};
const reset = () => {
  operateForm.value = {};
};
// 编辑 - 重命名知识库文件
const handleRename = (data) => {
  operateForm.value = {
    id: data.id,
    name: data.name,
  };
  operateDialog.title = '编辑';
  operateDialog.visible = true;
};
const submitOperateForm = () => {
  operateFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        await knowledgeFileRename(operateForm.value);
        ElMessage({
          message: '操作成功',
          type: 'success',
        });
        operateDialog.visible = false;
        await queryPageFun();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};

// 下载
const handleDownload = async (row) => {
  try {
    // 获取知识库文件地址
    // const res = await knowledgeFileGetFile(row.docId);
    if (row?.files && row?.files.length > 0) {
      // 解析地址下载
      downloadFileByName(row.files[0]?.filePath, row.files[0]?.fileName);
    }
  } catch (error) {
    console.error('无知识库文件信息：', error);
  }
};

const searchParams = ref({});
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortColumn = data.prop === 'createTime' ? 'create_time' : '';
  searchParams.value.sort = SORT[data.order];
  queryPageFun();
}

// 获取列表
const queryPageFun = (val) => {
  wrapLoading(async () => {
    const params = {
      ...searchParams.value,
      ...pagination.value,
      ...val,
      baseId: knowledgeInfo.value.id,
      // orgId: orgId || '000000',
      // projectId: projectId || '000000',
    };
    const res = await knowledgeFileQueryPage(params);
    if (res.code == 200) {
      tableData.value = res.data.rows;
      total.value = res.data.total;
    }
  });
};

// 列表选择事件
const selectedRows = ref([]);
const handleSelectionChange = (section) => {
  selectedRows.value = section ?? [];
};

const knowledgeInfo = ref(null);
defineExpose({
  getListInfo: async (node) => {
    knowledgeInfo.value = node;
    // console.log('getListInfo knowledgeInfo ===>', knowledgeInfo.value);
    queryPageFun();
  },
});
</script>

<style scoped>
.table-top-btns {
  display: flex;
  /* FileUpload 组件在 showUploadBtn 会添加特殊外边距 这里需做特殊处理 */
  .common-btn {
    margin-top: 6px;
  }
  .upload-btn {
    margin: -6px 15px 0 0;
  }
}
</style>
