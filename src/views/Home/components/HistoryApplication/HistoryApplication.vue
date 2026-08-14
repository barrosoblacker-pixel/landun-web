<script setup lang="ts">
/**
 * @description 历史申请信息组件
 * @author renYangLong
 */
import { useLoading } from '@/composables/useLoading';
import { delBidHistoryDetail, delProjectHistoryDetail, getProjectHistoryList, type HistoryApplicationVo } from '@/data/projectAccess';
import { onMounted, ref } from 'vue';
import ProjectInfo from './ProjectInfo.vue';
import BidSectionInfo from './BidSectionInfo.vue';
import HistoryDetail from './HistoryDetail.vue';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { HistoryApplicationStatusOptions } from '@/enums/userAuditEnum';
import { ElMessage, ElMessageBox } from 'element-plus';
const { loading: pageLoading, wrapLoading: wrapPageLoading } = useLoading();
const { loading: delLoading, wrapLoading: wrapDelLoading } = useLoading();

// 申请历史数据
const applicationList = ref<HistoryApplicationVo[]>([]);
// 获取历史申请列表参数
const params = ref({ pageNumber: 1, pageSize: 10 });

// 历史申请详情弹窗
const HistoryDetailRef = ref<InstanceType<typeof HistoryDetail> | null>(null);

// 获取历史申请详情
const handleGetApplication = (item: HistoryApplicationVo) => {
  HistoryDetailRef.value?.open(item);
};

// 删除历史申请
const handleDelete = (item: HistoryApplicationVo) => {
  wrapDelLoading(async () => {
    ElMessageBox.confirm('确定删除该申请信息？', '提示', { type: 'warning' }).then(async () => {
      if (item.type === 'PROJECT') {
        await delProjectHistoryDetail({ id: item.id ?? '' })
          .then(() => ElMessage.success('删除成功'))
          .finally(() => getHistoryList());
      } else if (item.type === 'ORG') {
        await delBidHistoryDetail({ id: item.id ?? '' })
          .then(() => ElMessage.success('删除成功'))
          .finally(() => getHistoryList());
      }
    });
  });
};

const getHistoryList = () => {
  wrapPageLoading(async () => {
    await getProjectHistoryList(params.value).then((res) => {
      applicationList.value = res?.data ?? [];
    });
  });
};

onMounted(() => {
  getHistoryList();
});
</script>
<template>
  <div class="pt-30px h-full overflow-hidden" v-loading="pageLoading">
    <template v-if="applicationList?.length">
      <div class="w-full h-full overflow-y-auto flex flex-col gap-15px">
        <div v-for="item in applicationList" :key="item.projectName" class="px-30px py-24px bg-[#F9F9F9] rounded-10px">
          <ProjectInfo :data="item" v-if="item.type === 'PROJECT'" />
          <BidSectionInfo :data="item" v-if="item.type === 'ORG'" />
          <div class="flex w-full justify-between items-center">
            <div class="flex justify-start gap-15px items-center">
              <DictTag round :options="objectToTagsEnum(HistoryApplicationStatusOptions)" :value="item.status ?? ''" />
              <div class="text-12px text-[#9CA0AD]">
                {{ `${item?.createBy?.name ?? ''}，${item.createTime ?? ''}提交` }}
              </div>
            </div>
            <div class="flex justify-start gap-10px items-center">
              <el-button link type="primary" @click="() => handleGetApplication(item)">{{ '详情' }}</el-button>
              <el-button link type="danger" :disabled="item.type === 'WAITING'" :loading="delLoading" @click="() => handleDelete(item)">{{
                '删除'
              }}</el-button>
            </div>
          </div>
        </div>
      </div>
    </template>
    <div v-else class="flex justify-center items-center w-full h-full py-20px text-[#B4BBC5]">{{ '暂无数据' }}</div>
    <HistoryDetail ref="HistoryDetailRef" />
  </div>
</template>
<style scoped lang="scss">
.customClass {
  border-radius: 50px !important;
}
</style>
