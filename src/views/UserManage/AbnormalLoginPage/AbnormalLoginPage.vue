<script setup>
import { ref, reactive, onMounted } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import AbnormalInfo from './components/AbnormalInfo.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { download } from '@/utils/utils';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { MonitoringAccountTypeOptions, loginTypeOptions } from './abnormalEmus';
import { getTableListService, abnormalAccount, cancelMonitoring, importanceMonitoring } from '@/data/abnormalLogin/abnormalLogin.js';
import BasePagination from '@/components/base/BasePagination.vue';
const tableLoading = ref(false);
const accountInfoLoading = ref(false);
const selectedRow = ref([]);
const tableData = ref([]);
const total = ref(0);
const searchData = ref({});
const accountInfo = ref([]);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const exportBtn = async () => {
  if (selectedRow.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行下载');
    return;
  }
  const ids = selectedRow.value.map((item) => item.id);
  await download('/abnormalAccount/export', { ids });
};

const filterConfig = reactive([
  { label: '账号', key: 'loginAccount', type: 'input', props: { placeholder: '请输入' } },
  { label: '姓名', key: 'userName', type: 'input', props: { placeholder: '请输入' } },
  { label: '地区', key: 'location', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '创建时间',
    key: 'recordTime',
    type: 'date',
    props: {
      placeholder: '请输入',
      type: 'daterange',
      startPlaceholder: '开始时间',
      endPlaceholder: '结束时间',
      valueFormat: 'YYYY-MM-DD',
    },
  },
  { label: '监控类型', key: 'types', type: 'checkbox', props: { placeholder: '请选择' }, options: MonitoringAccountTypeOptions },
  { label: '操作类型', key: 'recordTypes', type: 'checkbox', props: { placeholder: '请选择' }, options: loginTypeOptions },
]);
const handleSearch = (params) => {
  if (params.recordTime) {
    params.recordTimeStart = params.recordTime[0];
    params.recordTimeEnd = params.recordTime[1];
  }
  delete params.recordTime;
  searchData.value = params;
  getTableList();
};
// 列表选择
function handleSelected(selection) {
  selectedRow.value = selection || [];
}

// 获取账号列表
function getTableList() {
  tableLoading.value = true;
  // 避免修改原始数据
  const requestData = { ...searchData.value };
  if (Array.isArray(requestData.types)) {
    requestData.types = requestData.types.join(',');
  }
  if (Array.isArray(requestData.recordTypes)) {
    requestData.recordTypes = requestData.recordTypes.join(',');
  }
  getTableListService({ ...requestData, ...paginationParams.value })
    .then((res) => {
      total.value = res.data.total || 0;
      tableData.value = res.data.rows || [];
      selectedRow.value = [];
    })
    .finally(() => {
      tableLoading.value = false;
    });
}

function abnormalAccountData() {
  accountInfoLoading.value = true;
  abnormalAccount()
    .then((res) => {
      accountInfo.value = res.data;
    })
    .finally(() => {
      accountInfoLoading.value = false;
    });
}
// 监控按钮
const dialogTitle = ref('');
const dialogVisible = ref(false);
const handleMonitor = (type) => {
  // ElMessage.warning('功能开发中~');
  dialogTitle.value = type;
  dialogVisible.value = true;
};
const dialogClosed = () => {
  dialogVisible.value = false;
};
const submitForm = () => {
  const loginAccounts = selectedRow.value.map((item) => item.loginAccount);

  if (dialogTitle.value === '重点监控') {
    importanceMonitoring(loginAccounts).then((res) => {
      ElMessage.success(res.msg);
      dialogClosed();
      getTableList();
      abnormalAccountData();
    });
  } else if (dialogTitle.value === '取消监控') {
    cancelMonitoring(loginAccounts).then((res) => {
      ElMessage.success(res.msg);
      dialogClosed();
      getTableList();
      abnormalAccountData();
    });
  }
};

