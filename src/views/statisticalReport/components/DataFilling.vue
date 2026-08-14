<template>
  <div class="workBox w-full h-full flex flex-col mt-[-7px]" v-loading="loading">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
      <div class="header_title">{{ headerTitle }}</div>
    </div>
    <div class="workInfo_content h-full flex flex-col p-6">
      <div>
        <el-button type="primary" v-if="deadline == 0" plain @click="handleAdd" v-permission="'system:fillLn:addEditor'">新增</el-button>
      </div>
      <el-table :data="tableList" style="flex: 1" row-key="id" class="w-full" v-if="tableList.length > 0">
        <el-table-column type="selection" width="55" />
        <el-table-column align="center" label="序号" width="55" type="index" fixed />
        <!-- 项目名列 - 根据权限控制显示 -->
        <el-table-column v-if="showProjectNameColumn" align="center" prop="projectName" label="项目名" width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.projectName }}
          </template>
        </el-table-column>

        <!-- 标段号列 - 根据权限控制显示 -->
        <el-table-column v-if="showBidSectionColumn" align="center" prop="orgCode" label="标段号" width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.orgCode }}
          </template>
        </el-table-column>
        <template v-for="(item_, index) in getDynamicColumns" :key="index">
          <el-table-column align="center" :label="item_.label" :prop="item_.prop" show-overflow-tooltip>
            <template #default="{ row }">
              <!-- <template v-if="item_.prop === 'createTime'">
                {{ row.createTime }}
              </template> -->
              <template v-if="item_.prop === 'createBy'">
                {{ row.createBy.name }}
              </template>
              <template v-else-if="item_.prop === 'RISK_LEVEL'">
                <!-- 上传图片（多）、上传附件（多） -->
                {{ echoRisKLevelName(row[item_.prop]) }}
              </template>
              <template v-else-if="checkFieldTypeByValue(row[item_.prop]) > 1">
                <!-- 内置字段 风险等级  -->
                <p style="color: #409eff; cursor: pointer" @click="previewFiles(row[item_.prop])">
                  {{ row[item_.prop].length || '-' }}
                </p>
              </template>
              <template v-else>
                {{ row[item_.prop] || '-' }}
              </template>
            </template>
          </el-table-column>
        </template>

        <el-table-column align="center" fixed="right" label="操作" prop="fullName" width="150">
          <template #default="{ row }">
            <!-- v-permission="'system:fillLn:addEditor'" system:fillLn:delete -->
            <el-button link type="primary" @click="configurationEdit(row)" v-if="userIdentity.id === row.createBy.identityId && deadline == 0"
              >编辑</el-button
            >
            <el-button link type="primary" @click="configurationDetail(row)" v-permission="'system:fillLn:detail'">详情</el-button>
            <el-button link type="danger" @click="configurationDelete(row)" v-if="userIdentity.id === row.createBy.identityId">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-else description="暂无数据" />
      <BasePagination
        @change="() => srDataEntryPageFunc()"
        v-show="total > 0"
        v-model:page="paginationParams.pageNumber"
        v-model:limit="paginationParams.pageSize"
        :total="total">
      </BasePagination>
    </div>
    <!-- 新增/编辑/详情弹窗 -->
    <fillinFormDialog
      ref="fillinFormDialogRef"
      :managerOpts="managerOpts"
      :workerOpts="workerOpts"
      :bscSpecialSchemeOpts="bscSpecialSchemeOpts"
      :accidentOpts="accidentOpts"
      @save-success="srDataEntryPageFunc" />
    <!-- 图片/附件 弹窗 -->
    <previewFilesDialog ref="previewFilesDialogRef" />
  </div>
</template>

