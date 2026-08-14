<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col pb-[20px]">
    <SearchForm class="pt-4" :formConfig="[]" @search="handleSearch" :customKey="'likeName'" placeholder="名称">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain @click="addDangersFunc('add')" v-permission="'system:appServiceIcon:add'">新增</el-button>
          <el-button type="danger" plain @click="batchDeleteDangerFunc()" v-permission="'system:appServiceIcon:delete'">批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="appserviceTable"
      style="flex: 1"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" />
      <!-- <el-table-column align="center" label="序号" width="55" type="index" /> -->
      <el-table-column align="center" label="菜单名称" prop="name" />
      <el-table-column align="center" label="图片" prop="createBy" width="100">
        <template #default="{ row }">
          <el-image
            @click="handlePreview(row.files[0]?.filePath)"
            :src="defile(row.files[0]?.filePath) + '?' + new Date().getTime()"
            alt="----"
            class="w-[30px] h-[30px] cursor-pointer" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="url地址" prop="remark" width="300">
        <template #default="{ row }">
          <p>{{ defile(row.files[0]?.filePath) + '?' + new Date().getTime() }}</p>
        </template>
      </el-table-column>
      <el-table-column align="center" label="app应用地址(点击复制)" prop="remark" width="200">
        <template #default="{ row }">
          <div style="cursor: pointer; color: #50a6ff" @click="copyText(extractPath(defile(row.files[0]?.filePath)))">
            {{ extractPath(defile(row.files[0]?.filePath)) }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="说明" prop="remark" width="180" show-overflow-tooltip />
      <el-table-column align="center" label="创建时间" prop="createTime" />
      <el-table-column label="操作" fixed="right" align="center" width="200" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" @click="editDangerListFunc('deta', row.id)">详情 </el-button>
          <el-button link type="primary" @click="editDangerListFunc('edit', row.id)" v-permission="'system:appServiceIcon:editor'">编辑 </el-button>
          <el-button link type="primary" @click="handleDownload(row)" v-permission="'system:appServiceIcon:download'">下载 </el-button>
          <el-button link type="danger" @click="handleDelete(row.id)" v-permission="'system:appServiceIcon:delete'">删除 </el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="() => getTableListFunc()">
    </BasePagination>
    <!-- 新增/编辑/详情 弹窗 -->
    <operateDialog ref="operateDialogRef" :treeSelect="treeSelect" @update="getTableListFunc"> </operateDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import useClipboard from 'vue-clipboard3';
import { handlePreview, download } from '@/utils/file';
import BasePagination from '@/components/base/BasePagination.vue';
import operateDialog from './components/operateDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getAppListService, deleteAppFile } from '@/data/appServeice/appServeice';
import { defile } from '@/utils/jsencrypt';
const loading = ref(false);
const operateDialogRef = ref(null);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const searchFom = ref({
  stopped: false,
});
function extractPath(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.pathname;
  } catch (error) {
    console.warn('Invalid URL:', url, error);
    return url; // 或返回空字符串、抛出错误等，根据需求调整
  }
}
const treeSelect = ref([]);
// 复制
const { toClipboard } = useClipboard();
async function copyText(text) {
  try {
    await toClipboard(text);
    ElMessage.success('复制成功');
  } catch {
    ElMessage.error('复制失败');
  }
}
const total = ref(0);
const getTableListFunc = () => {
  loading.value = true;
  getAppListService({ ...paginationParams.value, ...searchFom.value }).then((res) => {
    loading.value = false;
    appserviceTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
const appserviceTable = ref([]);
const handleSearch = (params) => {
  searchFom.value = { ...params };

  getTableListFunc();
};

const addDangersFunc = async (type) => {
  operateDialogRef.value.showDialog(type, '');
};
const editDangerListFunc = async (type, id) => {
  operateDialogRef.value.showDialog(type, id);
};
// 删除
const handleDelete = async (id) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteAppFile([id]);
    getTableListFunc();
  });
};

// 下载图标
const handleDownload = (row) => {
  const file = row.files && row.files[0];
  if (file && file.filePath) {
    const realUrl = defile(file.filePath);
    download(realUrl, file.fileName || row.name || '图标');
  } else {
    ElMessage.warning('暂无图标文件');
  }
};

// 处理表格选择变化
const selectedCommonProblems = ref([]);
const handleSelectionChange = (val) => {
  selectedCommonProblems.value = val;
};
// 批量删除
const batchDeleteDangerFunc = async () => {
  if (selectedCommonProblems.value.length == 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    ids = selectedCommonProblems.value.map((item) => {
      return item.id;
    });
    await deleteAppFile(ids);
    getTableListFunc();
  });
};

/**
 * 图标维护 APPSERVICE_ICON
 * system:appServiceIcon
 * 新增 system:appServiceIcon:add SYSTEM:APPSERVICEICON:ADD
 * 编辑 system:appServiceIcon:editor SYSTEM:APPSERVICEICON:EDITOR
 * 删除 system:appServiceIcon:delete SYSTEM:APPSERVICEICON:DELETE
 *
 */
onMounted(() => {
  getTableListFunc();
});
</script>

<style lang="scss" scoped></style>

<style lang="scss"></style>
