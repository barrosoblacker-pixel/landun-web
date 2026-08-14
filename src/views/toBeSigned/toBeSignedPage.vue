<template>
  <div class="toBeSigned_page mx-auto w-full h-full overflow-hidden flex flex-col" v-loading="tableLoading">
    <!-- 操作按钮组及筛选 -->
    <SearchForm :customKey="'keywords'" :form-config="formConfig" @search="handleQuery" placeholder="姓名">
      <template #buttonGroup>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="backFn">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div class="text-lg">待我签字</div>
        </div>
      </template>
    </SearchForm>
    <el-scrollbar class="flex-1">
      <div class="tableBox" v-if="dataList.length">
        <div class="dataBox" v-for="(item, index) in dataList" :key="index">
          <div class="dataBox_left">
            <div class="rowBox">签字类型：{{ SIGN_TYPE_OPTIONS[item.type] || '' }}</div>
            <div class="rowBox flex">
              状态：<DictTag
                class="text-tag"
                effect="light"
                round
                :options="objectToTagsEnum(globalSignStatusTagsOptions)"
                :value="String(item?.status ?? '-')" />
            </div>
            <div class="rowBox">提交人：{{ item?.createBy?.name || '-' }}</div>
            <div class="rowBox">提交时间：{{ item?.createTime || '-' }}</div>
            <div class="rowBox" style="color: #9fa19f">{{ item?.projectName }}-{{ item?.orgCode }}</div>
          </div>
          <div class="dataBox_right">
            <el-button type="warning" v-show="item?.status != 'SIGNED'" link @click="showSignDialog(item, 'SIGN')"> 签字 </el-button>
            <el-button type="primary" link @click="showSignDialog(item, 'DETAIL')"> 详情 </el-button>
            <el-button type="danger" v-show="item?.status == 'SIGNED'" link @click="deleteDangerFunc(item)"> 删除 </el-button>
          </div>
        </div>
      </div>
      <div class="tableBox" v-else>
        <el-empty description="暂无数据" />
      </div>
    </el-scrollbar>
    <BasePagination
      class="pt-6 flex justify-end"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total"
      @change="getDataList" />
    <manageUserSign ref="manageUserSignRef" @refreshData="getDataList" />
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue';
import manageUserSign from './components/manageUserSign.vue';
import { listWaitSignService, delWaitSignService } from '@/data/waitSign';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { SIGN_TYPE_OPTIONS, globalSignStatusOptions, globalSignStatusTagsOptions } from '@/enums/global';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { router } from '@/router';
const total = ref(0);
const { userIdentity } = storeToRefs(useUserStore());
const searchData = ref({});
const dataList = ref([]);
const tableLoading = ref(false);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const formConfig = reactive([
  { label: '项目名称', key: 'projectName', type: 'input', props: { placeholder: '请输入' } },
  { label: '标段号', key: 'orgCode', type: 'input', props: { placeholder: '请输入' } },
  { label: '单位名称', key: 'orgName', type: 'input', props: { placeholder: '请输入' } },
  { label: '状态', key: 'statusList', type: 'checkbox', options: globalSignStatusOptions?.options },
]);
// 返回
function backFn() {
  router.back();
}
function handleQuery(params) {
  paginationParams.value.pageNumber = 1;
  searchData.value = params || {};
  getDataList();
}
// 获取待我签字
function getDataList() {
  tableLoading.value = true;
  listWaitSignService({ ...searchData.value, ...paginationParams.value, forwardId: userIdentity.value?.id })
    .then((res) => {
      total.value = res.data?.total || 0;
      dataList.value = res.data?.rows || [];
    })
    .finally(() => {
      tableLoading.value = false;
    });
}
const manageUserSignRef = ref(null);
// 签订处理-map（根据签订类型匹配）
let signConfig = {
  MANAGER_LIABILITY: {
    action: (data, type) => {
      if (data.disable == 1) {
        ElMessage.warning('签订已失效!');
        return;
      }
      manageUserSignRef.value.showDrawer(data, type);
    },
    del: (row) => {
      ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
        await delWaitSignService(row.id).then(() => {
          tableLoading.value = true;
          ElMessage.success('操作成功!');
          getDataList();
        });
      });
    },
  },
};
// 打开签订弹窗
function showSignDialog(data, type) {
  signConfig[data.type]?.action(data, type);
}
const deleteDangerFunc = (row) => {
  signConfig[row.type]?.del(row);
};
onMounted(() => {
  getDataList();
});
</script>
<style scoped lang="scss">
.toBeSigned {
  .title {
    font-size: 16px;
    // font-weight: 600;
  }
}
.toBeSigned_page {
  display: flex;
  flex-direction: column;
  width: 70vw;
  height: 88vh;
  background-color: #ffffff;
  border-radius: 20px;
  padding: 12px;
  .tableBox {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    padding: 0 12px;
    .dataBox {
      display: flex;
      background-color: #f9f9f9;
      padding: 12px;
      border-radius: 10px;
      &_right {
        width: 15%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      &_left {
        flex: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        .rowBox {
          width: 24%;
        }
      }
    }
  }
}
</style>