<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import fillinFormDialog from './fillinFormDialog.vue';
import previewFilesDialog from './previewFilesDialog.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { srDataEntryPage, srDataEntryPageFields, srDataEntryDelete } from '@/data/statisticalReport/fillinApi';
import { getExpertList, getBscSpecialSchemeList } from '@/data/gridManger/gridManger.js';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { transformFieldName, RISK_LEVEL } from './constants';
import { ref, onMounted, computed, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
// import { useSectionStore } from '@/store/sectionStore';
// import { router } from '@/router';
const fillinFormDialogRef = ref(null);
const previewFilesDialogRef = ref(null);
const router = useRouter();
const route = useRoute();
const tableList = ref([]);
// 动态表头
const tableHead = ref([]);
// 计算需要动态渲染的列（排除已单独处理的列）
const getDynamicColumns = computed(() => {
  return tableHead.value.filter((item) => item.prop !== 'projectName' && item.prop !== 'orgCode');
});
// 使用computed缓存权限判断结果，避免重复计算
const showProjectNameColumn = computed(() => getTitleType('projectName'));
const showBidSectionColumn = computed(() => getTitleType('bidSectionName'));
const loading = ref(false);

// 查当前标段下的人员 type - 1:管理人员 2:作业人员
const managerOpts = ref([]);
const workerOpts = ref([]);
const getExpertListApi = async (type) => {
  try {
    const { code, rows } = await getExpertList({
      orgIds: [userIdentity.value?.orgId],
      includeIdentityTypes: type === 1 ? [userIdentity.value?.type] : ['WORKER'],
    });
    if (code === 200 && rows.length !== 0) {
      const options = rows.map((item) => ({
        name: item.name,
        selectsId: item.id,
        value: item.id,
      }));
      if (type === 1) {
        managerOpts.value = options;
      } else {
        workerOpts.value = options;
      }
    }
    // console.log(`getExpertList ${type === 1 ? '管理人员' : '作业人员'} ===>`, rows);
  } catch (e) {
    console.error('获取人员列表失败:', e);
  }
};
// 危大工程名称（即 安全技术 - 危大工程 - 专项施工方案） 筛选项
const bscSpecialSchemeOpts = ref([]);
const getBscSpecialSchemeOpts = async () => {
  try {
    const { code, rows } = await getBscSpecialSchemeList({
      orgId: userIdentity.value?.orgId,
      orgIds: userIdentity.value?.orgId ? [userIdentity.value?.orgId] : [],
    });
    if (code === 200 && rows.length !== 0) {
      bscSpecialSchemeOpts.value = rows.map((item) => ({
        name: item.name,
        selectsId: item.id,
        value: item.id,
      }));
    }
  } catch (e) {
    console.error('获取事故类型失败:', e);
  }
};
// (可能导致的)事故类型 筛选项
const accidentOpts = ref([]);
const getAccidentOpts = async () => {
  try {
    const { code, data } = await managementList({
      managementDifferentiation: 'ACCIDENT_TYPE',
    });
    if (code === 200 && data.length !== 0) {
      accidentOpts.value = data.map((item) => ({
        name: item.managementTypeName,
        selectsId: item.id,
        value: item.id,
      }));
    }
  } catch (e) {
    console.error('获取事故类型失败:', e);
  }
};
// 风险等级 name 回显
const echoRisKLevelName = (val) => {
  const riskLevelItem = RISK_LEVEL.find((item) => item.value === val);
  return riskLevelItem?.name || '--';
};

// const router = router
// 返回事件
let fromPath = ref(null);
const headerTitle = ref();
const deadline = ref(0); //截止时间是否超出当前时间true 超出 false 未超出
function handleBack() {
  let routeUrl = router.resolve({
    path: fromPath.value,
  });
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(routeUrl.href, 'LANDUN_SYSTEM');
  window.close();
}
// 新增事件
const handleAdd = () => {
  fillinFormDialogRef.value.showDialog('add');
};
// 详情事件
const configurationDetail = (row) => {
  fillinFormDialogRef.value.showDialog('detail', row);
};
//编辑
const configurationEdit = (row) => {
  fillinFormDialogRef.value.showDialog('edit', row);
};
// 删除
const configurationDelete = (row) => {
  ElMessageBox.confirm('确认删除该数据填报吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    const res = await srDataEntryDelete([row.id]);
    if (res.code === 200) {
      ElMessage.success(res.msg || '删除成功');
      srDataEntryPageFunc();
    } else {
      ElMessage.error(res.msg || '删除失败');
    }
  });
};
// 图片/附件 预览
const previewFiles = (files) => {
  if (!files || files.length == 0) {
    ElMessage.warning(`无可预览${type == 'img' ? '图片' : '附件'}`);
    return;
  }
  previewFilesDialogRef.value.showDialog(files[0].moduleType == 'UPLOAD_IMAGE' ? 'img' : 'attachments', files);
};

// 字段值判断 主要针对 上传图片（多）、上传附件（多）
const checkFieldTypeByValue = (val) => {
  let valType = 1; // 1-默认直接展示 2-空数组展示‘--’ 3-图片或附件 4-其他数据数据
  if (val && Array.isArray(val)) {
    if (val.length) {
      valType = val[0].filePath ? 3 : 4; // 4暂时无用
    } else {
      valType = 2;
    }
  }
  return valType;
};

// 搜索参数
const searchParams = ref({
  name: '',
  orgIds: [userIdentity.value?.orgId],
  projectId: userIdentity.value?.projectId,
  configId: route.query.configId,
});
const paginationParams = reactive({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
// 分页查询数据填报
const srDataEntryPageFunc = async () => {
  loading.value = true;
  const res = await srDataEntryPage({
    ...paginationParams,
    ...searchParams.value,
  });
  loading.value = false;
  if (res.code === 200) {
    tableList.value = res.data.rows.map((item) => ({
      ...item,
      ...item.dynamicField,
    }));
    total.value = res.data.total || 0;
  } else {
    ElMessage.error(res.msg || '查询失败');
  }
};
const tableHeadFunc = async () => {
  const res = await srDataEntryPageFields({
    configId: route.query.configId,
  });
  if (res.code === 200) {
    tableHead.value = (res.data || []).map((item) => ({
      ...item,
      label: transformFieldName(item.label),
    }));
  } else {
    ElMessage.error(res.msg || '查询失败');
  }
};

onMounted(() => {
  // 获取管理人员
  getExpertListApi(1);
  // 获取作业人员
  getExpertListApi(2);
  // 危大工程名称
  getBscSpecialSchemeOpts();
  // 事故类型
  getAccidentOpts();

  tableHeadFunc();
  srDataEntryPageFunc();
  // 窗口标识
  // window.name = 'PEOPLE_ARCHIVES';
  // const urlParams = new URLSearchParams(window.location.search);
  headerTitle.value = route.query.headerTitle;
  fromPath.value = route.query.fromPath;
  deadline.value = route.query.deadline == 'true' ? '1' : '0';
  // curType.value = urlParams.get('curType');
  // initPageData();
});
</script>

<style lang="scss" scoped>
@use './deviceArchives.scss';
:deep(td:has(.flex-label)) {
  display: flex;
}

:deep(.custom-content) {
  display: flex;
  flex: 1;
  justify-content: space-between;
}
</style>
