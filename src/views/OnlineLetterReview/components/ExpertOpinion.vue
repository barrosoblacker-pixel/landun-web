<script setup lang="ts">
import { ref } from 'vue';
import MoreFilled from '~icons/ep/more-filled';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import Fa6SolidReply from '~icons/fa6-solid/reply';
import searchName from '@/components/biz/inputSearch.vue';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { getExpertInfo, getExpertOpinionList } from '@/data/examination/examinationApi';
import { ArgumentContentOptions, ExpertResultTagsOptions } from '@/enums/examination';
import DictTag from '@/components/base/DictTag.vue';
import { objectToTagsEnum } from '@/utils/utils';
import type { StartExaminationVo } from '@/data/examination/examinationType';
import OpinionDialog from './OpinionDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import InitiateConfirm from './InitiateConfirm.vue';
import ExpertConfirmAgainView from './ExpertConfirmAgainView.vue';
interface ExpertInfoVo {
  type: string;
  data?: StartExaminationVo[];
}
const { loading, wrapLoading } = useLoading();
const { loading: expertListLoading, wrapLoading: wrapExpertListLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
const emit = defineEmits(['closeDrawer']);
const activeInfo = ref<StartExaminationVo>({});
const queryId = ref<string>('');
const drawerVisible = ref(false);
const visible = ref(false);
const OpinionDialogRef = ref<InstanceType<typeof OpinionDialog> | null>(null);
const InitiateConfirmRef = ref<InstanceType<typeof InitiateConfirm> | null>(null);
const ExpertConfirmAgainViewRef = ref<InstanceType<typeof ExpertConfirmAgainView> | null>(null);
const ExpertOpinionList = ref<StartExaminationVo[]>([]);
const expertInfo = ref<ExpertInfoVo[]>([]);
const { mapper } = ArgumentContentOptions;
const exportName = ref<string>('');

const isEditing = ref(false);

const actionType = ref('');
const drawerRef = ref();

const getExpertList = (id: string, name?: string) => {
  wrapLoading(async () => {
    await getExpertOpinionList({ reviewId: id, name: name }).then((res) => {
      ExpertOpinionList.value = res.data ?? [];
      activeInfo.value = res.data?.[0] ?? {};
    });
    await getExpertListInfo(activeInfo.value);
  });
};

const getExpertListInfo = async (data: StartExaminationVo) => {
  await getExpertInfo({ reviewId: data?.reviewId ?? '', planId: data?.planId ?? '' }).then((res) => {
    expertInfo.value = [];
    const leader = res.data?.find((item) => item.leaderFlag);
    const memberInfo = res.data?.filter((item) => !item.leaderFlag) ?? [];
    if (leader) expertInfo.value.push({ type: 'leader', data: [{ ...leader }] });
    if (memberInfo?.length) expertInfo.value.push({ type: 'member', data: [...memberInfo] });
  });
};

const searchChange = () => {
  getExpertList(queryId.value, exportName.value?.length ? exportName.value : undefined);
};

const handleChange = (row: StartExaminationVo) => {
  activeInfo.value = row;
  wrapExpertListLoading(async () => {
    await getExpertListInfo(row);
  });
};

const resetForm = () => {
  visible.value = false;
  isEditing.value = false;
  if (!drawerRef.value) return;
  drawerRef.value.resetFields();
};

const handleViewOpinion = (row: StartExaminationVo) => {
  OpinionDialogRef.value?.openOpinionDialog('view', row);
};

const handleInitiateConfirm = () => {
  InitiateConfirmRef.value?.openExpertConfirmDialog(activeInfo.value);
};

const handleViewConfirmAgain = (id: string) => {
  ExpertConfirmAgainViewRef.value?.openExpertConfirmDialog(id);
};

function openDrawer(type: string, id: string) {
  actionType.value = type;
  drawerVisible.value = true;
  queryId.value = id;
  getExpertList(id);
}

const goBack = () => {
  drawerVisible.value = false;
  resetForm();
  emit('closeDrawer');
};

defineExpose<{
  openDrawer: (type: string, id: string) => void;
}>({
  openDrawer,
});
</script>
<template>
  <!-- 消防设施检查记录 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :with-header="false">
      <div class="flex h-full overflow-hidden flex-col" v-loading="loading">
        <div class="pb-4 flex items-center gap-x-10px">
          <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack">返回</el-button>
          <span class="h-full" style="font-size: 15px">专家意见</span>
        </div>
        <div class="flex-1 flex gap-x-40px overflow-hidden">
          <div class="flex items-center flex-col rounded-md bg-[#F7F7F7]">
            <searchName
              v-model="exportName"
              class="rounded-se-xl py-3"
              input-width="248px"
              hintText="名称"
              @search-change="searchChange"
              @search-click="searchChange" />
            <div class="h-full bg-[#F7F7F7] overflow-y-auto overflow-x-hidden p-15px rounded-10px w-300px flex flex-col gap-10px flex-1">
              <div
                class="text-13px w-full border-0 flex flex-col gap-y-8px bg-[#fff] p-15px rounded-10px card"
                v-for="o in ExpertOpinionList"
                :key="o.id"
                :class="{ selected: activeInfo.id === o.id }"
                @click="() => handleChange(o)">
                <div class="flex justify-between">
                  <div class="truncate pr-20px">
                    <el-tooltip :content="o.name" placement="top-start">
                      {{ o.name }}
                    </el-tooltip>
                  </div>
                  <el-popover placement="bottom" trigger="click" popper-class="my-custom-popover">
                    <template #reference>
                      <el-icon class="ml-0 w-10">
                        <MoreFilled class="cursor-pointer" />
                      </el-icon>
                    </template>
                    <div class="flex flex-col flex-wrap">
                      <AppViewer :viewer-type="'custom'" :file-url="activeInfo?.planUrl ?? ''" autoWidth>
                        <template #custom>
                          <div class="w-full flex justify-center"><el-button link type="primary" class="mb-1">查看评审资料</el-button></div>
                        </template>
                      </AppViewer>
                      <el-button
                        link
                        type="primary"
                        :disabled="o?.generalConclusion !== 'AMENDMENT_AFTER_PASSED'"
                        class="mb-1"
                        @click="() => handleInitiateConfirm()"
                        >专家组长二次确认</el-button
                      >
                      <el-button link type="primary" class="mb-1">导出</el-button>
                    </div>
                  </el-popover>
                </div>
                <div>
                  <el-tooltip :content="mapper[o.type ?? ''] ?? ''">
                    <span class="w-full truncate">{{ mapper[o.type ?? ''] ?? '-' }}</span>
                  </el-tooltip>
                </div>
                <div>评审得分：{{ o.score }}</div>
                <div class="flex items-center">
                  <span>论证结论：</span>
                  <DictTag :size="'small'" :options="objectToTagsEnum(ExpertResultTagsOptions)" :value="o.generalConclusion ?? ''" />
                </div>
                <div>评审总意见：<el-button link type="primary" @click="() => handleViewOpinion(o)">查看</el-button></div>
                <div>专家组长确认：<el-button link type="primary" @click="() => handleViewConfirmAgain(o.id ?? '')">查看</el-button></div>
              </div>
            </div>
          </div>

          <div class="flex-1 overflow-x-hidden px-50px overflow-y-auto flex flex-col gap-y-24px" v-loading="expertListLoading">
            <template v-for="(item, _index) in expertInfo" :key="_index + 'expert'">
              <div class="w-full">
                <el-row class="pb-3">
                  <el-col :span="24" class="text-sm">{{ item.type === 'leader' ? '专家组长' : '专家组员' }}</el-col>
                </el-row>
                <div class="details-box" v-for="inner in item?.data" :key="inner.id">
                  <el-row class="pb-6" :gutter="40">
                    <el-col :span="8">
                      <span>姓名：</span>
                      <span>{{ inner?.expertName ?? '-' }}</span>
                    </el-col>
                    <el-col :span="8" v-if="userIdentity?.type === 'ADMIN'">
                      <span>评分：</span>
                      <span>{{ inner?.score ?? '-' }}</span>
                    </el-col>
                    <el-col :span="8">
                      <span>专业：</span>
                      <span>{{ inner?.major ?? '-' }}</span>
                    </el-col>
                  </el-row>
                  <el-row class="pb-6">
                    <el-col :span="24">
                      <span>论证意见：</span>
                      <span>{{ inner?.opinion ?? '-' }}</span>
                    </el-col>
                  </el-row>
                  <el-row class="pb-6">
                    <el-col :span="24">
                      <span>附件：</span>
                      <AppViewer :viewer-type="'file'" :file-list="inner?.annexList ?? []" />
                    </el-col>
                  </el-row>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </DrawerDialog>
    <OpinionDialog ref="OpinionDialogRef" />
    <InitiateConfirm ref="InitiateConfirmRef" />
    <ExpertConfirmAgainView ref="ExpertConfirmAgainViewRef" />
  </div>
</template>

<style scoped lang="scss">
:deep(.search-input) {
  .el-input__wrapper {
    border-radius: 20px !important;
    height: 35px;
  }
}
.card.selected {
  box-shadow: 0px 0px 10px rgb(123, 123, 119, 0.5);
}
.card:hover {
  box-shadow: 0px 0px 10px rgb(123, 123, 119, 0.5);
}

.details-box {
  border-radius: 8px;
  background-color: #f8f9fa;
  padding: 20px 35px 0 35px;
  font-size: 14px;
  // padding: 0 ;
}
</style>
