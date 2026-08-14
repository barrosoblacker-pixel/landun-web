<template>
  <div class="w-full h-full overflow-hidden flex flex-col pad-20">
    <SearchForm ref="SearchFormRef" :formConfig="filterConfig" :custom-key="'keywords'" @search="handleSearch" placeholder="请输入关键字">
      <template #buttonGroup>
        <div class="flex items-center">
          <!-- 面包屑 -->
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-if="breadcrumbList.length > 0">
              <span class="cursor-pointer hover:text-blue-500" @click="handleBackToRoot">文件管理</span>
            </el-breadcrumb-item>
            <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="item.id">
              <!-- 最后一项（当前目录）不可点击 -->
              <span v-if="index === breadcrumbList.length - 1" class="text-gray-400 cursor-default">
                {{ item.name }}
              </span>
              <!-- 之前的路径可点击返回 -->
              <span v-else class="cursor-pointer hover:text-blue-500" @click="handleBackToFolder(index)">
                {{ item.name }}
              </span>
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
      </template>
    </SearchForm>
    <el-table :data="tableList" v-loading="loading" style="flex: 1" row-key="id" class="w-full" @sort-change="handleSortChange">
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <!-- sortable 必须为 custom，否则表格会再用字符串排序覆盖 handleSortChange 中的自然排序 -->
      <el-table-column align="center" label="名称" prop="name" sortable="custom" show-overflow-tooltip>
        <template #default="{ row }">
          <p v-if="row.type === 'folder'" class="text-left cursor-pointer text-blue-500" @click="handleFolderClick(row)">
            {{ row.name || '-' }}
          </p>
          <p v-else class="text-left cursor-pointer hover:text-blue-500" @click="handleFilePreview(row)">{{ row.name || '-' }}</p>
        </template>
      </el-table-column>
      <el-table-column align="center" label="上传日期" prop="create_date" sortable="custom" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ !row.create_date ? '-' : dayjs(row.create_date).format('YYYY-MM-DD HH:mm:ss') }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="大小" prop="size" sortable="custom" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ formatFileSize(row.size) }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" label="知识库" prop="kbs_info" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ formatKbsName(row.kbs_info) || '-' }}
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="操作" fixed="right" align="center" width="150">
        <template #default="{ row }">
          <div class="flex items-center justify-center" v-if="row.type != 'folder'">
            <el-button type="primary" link @click="handleFilePreview(row)"> 预览 </el-button>
          </div>
        </template>
      </el-table-column> -->
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      @change="() => getDataList()"
      @size-change="handlePageSizeChange"
      v-show="total > 0"
      v-model:page="paginationParams.page"
      v-model:limit="paginationParams.page_size"
      :page-sizes="[15, 30, 50, 100]"
      :total="total">
    </BasePagination>
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import { ensureSaveToken } from '@/utils/chat/auth';
import { ref, onMounted } from 'vue';
import dayjs from 'dayjs';
import { chatGetFileList } from '@/api/chat';

// 文件大小格式化
function formatFileSize(size) {
  if (!size && size !== 0) return '-';
  const sizeNum = Number(size);
  if (isNaN(sizeNum)) return '-';
  if (sizeNum >= 1073741824) {
    // 满1G显示G
    return (sizeNum / 1073741824).toFixed(1) + 'G';
  } else if (sizeNum >= 1048576) {
    // 满1MB显示MB
    return (sizeNum / 1048576).toFixed(1) + 'MB';
  } else if (sizeNum >= 1024) {
    // 满1KB显示KB
    return (sizeNum / 1024).toFixed(1) + 'KB';
  } else {
    // 保留1位小数
    return sizeNum.toFixed(1) + 'B';
  }
}

// 生成知识库名称
// function formatKbsName(kbsInfo) {
//   if (!kbsInfo || !Array.isArray(kbsInfo) || kbsInfo.length === 0) return '';
//   return kbsInfo.map((item) => item.kb_name).join('、');
// }

// 自然排序
function naturalCompare(a, b) {
  const regex = /^(\d+)(.*)$/;
  const aMatch = a.match(regex);
  const bMatch = b.match(regex);
  // 提取开头的数字和剩余部分
  const aNum = aMatch ? parseInt(aMatch[1], 10) : null;
  const bNum = bMatch ? parseInt(bMatch[1], 10) : null;
  const aRest = aMatch ? aMatch[2] : a;
  const bRest = bMatch ? bMatch[2] : b;
  // 都有数字开头，按数字排序
  if (aNum !== null && bNum !== null) {
    if (aNum !== bNum) return aNum - bNum;
    // 数字相同，按剩余部分比较
    return aRest.localeCompare(bRest, 'zh-CN');
  }
  // 只有a有数字开头，a排在后面
  if (aNum !== null) return 1;
  // 只有b有数字开头，b排在后面
  if (bNum !== null) return -1;
  // 都没有数字开头，按中文拼音排序
  return a.localeCompare(b, 'zh-CN');
}

