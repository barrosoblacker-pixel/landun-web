<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getAuditHistory, reuseAuditHistory } from '@/data/hazardReport/hazard_reportApi';
import { AuditWayOption, CategoryTypeLabel } from '@/data/hazardReport/hazard_reportType';
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { $enum } from 'ts-enum-util';
import { computed, ref } from 'vue';
import { useRequest } from 'vue-request';

const props = defineProps<{
  categoryId: string;
  typeId: string;
  type: string;
}>();
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, departmentId, projectId } = userIdentity.value || {};
const { projectId, sectionId } = storeToRefs(useSectionStore());

const {
  data: auditConfigHistoryData,
  loading,
  runAsync: runAuditHistory,
  refreshAsync: refreshAuditHistory,
} = useRequest(getAuditHistory, {
  manual: true,
});

const { loading: reuseAuditHistoryLoading, runAsync: runReuseAuditHistory } = useRequest(reuseAuditHistory, {
  manual: true,
  onSuccess: refreshAuditHistory,
});

const originData = computed(() => auditConfigHistoryData.value?.data);

const currentData = computed(() => originData.value?.filter((item) => item.used?.toString() === '1'));
const historyData = computed(() => originData.value?.filter((item) => item.used?.toString() !== '1'));

const activeDetailData = computed(() => originData.value?.find((item) => item.id === editingId.value));

// whenBidLoaded(async () => {
//   await
runAuditHistory({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  categoryId: props.categoryId.toString(),
  typeId: props.typeId,
  type: props.type,
});
// });

async function submitReuse(id: string) {
  await ElMessageBox.confirm('是否启用？');
  await runReuseAuditHistory(id);
  ElMessage({
    message: '启用成功',
    type: 'success',
  });
}

const auditWayOptions = $enum(AuditWayOption).map((value, label) => ({
  value: value.toString(),
  label,
}));

const numList = ['', '一', '二', '三'];

const shouldShowDetail = ref(false);
const editingId = ref('');

function openDetail(id: string) {
  shouldShowDetail.value = true;
  editingId.value = id;
}
</script>

<template>
  <div>
    <el-form v-loading="loading || reuseAuditHistoryLoading">
      <div class="grid grid-cols-1 gap-4">
        <el-form-item label="当前应用" label-position="top">
          <div class="flex flex-col gap-4 w-full">
            <el-card v-for="item in currentData" :key="item.id" class="w-full" shadow="never">
              <div class="w-full flex flex-row justify-between">
                <el-text>{{ item.createTime }} 由 {{ item?.createBy?.name }} 配置</el-text>
                <el-button type="primary" link @click="openDetail(item.id!)">详情</el-button>
              </div>
            </el-card>
          </div>
        </el-form-item>
        <el-form-item label="历史配置" label-position="top">
          <div class="flex flex-col gap-4 w-full">
            <el-card v-for="item in historyData" :key="item.id" class="w-full" shadow="never">
              <div class="w-full flex flex-row justify-between">
                <el-text>{{ item.createTime }} 由{{ item?.createBy?.name }}配置</el-text>
                <div>
                  <el-button type="warning" link @click="submitReuse(item.id!)">重新启用</el-button>
                  <el-button type="primary" link @click="openDetail(item.id!)">详情</el-button>
                </div>
              </div>
            </el-card>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <DefaultDialog title="详情" v-model="shouldShowDetail" destroy-on-close>
      <div>
        <el-form v-loading="loading">
          <div class="grid grid-cols-2 gap-4">
            <template v-if="props.type != '1'">
              <el-form-item label="名称：">{{ activeDetailData?.name }}</el-form-item>
              <el-form-item :label="CategoryTypeLabel[Number(type)] + '类别：'">{{ activeDetailData?.categoryName ?? '-' }}</el-form-item>
              <el-form-item :label="CategoryTypeLabel[Number(type)] + '类型：'">{{ activeDetailData?.typeName ?? '-' }}</el-form-item>
            </template>
            <el-form-item label="多人审批方式：">{{ auditWayOptions.find((item) => item.value === activeDetailData?.way)?.label }}</el-form-item>
            <el-form-item label="创建人：">{{ activeDetailData?.createBy?.name }}</el-form-item>
            <el-form-item label="创建时间：">{{ activeDetailData?.createTime }}</el-form-item>
            <template v-for="(item, index) in activeDetailData?.steps!" :key="index">
              <el-form-item class="col-span-2" :label="numList[index] + '级审核：'">
                <template v-for="(it, idx) in item" :key="it.sort">
                  {{ it.orgName }}-{{ it.userName }}（{{ it.deptName }}/{{ it.postName }}）{{ idx === item.length - 1 ? '' : '、' }}
                </template>
              </el-form-item>
            </template>
          </div>
        </el-form>
      </div>
    </DefaultDialog>
  </div>
</template>
