// import { defineStore } from 'pinia';

import { defineStore } from 'pinia';
import { ref } from 'vue';

interface GlobalConfig {
  remark?: string;
  timeout?: number;
  reminderStatus?: string;
  repeatedReminderTime?: number;
  type?: string;
  duplicateApprovalStrategy?: string;
}

export interface ApprovalManagementVO {
  id?: number;
  approverName?: string;
  applicationScope?: string;
  type?: string;
  name?: string;
  processName?: number;
  eventType?: string;
  eventId?: string;
  systreestructureId?: string | Array<string>;
  parentId?: number | null;
  accidentType?: string | number;
  emergencyMeasures?: string;
  deptId?: string | number;
  remark?: string;
  json?: string;
  children?: Array<ApprovalManagementVO>;
  sysProcessGlobalConfigurationBo?: {
    remark?: string;
    timeout?: number;
    reminderStatus?: string;
    repeatedReminderTime?: number;
    type?: string;
    duplicateApprovalStrategy?: string;
  };
}
export const useGlobalAuditStore = defineStore('approverStore', () => {
  // 节点列表数据
  const approverNodeList = ref<Array<ApprovalManagementVO>>([]);
  // 全局配置
  const globalConfig = ref<GlobalConfig>({
    remark: 'true',
    timeout: 24,
    reminderStatus: '1',
    repeatedReminderTime: 24,
    type: 'true',
    duplicateApprovalStrategy: '1',
  });
  // 更新节点列表
  const updateAppNodeList = (data: Array<ApprovalManagementVO>) => {
    approverNodeList.value = data;
  };
  // 更新节点列表
  const updateGlobalConfig = (data: GlobalConfig) => {
    globalConfig.value = data;
  };

  return { approverNodeList, globalConfig, updateAppNodeList, updateGlobalConfig };
});

export default useGlobalAuditStore;
