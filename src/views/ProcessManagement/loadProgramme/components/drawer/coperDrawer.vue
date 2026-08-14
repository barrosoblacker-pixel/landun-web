<template>
  <DrawerDialog size="30%" v-model="visible" destroy-on-close :before-close="saveCopy">
    <template #header>
      <div class="text_box">抄送节点配置</div>
    </template>
    <div class="demo-drawer__content">
      <div class="flex mt-5px gap-x-3px">
        <span class="text-[red]">*</span>
        <div class="text_box">抄送至人员</div>
      </div>
      <el-input ref="inputRef" placeholder="请选择抄送人" :disabled="readonly" v-model:value="inputValue" @click="onClick" />
      <SelectUserByIdentity ref="SelectUserByIdentityRef" allSection :projectId="userIdentity.projectId ?? ''" @confirm="handleCopyChange" />
    </div>
  </DrawerDialog>
</template>
<script setup>
import { useApprovalStore } from '@/store/approval';
import $func from '@/utils/approval';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { storeToRefs } from 'pinia';
import { computed, ref, watch, nextTick } from 'vue';
import SelectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import { useUserStore } from '@/store/userStore';
import { isEmpty } from 'lodash';
const { userIdentity } = storeToRefs(useUserStore());
const SelectUserByIdentityRef = ref(null);
defineProps({
  readonly: {
    type: Boolean,
    default: () => false,
  },
});
const store = useApprovalStore();
const { openModelType, coperConfig1 } = storeToRefs(store);
const { setOpenModelType, setCoperConfig } = store;
const visible = computed({
  get: () => openModelType.value === '4',
  set: (val) => setOpenModelType(val),
});
// 抄送节点配置
const coperConfig = ref({});
// 抄送节点选中数据
const copyCheckList = ref([]);
// 抄送人id
const eventId = ref(undefined);
const inputValue = computed({
  get: () => copyCheckList.value.map((item) => item?.name).join(','),
  set: (val) => (copyCheckList.value = val),
});

const onClick = () => {
  SelectUserByIdentityRef.value?.open(coperConfig1.value?.value?.nodeUserList ?? []);
};

watch(
  coperConfig1,
  (val) => {
    if (visible.value) {
      nextTick(() => {
        coperConfig.value = val;
        copyCheckList.value = val.value.nodeUserList || [];
        eventId.value = val.value.eventId ? JSON.parse(val.value.eventId) : undefined;
      });
    }
  },
  { deep: true }
);

const handleCopyChange = (val) => {
  const { rawData, displayText } = val;
  inputValue.value = displayText;
  const checkedList = isEmpty(rawData) ? [] : Object.values(rawData).flat();
  copyCheckList.value = checkedList?.map((item) => ({
    accountId: item?.accountId,
    departmentName: item?.departmentName,
    departmentId: item?.departmentId,
    id: item?.id,
    orgId: item.orgId,
    orgName: item?.orgName,
    name: item?.name,
    postName: item?.postName,
    postId: item?.postId,
    roleName: item?.roleName,
    roleId: item?.roleId,
    status: item?.status,
    type: item?.type,
    phoneNumber: item?.phoneNumber,
    idNumber: item?.idNumber,
    approveStatus: item?.approveStatus,
    isUser: item.isUser,
  }));
  eventId.value = JSON.stringify(val?.rawData);
};

const saveCopy = () => {
  let config = { ...coperConfig.value.value, eventId: JSON.stringify(eventId.value), nodeUserList: copyCheckList.value };
  setCoperConfig({
    value: { ...config, error: $func.coperStr(config) === '发起人自选' ? true : false },
    flag: true,
    id: coperConfig.value.id,
  });
  eventId.value = undefined;
  setOpenModelType(null);
};
</script>

<style lang="scss" scoped>
.set_copyer {
  .copyer_content {
    padding: 20px 20px 0;

    .el-button {
      margin-bottom: 20px;
    }

    .el-checkbox {
      margin-bottom: 20px;
    }
  }
}

.text_box {
  color: #606266;
  font-size: 14px;
  font-weight: bold;
}
</style>
