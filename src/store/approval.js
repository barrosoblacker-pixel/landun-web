import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useApprovalStore = defineStore('approval', () => {
  // 选中流程节点processName
  const openModelType = ref();
  // 节点列表数据
  const approverNodeList = ref([]);
  // 添加节点id
  const nodeChangeId = ref();
  // 选中人员数据
  const listOfInitiators = ref([]);
  // 发起人选择类型
  const nodeTypeSid = ref();
  const tableId = ref([]);
  const isTried = ref(false);
  // 发起人节点配置
  const launchConfig1 = ref({});
  // 审核人节点配置
  const approverConfig1 = ref({});
  // 抄送人员节点配置
  const coperConfig1 = ref({});
  // 条件分支节点配置
  const conditionsConfig1 = ref({
    conditionNodes: [],
  });

  const approverDrawer = ref({});

  // 开启的节点弹窗type
  const setOpenModelType = (params) => {
    openModelType.value = params;
  };
  // 更新节点列表
  const setApproverNodeList = (params) => {
    approverNodeList.value = params;
  };
  // 修改nodeType
  const setNodeChangeId = (params) => {
    nodeChangeId.value = params;
  };
  // 修改发起人选择节点
  const setNodeTypeSid = (params) => {
    nodeTypeSid.value = params;
  };
  // 修改发起人列表
  const setListOfInitiators = (params) => {
    listOfInitiators.value = params;
  };
  const setTableId = (payload) => {
    tableId.value = payload;
  };
  const setIsTried = (payload) => {
    isTried.value = payload;
  };
  // 更新发起人配置
  const setLaunchConfig = (payload) => {
    launchConfig1.value = payload;
  };
  // 更新审批人配置
  const setApproverConfig = (payload) => {
    approverConfig1.value = payload;
  };
  // 更新抄送人配置
  const setCoperConfig = (payload) => {
    coperConfig1.value = payload;
  };
  // 更新条件分支配置
  const setConditionsConfig = (payload) => {
    conditionsConfig1.value = payload;
  };

  return {
    approverNodeList,
    nodeChangeId,
    listOfInitiators,
    openModelType,
    tableId,
    isTried,
    nodeTypeSid,
    approverConfig1,
    approverDrawer,
    launchConfig1,
    coperConfig1,
    conditionsConfig1,
    setApproverNodeList,
    setNodeChangeId,
    setListOfInitiators,
    setOpenModelType,
    setTableId,
    setIsTried,
    setNodeTypeSid,
    setLaunchConfig,
    setApproverConfig,
    setCoperConfig,
    setConditionsConfig,
  };
});

export default useApprovalStore;