// 当前页排序
function sortTableData(data, prop, order) {
  return [...data].sort((a, b) => {
    const aVal = a[prop];
    const bVal = b[prop];
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    let comparison;
    // name 字段使用自然排序，其他字段使用普通排序
    if (prop === 'name') {
      comparison = naturalCompare(String(aVal), String(bVal));
    } else {
      comparison = aVal < bVal ? -1 : 1;
    }
    return order === 'ascending' ? comparison : -comparison;
  });
}

const SearchFormRef = ref(null);
const loading = ref(false);
const filterConfig = ref([]);
const total = ref(0);
const searchParams = ref({ keywords: '', parent_id: '' });
const paginationParams = ref({ page: 1, page_size: 15 });
const tableList = ref([]);
const rawTableList = ref([]); // 原始数据，用于排序
const sortParams = ref({ prop: '', order: '' }); // 排序参数
const breadcrumbList = ref([]); // 面包屑路径列表

// 重置搜索关键字并清空 SearchForm 输入，避免面包屑与列表状态不一致
function resetKeywords() {
  searchParams.value.keywords = '';
  SearchFormRef.value?.clearKeywords?.();
}

// 返回根目录
function handleBackToRoot() {
  searchParams.value.parent_id = '';
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  breadcrumbList.value = [];
  resetKeywords();
  getDataList();
}

// 点击面包屑返回到指定层级
function handleBackToFolder(index) {
  // 如果点击的是最后一个（当前目录），不做任何操作
  if (index === breadcrumbList.value.length - 1) return;
  // 保留到点击位置的路径
  breadcrumbList.value = breadcrumbList.value.slice(0, index + 1);
  searchParams.value.parent_id = breadcrumbList.value[index].id;
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  resetKeywords();
  getDataList();
}

// 搜索处理
const handleSearch = (params) => {
  paginationParams.value.page = 1;
  searchParams.value.keywords = params.keywords || '';
  getDataList();
};

// 分页数量变化处理
const handlePageSizeChange = () => {
  paginationParams.value.page = 1;
};

// 点击文件夹，进入文件夹
function handleFolderClick(row) {
  const hadKeyword = !!searchParams.value.keywords;
  resetKeywords();
  searchParams.value.parent_id = row.id;
  paginationParams.value.page = 1;
  sortParams.value = { prop: '', order: '' };
  // 从搜索进入文件夹时只保留当前层级，避免面包屑重复；正常逐级进入则追加
  if (hadKeyword) {
    breadcrumbList.value = [{ id: row.id, name: row.name }];
  } else {
    breadcrumbList.value.push({ id: row.id, name: row.name });
  }
  getDataList();
}

// 获取文件扩展名
function getFileExtFromRow(row) {
  if (row.extension) return row.extension.toLowerCase().replace(/^\./, '');
  if (row.name && typeof row.name === 'string') {
    const match = row.name.match(/\.([^./]+)$/);
    return match ? match[1].toLowerCase() : 'pdf';
  }
  return 'pdf';
}

// 点击文件预览
async function handleFilePreview(row) {
  const ext = getFileExtFromRow(row);
  await ensureSaveToken();
  const url = new URL(`/document/${row.id}`, CHAT_PROXY_URL);
  url.searchParams.set('ext', ext);
  url.searchParams.set('resource', 'files');
  console.log('handleFilePreview url ===>', url.toString());
  window.open(url.toString(), '_blank', 'noopener');
}

// 处理排序事件
function handleSortChange({ prop, order }) {
  sortParams.value = { prop, order };
  if (prop && order) {
    tableList.value = sortTableData(rawTableList.value, prop, order);
  } else {
    tableList.value = [...rawTableList.value];
  }
}

// 列表
const getDataList = () => {
  loading.value = true;
  chatGetFileList({
    ...searchParams.value,
    ...paginationParams.value,
    general: '1', // 通用文件
  })
    .then((res) => {
      // console.log('chatGetFileList res ===>', res);
      const files = res?.data?.files || [];
      rawTableList.value = files;
      // 如果有排序参数，应用排序，否则默认按照 name 字段正序排序
      if (sortParams.value.prop && sortParams.value.order) {
        tableList.value = sortTableData(files, sortParams.value.prop, sortParams.value.order);
      } else {
        tableList.value = sortTableData(files, 'name', 'ascending');
      }
      total.value = res?.data?.total || 0;
    })
    .finally(() => {
      loading.value = false;
    });
};

// 进入页面时 先调用saveToken
onMounted(async () => {
  try {
    await ensureSaveToken();
  } finally {
    // 无论成功或失败都继续后续逻辑
    getDataList();
  }
});
</script>
<style scoped lang="scss">
.pad-20 {
  padding: 20px;
}
// 使面包屑与搜索框平齐
:deep(.el-breadcrumb) {
  padding-top: 10px;
}
</style>
