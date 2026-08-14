<script setup>
import { defile } from '@/utils/jsencrypt';
import BackNodeDialog from './BackNodeDialog.vue';
import SelectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import Content from './ProcessContent.vue';
import { downloadFileByName, viewPdfViewByType } from '@/utils/utils';
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { getApprovalInfo, getFileList, submitApprovalResult } from '@/data/ProcessManagement/ProcessManagementApi';
import { ApprovalFlowModuleOptions, ApprovalFlowModuleVoEnum, ApprovalFlowModuleEnum } from '@/enums/global';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import {
  APPROVAL_NODE_TYPE,
  APPROVAL_NODE_TYPE_OPTIONS,
  approvalConfirm,
  approvalPeopleStatus,
  approvalResultOptions,
  NODE_TYPE_ENUM,
} from '@/enums/processApproval';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { Back, CloseBold, MoreFilled, Paperclip, Select, UploadFilled } from '@element-plus/icons-vue';
import { isEmpty } from 'lodash';
import { useLoading } from '@/composables/useLoading';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { mapper } = ApprovalFlowModuleOptions;
const { mapper: approvalType } = APPROVAL_NODE_TYPE_OPTIONS;
const { loading: confirmLoading, wrapLoading: wrapConfirmLoading } = useLoading();
const { loading: fileListLoading, wrapLoading: wrapFileListLoading } = useLoading();
const { options: resultOptions } = approvalResultOptions;
const drawerTitle = computed(() => mapper[modelName.value ?? ''] ?? '');
const emits = defineEmits(['initList']);
// 操作类型
const actionType = ref('');
// 审批/抽屉开关
const auditOpen = ref(false);
const modelName = ref('');
const fileList = ref([]);

// 审核内容数据
const contentData = ref({});
const showFileList = ref(false);
const contentFileList = ref([]);
// 审批/详情--发起人数据
const detailInfo = ref({});
// 审批/详情--抄送人数据
const CopyAuditFlowDetailList = ref({});
// 审批/详情--当前审批人信息
const AuditFlowNow = ref([]);
// 审批/节点人员列表
const nodeList = ref([]);
// 审批/退回节点人员列表
const backInfoList = ref([]);
// form表单实例
const formRef = ref();
// backFormRef表单实例
const backFormRef = ref();
// 转交人员选择实例
const SelectUserByIdentityRef = ref();
// 查询审批记录中得附件列表
const gridData = ref([]);
// tabs---activeName
const activeName = ref('approver');
const active = ref('first');
// form表单
const form = ref({});
const changeNodeOptions = computed(() => {
  const list = [{ value: 'SELECT_NODE_INITIATOR', label: '发起人' }];
  nodeList.value.map((item) => {
    if (item.every((inner) => inner.type !== 'NOT_COMPILED') && item?.[0]?.processAuditFlowName !== APPROVAL_NODE_TYPE.CC_PROC_ESS) {
      if (Number(item?.[0]?.sort) < Number(AuditFlowNow.value?.[0]?.source))
        list.push({ value: String(item[0].sort), label: item[0].processName || '' });
    }
  });
  return list;
});

const TimeLineIcon = (node) => {
  if (node.every((item) => item.type === approvalPeopleStatus.APPROVED_STATUS)) {
    return Select;
  } else if (node.some((item) => item.type === approvalPeopleStatus.FAIL)) {
    return CloseBold;
  } else if (node.some((item) => item.type === approvalPeopleStatus.RETURNED)) {
    return Back;
  } else if (node.some((item) => item.type === approvalPeopleStatus.NOT_COMPILED)) {
    return MoreFilled;
  }
};

// 校验规则
const rules = reactive({
  type: [{ required: true, message: '审核结果不能为空', trigger: 'change' }],
  userName: [{ required: true, message: '审核人不能为空', trigger: 'change' }],
  userId: [{ required: true, message: '审核人不能为空', trigger: 'change' }],
});

