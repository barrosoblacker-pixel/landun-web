<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getLogsOperatingApi, getOperatingInstructionDetailApi } from '@/data/ManagementSystem/operating_instructionApi';
import type { equipmentFormVo, OperatingInstructionListVo, OperatingInstructionLogs } from '@/data/ManagementSystem/operating_instructionType';
import { ref } from 'vue';
const { loading, wrapLoading } = useLoading();
const { loading: logLoading, wrapLoading: wrapLogLoading } = useLoading();
const modelOpen = ref(false);
const formData = ref<equipmentFormVo>({});
const formRef = ref<ElFormInstance | null>(null);
const logsList = ref<OperatingInstructionLogs[]>([]);
const handleCancel = () => {
  modelOpen.value = false;
  formRef.value?.resetFields();
  formData.value = {};
};

const handleShow = async () => {
  getLogsList(formData.value.id ?? '');
};

const handleHide = async () => {
  logsList.value = [];
};

const getLogsList = (id: string) => {
  wrapLogLoading(async () => {
    await getLogsOperatingApi(id).then((res) => {
      logsList.value = res?.data ?? [];
    });
  });
};

const getDetailInfo = (id: string) => {
  wrapLoading(async () => {
    await getOperatingInstructionDetailApi({ id: id }).then((res) => {
      formRef.value?.resetFields();
      formData.value = res?.data ?? {};
    });
  });
};

defineExpose<{
  open: (row: OperatingInstructionListVo) => void;
}>({
  open: (row: OperatingInstructionListVo) => {
    modelOpen.value = true;
    getDetailInfo(row.id ?? '');
  },
});
</script>
<template>
  <DefaultDialog destroy-on-close v-model="modelOpen" title="详情" :before-close="handleCancel">
    <div class="w-full h-50vh overflow-hidden bg-[#FBFBFB] rounded-5px flex flex-col" v-loading="loading">
      <div class="w-full h-auto py-10px text-[16px] text-align-center pos-relative">
        {{ formData.name ?? '' }}
        <el-popover placement="bottom-end" :trigger="'click'" :show-arrow="false" :width="300" @show="handleShow" @hide="handleHide">
          <template #default>
            <el-timeline class="max-h-300px min-h-200px overflow-y-auto overflow-x-auto px-5px" v-loading="logLoading">
              <el-timeline-item
                v-for="(activity, index) in logsList"
                :key="activity.id"
                type="primary"
                :timestamp="`${index === logsList.length - 1 ? '创建人：' : '编辑人：'}${activity.createBy?.name ?? '-'}`">
                <span>{{ `${activity?.createTime}${index === logsList.length - 1 ? '(首次创建日期)' : '(更新日期)'}` }}</span>
              </el-timeline-item>
            </el-timeline>
          </template>
          <template #reference>
            <el-button type="warning" link class="pos-absolute right-10px">修订记录</el-button>
          </template>
        </el-popover>
      </div>
      <el-input type="textarea" v-model="formData.content" class="flex-1 no-border" disabled />
    </div>
  </DefaultDialog>
</template>
<style scoped lang="scss">
:deep(.no-border .el-textarea__inner) {
  background-color: transparent;
  min-height: 100% !important;
  box-shadow: none !important;
  resize: none;
}
</style>
