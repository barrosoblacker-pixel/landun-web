<template>
  <div>
    <!-- 新增/编辑记录弹窗 -->
    <DefaultDialog
      destroy-on-close
      append-to-body
      :lock-scroll="false"
      ref="addRecordDialogRef"
      title="关联签认记录"
      v-model="signDialogVisible"
      width="800px"
      @close="signDialogVisibleClose"
      class="addRecordDialogClass">
      <div class="w-full h-400px">
        <div class="mb-4" v-if="dialogType != 'details'">
          <span>创建时间：</span>
          <el-date-picker
            @change="signDateFunc"
            value-format="x"
            v-model="signDate"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期" />
        </div>

        <el-table ref="signTableRef" :data="signList" style="width: 100%; height: 340px" @selection-change="handleSelectionSignChange" row-key="id">
          <el-table-column type="selection" width="55" fixed v-if="dialogType != 'details'" />
          <el-table-column prop="name" align="center" label="名称" />
          <el-table-column prop="createBy.name" align="center" label="创建人" />
          <el-table-column prop="createTime" width="180" align="center" label="创建时间" />
          <el-table-column prop="id" label="操作">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleSignRecord('details', row)">详情 </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="flex justify-between items-center w-full" v-if="dialogType != 'details'">
          <div class="text-[14px] flex items-center">
            已选择
            <p class="text-[#0079fd]">{{ selectedSignUsers.length ?? '0' }}</p>
            条
          </div>
          <div style="text-align: center">
            <el-button @click="signDialogVisibleClose">取 消</el-button>
            <el-button type="primary" @click="signDialogVisibleConfirm">确定</el-button>
          </div>
        </div>
      </template>
    </DefaultDialog>
    <!-- 签认记录 弹窗 -->
    <SignRecordDialog ref="signRecordDialogRef" />
  </div>
</template>

<script setup>
import SignRecordDialog from '../../onSite/component/signRecordDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref, defineEmits } from 'vue';
import { useRecordSignList } from '@/data/safetyFunds/usagePage.js';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const emit = defineEmits(['signDialogVisibleConfirm']);

const signRecordDialogRef = ref(null);
// 打开签认记录
const handleSignRecord = (type, row) => {
  signRecordDialogRef.value.handleDrawerVisible(type, row.id);
};
/**
 * 签认记录
 */
const signList = ref([]);
const selectedSignUsers = ref([]);
const signDialogVisible = ref(false);
const signDate = ref([]);
/**
 * 选择签认记录
 */
const handleSelectionSignChange = (val) => {
  selectedSignUsers.value = val;
};
// 选择时间
const signDateFunc = () => {
  useRecordSignListFunc();
};
const signTableRef = ref(null);
const selectDefaultRows = () => {
  if (signTableRef.value && selectedSignUsers.value.length > 0) {
    // 先清空已有选择
    signTableRef.value.clearSelection();

    // 遍历已选择的记录，勾选对应的表格行
    selectedSignUsers.value.forEach((selected) => {
      // 找到表格数据中对应的记录（通过id匹配）
      const matchedRow = signList.value.find((row) => row.id === selected.id);
      if (matchedRow) {
        signTableRef.value.toggleRowSelection(matchedRow, true);
      }
    });
  }
};
const useRecordSignListFunc = async () => {
  console.log('signDate.value', signDate.value);

  const res = await useRecordSignList({
    orgIds: [userIdentity.value.orgId],
    startTime: signDate.value?.[0],
    endTime: signDate.value?.[1],
    projectId: userIdentity.value.projectId,
    auditStatusList: ['PASSED'],
  });
  if (res.code === 200) {
    signList.value = res.data;
  }
};
// 打开弹窗
const dialogType = ref('');
const signDialogVisibleOpen = async (val, type) => {
  dialogType.value = type;
  if (type === 'details' && val.length != 0) {
    signDate.value = [];
    signList.value = val;
  } else {
    selectedSignUsers.value = val;
    await useRecordSignListFunc();
    // 等待弹窗和表格渲染完成后再执行勾选
    selectDefaultRows();
  }
  signDialogVisible.value = true;
};
// 关闭弹款
const signDialogVisibleClose = () => {
  signDialogVisible.value = false;
  signDate.value = [];
  selectedSignUsers.value = [];
};
// 确定  抛出选择的签认记录
const signDialogVisibleConfirm = () => {
  emit('signDialogVisibleConfirm', selectedSignUsers.value);
  signDialogVisibleClose();
};
defineExpose({
  signDialogVisibleOpen,
});
</script>

<style lang="scss" scoped>
:global(.addRecordDialogClass .el-dialog__footer) {
  border-top: 1px solid #dcdfe6 !important;
}
</style>