// 时间线配置
const timeLineConfig = (node) => {
  const config = {};
  if (node.every((item) => item.type === approvalPeopleStatus.APPROVED_STATUS)) {
    config.color = '#10D2A9';
  } else if (node.some((item) => item.type === approvalPeopleStatus.FAIL)) {
    config.color = '#FF2B2B';
    config.type = 'danger';
    config.hollow = true;
  } else if (node.some((item) => item.type === approvalPeopleStatus.RETURNED)) {
    config.color = '#FF2B2B';
  } else if (node.some((item) => item.type === approvalPeopleStatus.NOT_COMPILED)) {
    config.color = '#ffb36a';
  }
  return config || {};
};

// 初始化数据
const reset = () => {
  if (actionType.value !== 'detail') formRef.value.resetFields();
  actionType.value = '';
  nodeList.value = [];
  AuditFlowNow.value = [];
  CopyAuditFlowDetailList.value = {};
  detailInfo.value = {};
  form.value = {};
};

// 抽屉打开事件
const handleOpen = async (type, model, id) => {
  auditOpen.value = true;
  actionType.value = type;
  modelName.value = model;
  queryDetailInfo(id);
};

// 查询user审批附件列表
const queryFileList = (id) => {
  wrapFileListLoading(async () => {
    if (id) {
      await getFileList(id).then((res) => {
        gridData.value = res?.data ?? [];
      });
    } else {
      gridData.value = [];
      ElMessage.warning('暂无附件');
    }
  });
};

// 获取详情信息
const queryDetailInfo = async (id) => {
  wrapConfirmLoading(async () => {
    await getApprovalInfo(id).then((res) => {
      if (!res.data.errorMessage) {
        const { processAuditFlowDetailVosList, processAuditFlowDetailVo, processLogVos, ...other } = res.data;
        if ((!processAuditFlowDetailVo || !Object.keys(processAuditFlowDetailVo).length) && actionType.value !== 'detail') return error();
        detailInfo.value = { processAuditFlowDetailVo: processAuditFlowDetailVo, ...other };
        // 动态审核、专项施工方案 附件数量大于1时 直接展示列表
        contentData.value = detailInfo.value[ApprovalFlowModuleVoEnum[modelName.value]] || {};
        if (!isEmpty(detailInfo.value)) {
          if (ApprovalFlowModuleEnum.SPECIAL_CONSTRUCTION_PLAN == modelName.value) {
            contentFileList.value = contentData.value.schemeFile || [];
          } else if (ApprovalFlowModuleEnum.DYNAMIC_REVIEW == modelName.value) {
            contentFileList.value = contentData.value.files || [];
          }
        }
        if (contentFileList.value.length > 1) {
          showFileList.value = true;
        }
        nodeList.value = splitNodes(processAuditFlowDetailVosList || []);
        const demo = processAuditFlowDetailVosList?.find((item) => item.type === 'NOT_COMPILED');
        AuditFlowNow.value = processAuditFlowDetailVosList?.filter((item) => item.sort === demo?.sort && item?.type === 'NOT_COMPILED') || [];
        // backInfoList.value = processLogVos || [];
        console.log('processLogVos', processLogVos);
        backInfoList.value = (processLogVos || []).map((item) => ({
          ...item,
          expanded: false, // 控制展开/收起
        }));
        auditOpen.value = true;
        form.value.userId = processAuditFlowDetailVo?.userId || '';
        form.value.userName = processAuditFlowDetailVo?.userName || '';
      } else {
        // detailInfo.value = {
        //   ...detailInfo.value,
        //   errorMessage: res.data.errorMessage,
        // };
        ElMessage.error(res.data.errorMessage);
      }
    });
  });
};

// 安全获取历史记录的发起信息
const getHistoryHeaderInfo = (item) => {
  if (!item || !Array.isArray(item.processLogVosList)) {
    return { time: '-', userName: '-' };
  }
  const firstNode = item.processLogVosList[0] || {};
  return {
    time: firstNode.updateTimeType || '-',
    userName: item.nickName || firstNode.userName || '-',
  };
};