onMounted(() => {
  getTableList();
  abnormalAccountData();
});
</script>
<template>
  <div class="w-full h-full flex flex-col gap-2">
    <div class="normalBox w-full h-60">
      <div class="left" v-loading="accountInfoLoading">
        <div class="normalBox_card" v-for="item in accountInfo" :key="item.key">
          <div class="cardRow">{{ item.key }}</div>
          <div class="num" :class="{ redNum: item.key === '重点监控账号' }">
            {{ item.num }}
          </div>
        </div>
      </div>
      <div class="rightEcharts w-full">
        <AbnormalInfo />
      </div>
    </div>
    <SearchForm :formConfig="filterConfig" @search="handleSearch" placeholder="姓名/手机号" :customKey="'likeName'" class="mt-4">
      <template #buttonGroup>
        <div>
          <WithPermission :menuCode="'AbnormalloginExport'">
            <el-button @click="exportBtn" type="primary" plain>导出</el-button>
          </WithPermission>
          <WithPermission :menuCode="'AbnormalloginExport'">
            <el-button @click="handleMonitor('重点监控')" :disabled="selectedRow.length == 0" type="primary" plain>重点监控</el-button>
          </WithPermission>
          <WithPermission :menuCode="'AbnormalloginExport'">
            <el-button @click="handleMonitor('取消监控')" :disabled="selectedRow.length == 0" type="primary" plain>取消监控</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table style="flex: 1" v-loading="tableLoading" :data="tableData" row-key="id" @selection-change="handleSelected" body-class="tableBox">
      <el-table-column type="selection" width="50" />
      <el-table-column label="序号" align="center" type="index" width="60" />
      <el-table-column label="姓名" prop="userName" align="center" width="150">
        <template #default="{ row }">
          <div class="flex">
            <div v-if="row.monitoringAccountType == 'IMPORTANCE'" class="bg-red w-24px h-24px rounded-[14px] flex justify-center items-center">
              <div class="text-[#ffffff]">重</div>
            </div>
            <div v-if="row.monitoringAccountType == 'ABNORMAL'" class="bg-[#F6883F] w-24px h-24px rounded-[14px] flex justify-center items-center">
              <div class="text-[#ffffff]">异</div>
            </div>
            <div class="ml-10px">
              {{ row.userName }}
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="手机号" prop="loginAccount" align="center" width="200"> </el-table-column>
      <el-table-column label="IP" prop="ip" align="center"> </el-table-column>
      <el-table-column label="地区" prop="location" align="center"> </el-table-column>
      <el-table-column label="操作系统" prop="os" align="center"> </el-table-column>
      <el-table-column label="浏览器/手机型号" prop="browser" align="center" width="200"> </el-table-column>
      <el-table-column label="操作时间" prop="recordTime" align="recordTime" width="150"> </el-table-column>
      <el-table-column label="操作类型" align="recordTypes" width="150">
        <template #default="{ row }">
          <span>{{ row.loginType === 'LOGOUT' ? '登出' : '登录' }}</span>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 sss"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getTableList" />
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body width="38vw" @close="dialogClosed">
      <div class="leading-relaxed text-[16px] px-2 py-4">
        确认添加
        <span class="text-[#2289F7]">
          “<span v-for="(item, index) in selectedRow" :key="item.id"
            >{{ item.userName }}（{{ item.loginAccount }}）<template v-if="index < selectedRow.length - 1">、</template></span
          >”
        </span>
        为{{ dialogTitle }}账号？
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<style scoped lang="scss">
.normalBox {
  display: flex;
  flex-direction: row;
  align-items: center;

  .left {
    width: 20%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    .normalBox_card {
      width: 100%;
      box-sizing: border-box;
      flex: 1;
      height: 100px;
      background-color: #f9f9f9;
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 10px;
      .num {
        color: #1890ff;
        font-size: 24px;
        font-weight: 600;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .redNum {
        color: #f63226;
      }
    }
  }
}
.sss {
  // background-color: red;
  width: 100%;
  height: 100px;
}
</style>
