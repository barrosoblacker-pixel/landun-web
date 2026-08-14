<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 设备型号库 -->
    <SearchForm
      @reset="() => (exportParams = { pageNumber: 1, pageSize: exportParams.pageSize })"
      :formConfig="filterConfig"
      :customKey="'likeName'"
      @search="handleSearch"
      placeholder="设备品牌/设备名称/产品型号">
      <template #buttonGroup>
        <div class="flex">
          <el-button type="primary" plain @click="addEquipmentFunc('add')" v-permission="'system:CarTypeModel:add'">新增</el-button>
          <el-button
            type="primary"
            plain
            :disabled="selectedUsers.length !== 1"
            @click="importDialogVisibleFunc"
            v-permission="'system:CarTypeModel:import'"
            >设备性能表上传</el-button
          >
        </div>
      </template>
    </SearchForm>
    <el-table @selection-change="handleSelectionChange" :data="tableData" v-loading="loading" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column label="设备品牌" align="center" prop="bandName"> </el-table-column>
      <el-table-column label="设备名称" align="center" prop="deviceName"> </el-table-column>
      <el-table-column label="产品型号" align="center" prop="model"> </el-table-column>

      <el-table-column label="设备性能表" align="center">
        <template #default="scope">
          <span v-if="scope.row.performanceCount == 0" class="text-[#F68339]">{{ '待添加' }}</span>
          <!-- 查看 performances 数据-->
          <span v-else class="text-[#409eff] cursor-pointer" @click="handleViewPerformance(scope.row)">{{ '查看' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center">
        <template #default="scope">
          <DictTag effect="light" round :options="objectToTagsEnum(statusOptions)" :value="`${scope.row.status}`" />
        </template>
      </el-table-column>
      <el-table-column label="提交人" align="center">
        <template #default="scope">
          <span>{{ scope.row.createBy?.name ? scope.row.createBy?.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center">
        <template #default="scope">
          <span>{{ scope.row.createTime ? scope.row.createTime : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改记录" align="center">
        <template #default="scope">
          <el-tooltip placement="left-start" trigger="hover" effect="light">
            <template #content>
              <div class="w-300px max-h-200px min-h-150px overflow-y-auto p-10px">
                <el-timeline class="max-w-300px h-full" v-if="scope.row.logList?.length">
                  <el-timeline-item v-for="(record, index) in scope.row.logList" :key="index">
                    <span>{{ record.content }}</span>
                  </el-timeline-item>
                </el-timeline>
                <el-empty :image-size="50" class="w-full h-full" v-else />
              </div>
            </template>
            <span class="text-[#409EFF] cursor-pointer">{{ '查看' }}</span>
          </el-tooltip>
          <!-- <span class="text-[#409eff] cursor-pointer" @click="handleViewPerformance(scope.row)">{{ '查看' }}</span> -->
          <!-- <span>{{ scope.row.updateBy?.name ? scope.row.updateBy?.name : '-' }}</span> -->
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="addEquipmentFunc('edit', row)"
            v-show="sectionInfo.isOwnSection"
            v-permission="'system:CarTypeModel:add'"
            >编辑</el-button
          >
          <el-button link type="primary" @click="addEquipmentFunc('detail', row)" v-permission="'system:CarTypeModel:detail'">详情</el-button>
          <el-button
            link
            el-button
            type="danger"
            @click="deleteEquipmentFunc(row)"
            v-show="sectionInfo.isOwnSection"
            v-permission="'system:CarTypeModel:delete'"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total"
      @change="() => getTypeLibraryListFun()">
    </BasePagination>
    <!-- 新增/编辑/详情弹窗 -->
    <AddEquipmentDialog @refresh="getTypeLibraryListFun" ref="addEquipmentDialogRef" />
    <!-- 导入弹窗 -->
    <Import :autoUpload="true" ref="importDialogRef" title="设备性能表" :templateObj="templateObj" @submit="submitImpot" :fileType="['xls', 'xlsx']">
      <el-form class="w-100%" ref="importFormRef" :model="importFormInfo" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性能表类型" prop="type" :rules="[{ required: true, message: '请选择性能表类型' }]">
              <el-select v-model="importFormInfo.type" placeholder="请选择">
                <el-option label="主臂" value="1"></el-option>
                <el-option label="副臂" value="2"></el-option>
                <el-option label="延伸臂" value="3"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称" prop="name" :rules="[{ required: true, message: '请输入名称' }]">
              <el-input v-model="importFormInfo.name" placeholder="请输入"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </Import>
    <!-- 查看设备性能表弹窗 -->
    <DefaultDialog :lock-scroll="false" title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <div class="h-320px overflow-auto">
        <FileUpload
          :showUpload="false"
          @on-delete="handleDelete"
          :showDel="isDeletePermission"
          :limit="1"
          :nameWidth="430"
          :showUploadBtn="false"
          :show-tips="false"
          :file-type="['xls', 'xlsx']"
          v-model="performanceFileList">
        </FileUpload>
      </div>
    </DefaultDialog>
  </div>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import Import from './components/ImportDialog.vue';
import { objectToTagsEnum } from '@/utils/utils';

import {
  queryLiftingEquipmentBrandList,
  deleteLiftingEquipmentBrand,
  uploadLiftingEquipmentPerformance,
  deleteLiftingEquipmentPerformance,
} from '@/data/CarHanging/carTypeModel/carTypeModel.js';
import AddEquipmentDialog from '@/views/CarHanging/carTypeModel/components/AddEquipmentDialog.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, onMounted, computed, inject } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { getProjectTypeList } from '@/data/equipmentinspection/equipmentinspection.js';
import { usePermissionStore } from '@/store/permissionStore';
const { permissions } = storeToRefs(usePermissionStore());
let isDeletePermission = ref(permissions.value?.includes('system:CarTypeModel:PerformanceDelete')); // 是否有删除权限
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const templateObj = ref({
  title: '性能表导入模板.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8xcoDRz2sPR3DDUoX0dHxfw36b+hBRH5PKl/9aT/KerEL2+FnkULn2M3R2EGt1ZOpwW3dOkObR6ur02ksnBDQ2X3Rae4y2wyu1PllrLPR5oEknpTRVbZiQJOheQHkd5wX7W4+Q2TYglaCg6SNLCu3fAxmzYAQFmP6IV8HgSMAkAFcV7BtM2on/LziKuqfBhBDQ==',
});
const loading = ref(false);
const statusOptions = {
  true: { type: 'success', label: '正常' },
  false: { type: 'danger', label: '停用' },
};
// 处理表格选择变化
const selectedUsers = ref([]);
const handleSelectionChange = (val) => {
  selectedUsers.value = val;
};
// 筛选相关
const projectTypeList = ref([]);
const filterConfig = ref([
  { label: '设备品牌', key: 'bandId', type: 'select', props: { placeholder: '请选择' }, options: computed(() => projectTypeList.value) },
  { label: '设备名称', key: 'deviceName', type: 'input', props: { placeholder: '请输入' } },
  { label: '产品型号', key: 'model', type: 'input', props: { placeholder: '请输入' } },
]);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const handleSearch = async (params) => {
  let { sortColumn, sortType, pageNumber, pageSize } = exportParams.value;
  exportParams.value = {
    identityId: userIdentity.value.id,
    projectId: userIdentity.value.projectId,
    orgId: userIdentity.value.orgId,
    orgIds: orgList.value.map((item) => item.id),
    sortColumn,
    sortType,
    ...params,
    pageNumber,
    pageSize,
  };
  // console.log(exportParams.value);

  await getTypeLibraryListFun();
};
const tableData = ref([]);
// 获取设备型号库列表
const total = ref(0);
const getTypeLibraryListFun = async () => {
  tableData.value = [];
  loading.value = true;
  try {
    const res = await queryLiftingEquipmentBrandList(exportParams.value);
    tableData.value = res.data.rows;
    total.value = res.data.total;
  } finally {
    loading.value = false;
  }
};

const importDialogRef = ref();
const importDialogVisibleFunc = () => {
  importFormInfo.value = {};
  importDialogRef.value.showDialog();
};
const importFormInfo = ref({});
const importFormRef = ref(null);
// 导入设备型号表
const submitImpot = async (rawFile, fileList) => {
  importFormRef.value.validate(async (valid) => {
    if (valid) {
      importDialogRef.value.showLoading();
      const formData = new FormData();
      formData.append('file', rawFile);
      formData.append('groupId', fileList[0].id);
      formData.append('equipmentId', selectedUsers.value[0].id);
      formData.append('type', importFormInfo.value.type);
      formData.append('name', importFormInfo.value.name);
      const res = await uploadLiftingEquipmentPerformance(formData).finally(() => {
        importDialogRef.value.closeLoading();
      });
      if (res.code === 200) {
        ElMessage.success(res.msg);
      } else {
        ElMessage.error(res.msg);
      }
      importDialogRef.value.dialogClosed();
      await getTypeLibraryListFun();
    }
  });
};

// 查看设备性能表
const dialogVisible = ref(false);
const dialogClosed = () => {
  dialogVisible.value = false;
  getTypeLibraryListFun();
};
// 删除上传文件事件
const handleDelete = async (fileList, fileValue) => {
  let params = {
    equipmentId: selectedUsers.value[0].id,
    fileId: fileValue.id,
  };
  const res = await deleteLiftingEquipmentPerformance(params);
  if (res.code === 200) {
    ElMessage.success(res.msg);
  } else {
    ElMessage.error(res.msg);
  }
};
const performanceFileList = ref([]);
const handleViewPerformance = (row) => {
  selectedUsers.value = [row];
  performanceFileList.value = row.fileList || [];
  dialogVisible.value = true;
};

// 获取设备品牌
const getProjectTypeListFun = async () => {
  await getProjectTypeList({ managementDifferentiation: 'LIFTING_EQUIPMENT_BAND_TYPE', status: true }).then((res) => {
    projectTypeList.value = res.data.map((item) => ({
      label: item.managementTypeName,
      value: item.id,
    }));
  });
};
const addEquipmentDialogRef = ref(null);
const addEquipmentFunc = (type, row) => {
  addEquipmentDialogRef.value.showDialog(type, row);
};
//删除设备型号库
const deleteEquipmentFunc = async (row) => {
  ElMessageBox.confirm('确认删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await deleteLiftingEquipmentBrand([row.id]);
    ElMessage.success(res.msg);
    getTypeLibraryListFun();
  });
};

onMounted(() => {
  getProjectTypeListFun();
  getTypeLibraryListFun();
});
</script>

<style lang="scss" scoped></style>