// 切换展开/收起
const toggleExpand = (item) => {
  if (!item) return;
  // 兜底赋值，确保 expanded 一定存在
  if (item.expanded === undefined) item.expanded = false;
  item.expanded = !item.expanded;
};

const error = () => {
  ElMessage.warning('当前审批已被他人修改，请刷新数据重新查看');
  handleClose();
};

// 审批节点拆分
const splitNodes = (data) => {
  let obj = {};
  data?.forEach((cur) => {
    if (cur.sort !== null) {
      if (obj[cur.sort] && obj[cur.sort]?.length) {
        obj[cur.sort].push(cur);
      } else {
        obj[cur.sort] = [];
        obj[cur.sort].push({ ...cur });
      }
    }
  });
  return Object.values(obj);
};

// 审核确认事件
const handleOk = async (type, userList) => {
  if (type !== approvalConfirm.IS_PASS_ON) await formRef.value.validate();
  wrapConfirmLoading(async () => {
    const formData = form.value;
    const params = {
      ...detailInfo.value.processAuditFlowDetailVo,
      ...formData,
      deptId: detailInfo.value.orgId,
      schemeId: detailInfo.value.schemeId,
      id: detailInfo.value?.processAuditFlowDetailVo?.id,
      isReturn: type,
      processCcTo: type === approvalConfirm.IS_PASS_ON ? JSON.stringify(userList) : null,
      fileIds: fileList.value?.map((item) => item.id ?? '')?.filter(Boolean) || [],
    };
    await submitApprovalResult(params).then(() => {
      ElMessage.success('操作成功');
      handleClose();
    });
  });
};

// 退回按钮点击事件
const handleBack = () => {
  if (String(detailInfo.value?.processAuditFlowDetailVo?.returnNodeNum) === NODE_TYPE_ENUM.ALL_PREVIOUS_NODES) {
    backFormRef.value.open();
    backFormRef.value.init(form.value.remark || undefined);
  } else handleOk(approvalConfirm.IS_RETURN_TREE);
};

// 退回dialog确认事件
const handleBackDialogSave = (backValue) => {
  form.value.remark = backValue.remark;
  form.value.sortPlus = backValue.sortPlus;
  form.value.sysModuleFileVoList = backValue.sysModuleFileVoList || [];
  handleOk(approvalConfirm.IS_RETURN_TREE);
};

// 附件下载
const handleDownLoad = (url, fileName) => {
  downloadFileByName(url, fileName);
};

// 转交事件
const handleTransfer = async () => {
  SelectUserByIdentityRef.value.open();
};

const handleCopyChange = (val) => {
  const { rawData } = val;
  const checkedList = isEmpty(rawData) ? [] : Object.values(rawData).flat();
  const list =
    checkedList?.map((item) => ({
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
    })) ?? [];
  handleOk(approvalConfirm.IS_PASS_ON, list);
};

// drawer关闭事件--初始化状态
const handleClose = () => {
  auditOpen.value = false;
  activeName.value = 'approver';
  active.value = 'first';
  fileList.value = [];
  if (actionType.value !== 'detail') emits('initList');
  reset();
};

