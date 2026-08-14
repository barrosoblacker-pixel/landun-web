<template>
  <div class="h-full flex flex-col dataCenterContainer_right">
    <div class="topBox">
      <div class="topBox_left">
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="preFile">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        </div>
        <!-- <el-icon :size="20"  @click="preFile"><ArrowLeft /></el-icon>
        <el-icon :size="20" @click="nextFile"><ArrowRight /></el-icon> -->
        <div>{{ directoryInfo?.name }}</div>
      </div>
      <div>
        <!-- @search-change="(val)=>{getFileList(folderInfo.id,val)}" -->
        <inputSearch
          class="!rounded-10 search-input"
          hintText="文件名称"
          v-model="searchParams.fileName"
          @search-change="
            (val) => {
              getFileList(folderInfo.id);
            }
          "
          @search-click="
            (val) => {
              getFileList(folderInfo.id);
            }
          "
          input-width="300px" />
      </div>
    </div>
    <!-- 分割线 -->
    <el-divider></el-divider>
    <el-table style="flex: 1" :data="fileList" v-loading="updateLoading">
      <el-table-column label="名称" prop="checkTime" show-overflow-tooltip>
        <template #default="{ row }">
          <div class="flex gap-2 items-center" style="cursor: pointer" @click="nameClick(row)">
            <div>
              <img v-if="row.isFolder" class="w-25px h-auto" :src="folderIcon" alt="" />
              <img v-else class="w-25px h-auto" :src="getFileIcon(row.filePath) || ''" alt="" />
            </div>
            <span class="hover:text-[#027efa]"> {{ row.name || '-' }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="日期" width="300" align="center" prop="maintainType">
        <template #default="{ row }">
          <div style="cursor: pointer">
            {{ row?.createTime || '-' }}
          </div>
        </template>
      </el-table-column>
      <el-table-column label="类型" width="300" align="center" prop="checkUserName">
        <template #default="{ row }">
          <div style="cursor: pointer">{{ row.isFolder ? '文件夹' : getFileIcon(row.filePath, 'type') }}</div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" align="center" prop="checkUserName">
        <template #default="{ row }">
          <el-dropdown v-if="!row.isFolder">
            <el-icon size="18">
              <MoreFilled />
            </el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click.stop="reNameFn(row)">重命名</el-dropdown-item>
                <el-dropdown-item @click="downloadFile(row)">下载</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
    <reNameDialog ref="reNameDialogRef" @refreshData="getFileList(folderInfo.id)" />
  </div>
</template>
<script setup>
import { ref } from 'vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import reNameDialog from './reNameDialog.vue';
import { MoreFilled } from '@element-plus/icons-vue';
import { downloadFileByName } from '@/utils/utils';
// import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue';
import { getFileDataService } from '@/data/dataCenter/dataCenter';
import { storeToRefs } from 'pinia';
import { defile } from '@/utils/jsencrypt';
import { useSectionStore } from '@/store/sectionStore';
import pdfIcon from '@/assets/icons/pdfIcon.svg?url';
import docIcon from '@/assets/icons/docIcon.svg?url';
import xlsxIcon from '@/assets/icons/xlsxIcon.svg?url';
import picIcon from '@/assets/icons/picIcon.svg?url';
import videoIcon from '@/assets/icons/videoIcon.svg?url';
import folderIcon from '@/assets/icons/FolderIcon.svg?url';
import { handlePreview } from '@/utils/file';
const { orgList } = storeToRefs(useSectionStore());
const updateLoading = ref(false);
const reNameDialogRef = ref(null);
let searchParams = ref({});
const directoryInfo = ref({}); //当前目录数据
const fileList = ref([]);
let iconMap = {
  PDF: pdfIcon,
  DOCX: docIcon,
  DOC: docIcon,
  XLSX: xlsxIcon,
  XLS: xlsxIcon,
  PNG: picIcon,
  JPG: picIcon,
  JPEG: picIcon,
  MP4: videoIcon,
  GIF: picIcon,
};

function getFileIcon(path, source = 'icon') {
  if (path) {
    let type = defile(path || '').match(/\.([^.]*)$/)?.[1];
    return source == 'icon' ? (type ? iconMap[type.toUpperCase()] || null : null) : type.toUpperCase();
  }

  return null;
}
//   上一个文件夹
function preFile() {
  if (folderInfo.value.parentId == '-1') {
    ElMessage.warning('已经是第一级了！');
    return;
  }
  searchParams.value.fileName = null;
  getFileList(folderInfo.value?.parentId);
}
// //   下一个文件夹
// function nextFile() {
//   if (!fileList.value.length) {
//     ElMessage.warning('已经是最后一级了！')
//     return;
//   }
//   getFileList(folderInfo.value?.id)
// }
const folderInfo = ref({});
// 获取上/下级文件列表
function getFileList(folderId) {
  let { id } = orgList.value[0];
  searchParams.value = { ...searchParams.value, orgId: id, folderId };
  updateLoading.value = true;
  getFileDataService(searchParams.value)
    .then((res) => {
      folderInfo.value = res.data || {};
      let folder = (res?.data?.children || []).map((item) => {
        return { ...item, isFolder: true };
      });
      let fileArray = (res?.data?.files || []).map((item) => {
        return { ...item, name: item.fileName, isFolder: false };
      });
      fileList.value = [...folder, ...fileArray];
    })
    .finally(() => {
      updateLoading.value = false;
    });
}
// 单元格点击
function nameClick(row) {
  if (row.isFolder) {
    getFileList(row.id, row.name);
  } else {
    // 文件预览
    handlePreview(row?.filePath);
  }
}
// 下载
function downloadFile(file) {
  let { filePath, fileName } = file || {};
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}
// 重命名
function reNameFn(row) {
  reNameDialogRef.value?.showDialog(row);
}
//   初始化文件列表
function initFileList(params) {
  directoryInfo.value = params;
  getFileList(directoryInfo.value?.id);
}
defineExpose({
  initFileList,
});
</script>
<style scoped lang="scss">
.dataCenterContainer_right {
  padding: 10px;
  :deep(.search-input .el-input__wrapper) {
    border-radius: 50px;
    opacity: 0.8;
  }
  border-radius: 20px;
  flex: 1;
  background-color: white;
  overflow: hidden;
  .topBox {
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 20px 0px 20px;
    &_left {
      display: flex;
      gap: 10px;
    }
  }
}
.grid-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 50px;
}

.item-text {
  line-height: 1.4;
}

// :deep(.el-table .el-table__inner-wrapper .el-table__header .el-table__cell) {
//   color: #666666;
//   font-size: 13px;
//   background-color: #fff !important;
// }
// :deep(.el-table) {
//   --el-table-border: none;
// }

// :deep(.el-table__cell) {
//   border-right: 1px solid var(--el-table-border-color) !important;
// }

.el-table__cell:last-child {
  border-right: none !important;
}
.el-divider--horizontal {
  margin-bottom: 0px !important;
}
</style>
