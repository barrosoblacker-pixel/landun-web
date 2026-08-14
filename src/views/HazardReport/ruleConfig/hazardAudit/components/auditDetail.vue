<script setup lang="ts">
import { getAuditConfigDetail } from '@/data/hazardReport/hazard_reportApi';
import { CategoryTypeLabel } from '@/data/hazardReport/hazard_reportType';

import { APPROVAL_MENU } from '@/enums/processApproval';

import { computed } from 'vue';
import { useRequest } from 'vue-request';

const props = defineProps<{
  originId: string;
  categoryType: string;
}>();

const {
  data,
  loading,
  runAsync: runAuditConfigDetail,
} = useRequest(getAuditConfigDetail, {
  manual: true,
});

// whenBidLoaded(() => {
runAuditConfigDetail(props.originId);
// });

const originData = computed(() => data.value?.data);

const numList = ['', '一', '二', '三'];
</script>

<template>
  <div>
    <el-form v-loading="loading">
      <el-row>
        <el-col :span="24" v-if="categoryType !== '1'">
          <el-form-item label="名称：">{{ originData?.name }}</el-form-item>
        </el-col>

        <el-col :span="24" v-if="categoryType !== '1'">
          <el-form-item :label="CategoryTypeLabel[Number(categoryType)] + '类别：'">
            {{ originData?.categoryName ?? '-' }}
          </el-form-item>
        </el-col>

        <el-col :span="24" v-if="categoryType !== '1'">
          <el-form-item :label="CategoryTypeLabel[Number(categoryType)] + '类型：'">
            {{ originData?.typeName ?? '-' }}
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="多人审批方式：">
            {{ APPROVAL_MENU.find((item) => item.value === String(originData?.way))?.label || '-' }}
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="创建人：">{{ originData?.createBy?.name ?? '-' }}</el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="创建时间：">{{ originData?.createTime }}</el-form-item>
        </el-col>
        <template v-for="(item, index) in originData?.steps!" :key="index">
          <el-col :span="24">
            <el-form-item :label="numList[index] + '级审核：'">
              <template v-for="(it, idx) in item" :key="it.sort">
                {{ it.orgCode }}-{{ it.userName }}（{{ it.deptName }}/{{ it.postName }}）{{ idx === item.length - 1 ? '' : '、' }}
              </template>
            </el-form-item>
          </el-col>
        </template>
      </el-row>
    </el-form>
  </div>
</template>