// 暴露组件事件--详情/审批按钮打开操作
defineExpose({
  open: handleOpen,
});
</script>
<template>
  <DrawerDialog v-model="auditOpen" :title="`${drawerTitle}审核`" size="80%" destroy-on-close :before-close="handleClose" header-class="myDrawer">
    <div class="h-full overflow-hidden mt-[-10px]">
      <el-row class="w-full h-full overflow-hidden">
        <el-tabs v-model="active" class="customTabs w-full h-full overflow-hidden">
          <el-tab-pane label="待审内容" name="first">
            <div class="h-full overflow-x-hidden">
              <FileUpload
                v-if="showFileList"
                :customModule="''"
                class="w-full"
                :showDel="false"
                :showUploadBtn="false"
                :org-id="''"
                :project-id="''"
                :file-type="['pdf']"
                v-model="contentFileList">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
              <Content v-else-if="!isEmpty(detailInfo)" :hasError="!!detailInfo.errorMessage" :data="contentData" :mode-name="detailInfo.modelName" />
              <el-empty class="w-full h-full" description="暂无数据" v-else />
            </div>
          </el-tab-pane>
          <el-tab-pane label="审核信息" name="third">
            <div v-loading="confirmLoading" class="auditContent">
              <!-- 审批表单render -->
              <div class="auditInner actionColor" v-if="actionType !== 'detail'">
                <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="mx-50px">
                  <el-row :gutter="20">
                    <el-col :span="24">
                      <el-form-item label="审核结果：" prop="type" label-position="top" class="w-full">
                        <el-select v-model="form.type" placeholder="请选择" clearable>
                          <el-option v-for="item in resultOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24" style="display: none">
                      <el-form-item label="审核人：" prop="userName" class="w-full">
                        <el-input v-model="form.userName" placeholder="请输入" disabled></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item label="备注：" prop="remark" label-position="top" class="w-full">
                        <el-input v-model="form.remark" type="textarea" :rows="6" placeholder="请输入" clearable></el-input>
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item label="附件：">
                        <FileUpload
                          class="w-full"
                          v-model="fileList"
                          :file-type="['jpg', 'jpeg', 'png', 'pdf', 'tif', 'gif', 'cdr', 'psd']"
                          :showUpload="actionType !== 'detail'">
                          <template #default>
                            <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                              <el-icon color="#dce3ec" size="50" class="el-icon--upload"><UploadFilled /></el-icon>
                              <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                            </div>
                          </template>
                        </FileUpload>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
                <div class="flex-1 box-border" v-if="actionType !== 'detail'">
                  <div style="text-align: center">
                    <el-button @click="handleClose">取消</el-button>
                    <el-button type="primary" :disabled="!form.type" @click="() => handleOk(approvalConfirm.IS_STATUS_TWO)">确定</el-button>
                    <el-button
                      v-if="detailInfo?.processAuditFlowDetailVo?.returnNodeType === 'true'"
                      type="primary"
                      :disabled="form.type === 'BY_STATUS' || !form.type"
                      @click="handleBack"
                      >退回</el-button
                    >
                    <el-button
                      v-if="detailInfo?.processAuditFlowDetailVo?.passOn === 'true'"
                      :disabled="form.type"
                      type="primary"
                      @click="handleTransfer"
                      >转交</el-button
                    >
                  </div>
                </div>
              </div>
              <div :style="{ width: actionType === 'detail' ? '100%' : '50%' }">
                <div class="w-full min-w-400px h-full overflow-x-hidden pr-20px pl-5px flex flex-col">
                  <div class="w-full mb-[20px]">
                    <el-button link :class="{ isActive: activeName === 'approver' }" @click="() => (activeName = 'approver')">审批进程</el-button>
                    <el-button link :class="{ isActive: activeName === 'back' }" @click="() => (activeName = 'back')">历史进程</el-button>
                  </div>
                  <!-- 审批进程 -->
                  <el-timeline class="mt-10px flex-1" v-if="activeName === 'approver' && !isEmpty(detailInfo)">
                    <!-- 发起审批节点render -->
                    <el-timeline-item :icon="TimeLineIcon([{ type: 'APPROVED_STATUS' }])" color="#10D2A9" size="large">
                      <template v-slot>
                        <div class="flex justify-between pr-20px">
                          <div>
                            <div>
                              <span style="color: #61a8ff">{{ detailInfo?.createByName || '' }}</span>
                              <span>{{ '发起审批申请:' }}</span>
                            </div>
                            <div class="text-[#9999a5] min-w-40px">{{ detailInfo?.postName || '' }}</div>
                          </div>
                          <div>{{ detailInfo?.useraothDate }}</div>
                        </div>
                      </template>
                    </el-timeline-item>

                    <el-timeline-item
                      v-if="String(detailInfo?.withdrawalJudgment) === '1'"
                      :icon="TimeLineIcon([{ type: 'FAIL' }])"
                      color="#DC362E"
                      size="large">
                      <template v-slot>
                        <div class="flex justify-between pr-20px">
                          <div>
                            <div>
                              <span class="text-[#61a8ff]">{{ detailInfo?.createByName || '' }}</span>
                              <span class="text-[#dc362e]">{{ '撤销审批申请' }}</span>
                            </div>
                            <div class="text-[#9999a5] min-w-40px">{{ detailInfo?.postName || '' }}</div>
                          </div>
                          <div>{{ detailInfo?.withdrawalDate }}</div>
                        </div>
                      </template>
                    </el-timeline-item>

                    <!-- 审批节点render -->
                    <template v-for="(node, index) in nodeList">
                      <el-timeline-item
                        :key="index + ''"
                        v-if="node?.every((item) => item.processAuditFlowName !== APPROVAL_NODE_TYPE.CC_PROC_ESS)"
                        v-bind="timeLineConfig(node)"
                        size="large"
                        :icon="TimeLineIcon(node)">
                        <template v-if="node?.every((item) => item.processAuditFlowName !== APPROVAL_NODE_TYPE.CC_PROC_ESS)">
                          <div class="w-full">
                            <div>{{ node?.length ? node[0]?.processName : '' }}:</div>
                          </div>
                          <div class="max-g-200px overflow-x-hidden">
                            <div class="card" v-for="AuditFlow in node" :key="AuditFlow?.id">
                              <div class="people_info">
                                <img :src="defile(AuditFlow.img || '') || ''" style="flex: 0.2" />
                                <div class="info_header">
                                  <div class="info_header_title">
                                    <div class="text-nowrap min-w-50px">
                                      <span>{{ AuditFlow.userName || '-' }}</span>
                                      <span v-if="AuditFlow?.processAuditFlowName === APPROVAL_NODE_TYPE.PASS_ON" class="ml-5px text-[#dba906]">
                                        {{ approvalType[AuditFlow.processAuditFlowName] }}
                                      </span>
                                    </div>
                                    <div class="min-w-100px">{{ AuditFlow.updateTimeType || '' }}</div>
                                  </div>
                                  <div class="min-w-50px text-[#999]">
                                    <span>
                                      {{ AuditFlow?.postName || '-' }}
                                    </span>
                                    <span class="wait" v-if="AuditFlowNow.some((item) => item.id === AuditFlow.id)">{{ '等待处理' }} </span>
                                    <span
                                      v-if="AuditFlow.type === approvalPeopleStatus.APPROVED_STATUS && AuditFlow.updateTimeType"
                                      class="success"
                                      >{{ '已通过' }}</span
                                    >
                                    <span v-if="AuditFlow.type === approvalPeopleStatus.FAIL && AuditFlow.updateTimeType" class="back">{{
                                      '不通过'
                                    }}</span>
                                    <span v-if="AuditFlow.type === approvalPeopleStatus.RETURNED && AuditFlow.updateTimeType" class="back">{{
                                      '已退回'
                                    }}</span>
                                  </div>
                                </div>
                              </div>
                              <div v-if="AuditFlow.remark || AuditFlow.fileId" class="remark">
                                <div class="content">
                                  <el-tooltip effect="dark" :content="AuditFlow.remark" placement="top-end">
                                    {{ AuditFlow.remark || '' }}
                                  </el-tooltip>
                                </div>
                                <el-popover
                                  placement="right"
                                  width="420"
                                  trigger="click"
                                  @show="() => queryFileList(AuditFlow?.fileId ?? '')"
                                  @hide="() => (gridData = [])">
                                  <template #reference>
                                    <el-icon :size="16" class="icon" trigger="click">
                                      <Paperclip style="color: #3e97ff" />
                                    </el-icon>
                                  </template>
                                  <el-table :data="gridData" v-loading="fileListLoading">
                                    <el-table-column prop="fileName" align="center" label="名称" />
                                    <el-table-column label="操作" align="center" width="180">
                                      <template #default="scope">
                                        <div class="flex justify-center">
                                          <el-button link type="primary" @click="() => viewPdfViewByType(scope.row?.filePath || '')">预览</el-button>
                                          <el-button link type="primary" @click="() => handleDownLoad(scope.row?.filePath || '', scope.row?.fileName)"
                                            >{{ '下载' }}
                                          </el-button>
                                        </div>
                                      </template>
                                    </el-table-column>
                                  </el-table>
                                </el-popover>
                              </div>
                            </div>
                          </div>
                        </template>
                        <template v-else>
                          <span>{{ '抄送' }}</span>
                          <span style="color: #ffb46b"> {{ node.map((item) => item?.userName).join(',') || '' }} </span>;
                        </template>
                      </el-timeline-item>
                      <el-timeline-item v-bind="timeLineConfig(node)" :key="String(index)" v-else :icon="TimeLineIcon(node)" size="large">
                        <template v-slot>
                          <span>{{ '抄送' }}</span>
                          <span class="text-[#ffb46b]"> {{ node.map((item) => item?.userName).join(',') || '' }} </span>;
                        </template>
                      </el-timeline-item>
                    </template>
                  </el-timeline>
                  <!-- 历史进程 -->
                  <div class="flex-1" v-else-if="activeName === 'back'">
                    <template v-if="Array.isArray(backInfoList) && backInfoList.length > 0">
                      <div v-for="(backItem, idx) in backInfoList" :key="`back-${idx}-${backItem.id || 'no-id'}`">
                        <div class="history-card">
                          <div class="history-header">
                            <div class="header-left">
                              <span class="header-time">
                                {{ getHistoryHeaderInfo(backItem).time }}
                              </span>
                              <span class="header-text"> {{ getHistoryHeaderInfo(backItem).userName }}，发起审批申请 </span>
                            </div>
                            <el-button link type="primary" @click="toggleExpand(backItem)" class="expand-btn">
                              {{ backItem.expanded ? '收起' : '展开' }}
                            </el-button>
                          </div>
                          <div v-if="backItem.expanded" class="history-content">
                            <el-timeline class="custom-timeline" size="large">
                              <el-timeline-item :icon="TimeLineIcon([{ type: 'APPROVED_STATUS' }])" color="#10D2A9" size="large">
                                <template v-slot>
                                  <div class="timeline-item-content">
                                    <div class="item-left">
                                      <div class="item-title">
                                        <span style="color: #61a8ff">
                                          {{ getHistoryHeaderInfo(backItem).userName }}
                                        </span>
                                        <span>发起审批申请；</span>
                                      </div>
                                      <div class="item-desc">
                                        {{ backItem.processLogVosList?.[0]?.postName || '岗位' }}
                                      </div>
                                    </div>
                                    <div class="item-time">
                                      {{ backItem.processLogVosList?.[0]?.updateTimeType || '' }}
                                    </div>
                                  </div>
                                </template>
                              </el-timeline-item>

                              <!-- 审批节点 -->
                              <template v-for="(node, index) in splitNodes(backItem.processLogVosList || [])" :key="`node-${index}`">
                                <el-timeline-item
                                  v-if="node?.every((item) => item.auditFlowDetailName !== APPROVAL_NODE_TYPE.CC_PROC_ESS)"
                                  v-bind="timeLineConfig(node)"
                                  :icon="TimeLineIcon(node)"
                                  size="large">
                                  <template v-slot>
                                    <div class="card-item" v-for="backNode in node" :key="backNode.id || `sub-${index}`">
                                      <div class="people-info">
                                        <div class="avatar-box">
                                          <img :src="defile(backNode.img || '') || ''" style="flex: 0.2" />
                                        </div>
                                        <div class="info-content">
                                          <div class="info-header">
                                            <span class="user-name">{{ backNode.userName || '-' }}</span>
                                            <span class="update-time">{{ backNode.updateTimeType || '-' }}</span>
                                          </div>
                                          <div class="info-footer">
                                            <span class="post-name">{{ backNode?.postName || '岗位' }}</span>
                                            <span v-if="backNode.type === approvalPeopleStatus.FAIL" class="status-text fail">不通过</span>
                                            <span v-if="backNode.type === approvalPeopleStatus.APPROVED_STATUS" class="status-text pass">已通过</span>
                                            <span v-if="backNode.type === approvalPeopleStatus.RETURNED" class="status-text return">已退回</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </template>
                                </el-timeline-item>
                              </template>
                            </el-timeline>
                          </div>
                        </div>
                      </div>
                    </template>
                    <el-empty :image-size="130" v-else class="flex-1" />
                  </div>
                  <el-empty :image-size="130" v-else class="flex-1" />
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-row>
    </div>
  </DrawerDialog>
  <!-- 退回之前所有节点dialog -->
  <BackNodeDialog ref="backFormRef" :options="changeNodeOptions" @change="handleBackDialogSave" />
  <SelectUserByIdentity ref="SelectUserByIdentityRef" :projectId="userIdentity.projectId ?? ''" @confirm="handleCopyChange" />
