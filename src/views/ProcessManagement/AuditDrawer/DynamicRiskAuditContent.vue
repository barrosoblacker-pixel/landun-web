<template>
  <div>
    <el-form ref="formRef" :model="detailInfo" label-width="80px" label-position="top" style="margin: 0 50px">
      <el-row :gutter="40">
        <el-col :span="12" v-if="modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION">
          <el-form-item prop="month" label="月份">
            <el-date-picker
              disabled
              style="width: 100%"
              value-format="YYYY-MM"
              :clearable="false"
              format="YYYY-MM"
              v-model="detailInfo.month"
              type="month"
              placeholder="请选择月份" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item prop="name" label="名称">
            <el-input disabled v-model="detailInfo.name" maxlength="50" show-word-limit placeholder="请输入" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item prop="list" label="风险辨识清单">
            <div style="width: 100%">
              <el-table :data="detailInfo.list || []" :row-key="getRowKey" class="w-full">
                <el-table-column fixed align="center" label="风险代码" prop="code" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.code ? row.code : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险名称" prop="auditStatus" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row.name ? row.name : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险点" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.point ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="所处位置" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.pathName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="风险等级" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span :style="{ color: getLevelInfo(row?.level)?.bgColor || '' }">{{ getLevelInfo(row?.level)?.label || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="可能导致的事故类型" width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.accidentTypeName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column align="center" label="管控措施" show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.measure ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column
                  v-if="modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION"
                  align="center"
                  label="责任部门"
                  show-overflow-tooltip>
                  <template #default="{ row }">
                    {{ row?.departmentName ?? '-' }}
                  </template>
                </el-table-column>
                <el-table-column
                  v-if="modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION"
                  align="center"
                  label="责任人(管理人员)"
                  show-overflow-tooltip
                  width="150">
                  <template #default="{ row }">
                    {{ row?.managePersonNames || '-' }}
                  </template>
                </el-table-column>
                <el-table-column
                  v-if="modeName == ApprovalFlowModuleEnum.DYNAMIC_RISK_IDENTIFICATION"
                  align="center"
                  label="责任人(作业人员)"
                  show-overflow-tooltip
                  width="150">
                  <template #default="{ row }">
                    {{ row?.responsiblePersonNames || '-' }}
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup>
import { computed } from 'vue';
import { ApprovalFlowModuleEnum } from '@/enums/global';
import { getLevelInfo } from '@/views/ProductionCenter/RiskManagementAndControl/riskSource/constants';
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {},
  },
  modeName: {
    type: String,
    default: '',
  },
});
const detailInfo = computed(() => {
  return props.rowData;
});
function getRowKey(row) {
  return row._index;
}
</script>
<style lang="scss" scoped>
.riskPage {
  background-color: white;
  &_top {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
  }
  &_content {
    margin: 10px 0;
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    .riskRow {
      background-color: #f9f9f9;
      display: flex;
      padding: 10px;
      border-radius: 6px;
      align-items: center;
      justify-content: space-between;
      //   .left{
      //     width: 20%;
      //   }
      //   .action{
      //     width: 20%;
      //   }
      .content {
        flex: 1;
        display: flex;
        font-size: 14px;
        .riskItem {
          flex: 1;
        }
      }
    }
  }
  &_footer {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 10px;
  }
}
</style>