</template>
<style lang="scss" scoped>
@use './index.scss' as *;

.wait {
  color: #dba906;
  font-weight: bold;
  margin-left: 5px;
  font-size: 12px;
  opacity: 0.7;
}

.back {
  color: #dc362e;
  font-size: 12px;
  font-weight: bold;
  margin-left: 5px;
  opacity: 0.7;
}

:deep(.el-tabs__content) {
  padding: 0 5px;
}

.success {
  color: #3aad45;
  font-size: 12px;
  font-weight: bold;
  margin-left: 5px;
  opacity: 0.7;
}

.auditContent {
  display: flex;
  width: 100%;
  height: 100%;
  overflow-y: hidden;
  gap: 50px;

  .auditInner {
    width: 50%;
  }

  .actionColor {
    background: #f2f2f2;
    border-radius: 5px;
    padding: 30px 0;
  }
}

:deep(.el-drawer__header .myDrawer) {
  margin-bottom: 0px !important;
}

:deep(.el-tab-pane) {
  height: 100% !important;
}

:deep(.el-upload) {
  width: 100%;
}

.isActive {
  color: #409eff;
}

.history-card {
  background: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 12px;
  overflow: hidden;

  .history-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px;
    background: #f5f5f5;

    .header-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .header-time {
      font-size: 14px;
      color: #333;
    }

    .header-text {
      font-size: 14px;
      color: #333;
    }

    .expand-btn {
      font-size: 14px;
      color: #409eff;
    }
  }

  .history-content {
    padding: 10px 18px;
    background: #f5f5f5;

    .custom-timeline {
      padding-left: 0;
    }

    .timeline-item-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      width: 100%;

      .item-left {
        .item-title {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 14px;
        }

        .item-desc {
          font-size: 13px;
          color: #999;
          margin-top: 4px;
        }
      }

      .item-time {
        font-size: 13px;
        color: #666;
      }
    }

    .card-item {
      background-color: rgba(249, 249, 249, 1);
      // background: #fff;
      border-radius: 4px;
      padding: 12px;
      margin: 8px 0;

      .people-info {
        display: flex;
        align-items: center;
        gap: 10px;

        .avatar-box {
          width: 40px;
          height: 40px;
          // background: #409eff;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          // color: #fff;
          font-size: 16px;
          font-weight: bold;
          flex-shrink: 0;
        }

        .info-content {
          flex: 1;

          .info-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 14px;
            margin-bottom: 4px;

            .user-name {
              color: #333;
            }

            .update-time {
              color: #666;
            }
          }

          .info-footer {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: #999;

            .status-text {
              &.fail {
                color: #dc362e;
              }
              &.pass {
                color: #3aad45;
              }
              &.return {
                color: #dc362e;
              }
            }
          }
        }
      }
    }
  }
}

:deep(.el-timeline-item__tail) {
  border: 1px dashed #a2a9b6;
  top: 13px;
}
// :deep(.demo-tabs) {
//   height: 100% !important;
// }

// :deep(.demo-tabs > .el-tabs__header > .el-tabs__nav-wrap) {
//   display: flex;
//   justify-content: center;
//   width: 100% !important;
// }
</style>
