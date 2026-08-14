<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import selectResponsible from '@/components/biz/selectUserComponent/selectByRadio.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { addFundingConfig, queryFundingConfig, delFundingConfig, queryOrgByTypeFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import { Delete, WarningFilled } from '@element-plus/icons-vue';
import { useSectionStore } from '@/store/sectionStore';
const props = defineProps({
  activeName: {
    type: String,
    default: '',
  },
});
const { orgList, sectionId } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type: userType } = userIdentity.value;
const loading = ref(false);
const configList = ref([]);
const selectedConfigList = ref([]);
// 处理复选框变更
const handleCheckboxChange = (configId, isChecked) => {
  const config = configList.value.find((item) => item.id === configId.id);
  if (!config) return;
  if (isChecked) {
    config.isSelected = isChecked;
    if (config.id && !selectedConfigList.value.includes(config.id)) {
      selectedConfigList.value.push(config.id);
    }
  } else {
    selectedConfigList.value = selectedConfigList.value.filter((id) => id !== config?.id);
  }
};
const typeMap = ref({
  fundingConfig: 'PLAN', // 使用计划
  siteSignature: 'ENDORSE', // 现场签认
  fundingConfigRecord: 'RECORD', // 使用记录
});
const configTitleMap = {
  fundingConfig: '使用计划审核流转配置！',
  siteSignature: '现场签认审核流转配置！',
  fundingConfigRecord: '使用记录审批流转配置！',
};
const configTitle = computed(() => configTitleMap[props.activeName] || '');
const signTypeOptions = [
  { label: '会签', value: 'COUNTERSIGN' },
  { label: '或签', value: 'OR_SIGN' },
];

const levelTypeOptions = ref([
  { label: '内部审核', value: 'INTERNAL_AUDIT' },
  { label: '行业监管审核', value: 'INDUSTRY_AUDIT' },
  { label: '企业监管审核', value: 'COMPANY_AUDIT' },
  { label: '监理标段审核', value: 'SUPERVISION_AUDIT' },
  { label: '建设单位审核', value: 'CLIENT_AUDIT' },
]);
const getCreatorText = (config) => config?.createBy?.name || config?.createName || config?.createUserName || config?.creatorName || '--';
const getCreateTimeText = (config) => config?.createTime || config?.createdTime || config?.createDate || '--';
const detailDialogVisible = ref(false);
const detailConfig = ref({});
const openDetailDialog = (config) => {
  detailConfig.value = config || {};
  detailDialogVisible.value = true;
};
const getOptionLabel = (options, value) => options.find((item) => item.value === value)?.label || '--';
const getFlowUnitText = (flow) => {
  const userList = flow?.userList || {};
  const selectedUnitNames = Object.entries(userList)
    .filter(([, users]) => (users || []).length > 0)
    .map(([unitName]) => unitName);
  return selectedUnitNames.length > 0 ? selectedUnitNames.join('、') : Object.keys(userList)[0] || '--';
};
const addDialogVisible = ref(false);
const addDialogForm = ref({
  name: '',
  flowList: [],
});
const editingDialogConfig = ref(null);
// 新增/编辑弹窗里每一行审核节点的默认结构，后续保存时会转换成接口需要的 flowList。
const createAuditNode = (index) => ({
  id: undefined,
  name: `${toChineseNumber(index + 1)}级审核节点`,
  type: '',
  lastValidType: '',
  unitName: '',
  userType: '',
  users: [],
  userList: {},
  orgByTypeArr: [],
  signType: 'OR_SIGN',
});
const resetAddDialogForm = () => {
  editingDialogConfig.value = null;
  addDialogForm.value = {
    name: 'xxxx审核',
    flowList: [createAuditNode(0)],
  };
};
const openAddDialog = () => {
  resetAddDialogForm();
  addDialogVisible.value = true;
};
const getLevelUsers = (level) => {
  if ((level?.users || []).length > 0) return level.users;
  return Object.values(level?.userList || {}).flat();
};
// 选择组件用 filterType 区分按人员、按部门、按岗位三种回显和提交方式。
const getUserFilterType = (userType) =>
  userType === 'PERSON' ? 'name' : userType === 'DEPT' ? 'departmentName' : userType === 'POST' ? 'postName' : '';
const openEditDialog = (config) => {
  editingDialogConfig.value = config;
  addDialogForm.value = {
    name: config.name || '',
    flowList: (config.flowList || []).map((level, index) => {
      // 接口可能只返回 userList 分组数据，这里统一拍平成 users，方便弹窗输入框和选择组件使用。
      const users = getLevelUsers(level).map((user) => ({
        ...user,
        businessId: user.businessId,
        businessName: user.businessName,
        orgId: user.orgId,
        projectId: user.projectId || projectId,
        filterType: user.filterType || getUserFilterType(level.userType),
      }));
      const userList = level.userList || {};
      // 单位名称展示已选人员所在单位；没有选中人员时保留接口返回的第一个分组名。
      const selectedUnitNames = Object.entries(userList)
        .filter(([, userListItem]) => (userListItem || []).length > 0)
        .map(([unitName]) => unitName);
      return {
        ...createAuditNode(index),
        id: level.id,
        name: level.name || `${toChineseNumber(index + 1)}级审核节点`,
        type: level.type || '',
        lastValidType: level.type || '',
        unitName: selectedUnitNames.length > 0 ? selectedUnitNames.join('、') : Object.keys(userList)[0] || '',
        userType: level.userType || '',
        users,
        userList,
        orgByTypeArr: level.orgByTypeArr || [],
        signType: level.signType || 'OR_SIGN',
      };
    }),
  };
  if (addDialogForm.value.flowList.length === 0) {
    addDialogForm.value.flowList = [createAuditNode(0)];
  }
  addDialogVisible.value = true;
};
const addDialogNode = () => {
  addDialogForm.value.flowList.push(createAuditNode(addDialogForm.value.flowList.length));
};
const removeDialogNode = (index) => {
  if (addDialogForm.value.flowList.length === 1) {
    ElMessage.warning('至少保留一个审核节点');
    return;
  }
  addDialogForm.value.flowList.splice(index, 1);
};
const getOrgDisplayName = (org) => `${org.code ? `${org.code}:` : ''}${org.name}`;
const getDialogReviewerText = (node) => {
  return (node.users || []).map((item) => item.businessName).join('、');
};
const getFlowReviewerText = (flow) =>
  getLevelUsers(flow)
    .map((item) => item.businessName)
    .join('、');
const getUserBelongOrg = (node, user) => {
  return (node.orgByTypeArr || []).find((item) => item.id === user.orgId) || node.orgByTypeArr?.[0] || null;
};
// userList 是页面按单位分组展示/提交的结构，users 是选择组件使用的扁平结构。
const buildDialogUserList = (node, users = node.users || []) => {
  const groupedUserList = {};
  (node.orgByTypeArr || []).forEach((org) => {
    groupedUserList[getOrgDisplayName(org)] = [];
  });
  users.forEach((user) => {
    const org = getUserBelongOrg(node, user);
    const key = org ? getOrgDisplayName(org) : node.unitName || '--';
    if (!groupedUserList[key]) groupedUserList[key] = [];
    groupedUserList[key].push(user);
  });
  return Object.keys(groupedUserList).length ? groupedUserList : { [node.unitName || '--']: users };
};
const queryDialogOrgByType = async (node, resetUsers = true) => {
  if (!node?.type) return;
  try {
    loading.value = true;
    const { code, data } = await queryOrgByTypeFundingConfig({
      orgId,
      type: node.type,
    });
    if (code === 200) {
      const orgByTypeArr = data || [];
      // 监管类审核需要把监管单位 id 透传给人员选择组件，用于加载对应人员。
      unionSupervisionId.value = node.type === 'INDUSTRY_AUDIT' || node.type === 'COMPANY_AUDIT' ? orgByTypeArr[0]?.id || '' : '';
      node.orgByTypeArr = orgByTypeArr;
      if (resetUsers) {
        // 审核类型变化时清空已选人员，避免旧类型下的人员残留到新类型。
        node.userList = {};
        orgByTypeArr.forEach((item) => {
          node.userList[getOrgDisplayName(item)] = [];
        });
        if (orgByTypeArr.length === 0) {
          node.userList[`--`] = [];
        }
        node.unitName = orgByTypeArr[0] ? getOrgDisplayName(orgByTypeArr[0]) : '';
        node.users = [];
        node.userType = '';
      } else {
        // 编辑回显时保留已选人员，只按最新单位列表重新归组。
        node.userList = buildDialogUserList(node);
        const selectedOrgNames = Object.entries(node.userList)
          .filter(([, userList]) => userList.length > 0)
          .map(([orgName]) => orgName);
        node.unitName =
          selectedOrgNames.length > 0 ? selectedOrgNames.join('、') : orgByTypeArr[0] ? getOrgDisplayName(orgByTypeArr[0]) : node.unitName;
      }
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
const handleDialogFlowTypeChange = async (val, index) => {
  const hasDuplicateType = addDialogForm.value.flowList.some((node, nodeIndex) => nodeIndex !== index && node?.type === val);
  const node = addDialogForm.value.flowList[index];
  if (hasDuplicateType) {
    ElMessage.error('同一审批流程内，环节审核类型不支持多选');
    node.type = node.lastValidType || '';
    return;
  }
  node.lastValidType = val;
  await queryDialogOrgByType(node);
};
const dialogReviewerContext = ref(null);
const openDialogReviewer = async (node, index) => {
  if (!node.type) {
    ElMessage.warning('请先选择审核类型');
    return;
  }
  if ((node.orgByTypeArr || []).length === 0) {
    await queryDialogOrgByType(node, (node.users || []).length === 0);
  }
  if ((node.orgByTypeArr || []).length === 0) {
    ElMessage.error('当前审核类型无标段/监管单位信息，请切换其他审核类型');
    return;
  }
  dialogReviewerContext.value = { node, index };
  const userType = node.userType || 'DEPT';
  // 打开选择组件前，把接口字段转换为组件字段；除 name 修正外保留原始 user 字段。
  const selectedUsers = (node.users || []).map((user) => {
    const filterType = user.filterType || getUserFilterType(userType);
    return {
      ...user,
      // 后端回显的 name 可能是单位名；按人员回显时选择组件读取 name，所以这里仅修正 name，不改动手机号等原始字段。
      name: filterType === 'name' ? user.businessName : user.name,
      displayText: user.businessName,
      id: user.businessId,
      orgId: getUserBelongOrg(node, user)?.id || user.orgId,
      filterType,
    };
  });
  SelectResponsibleRef.value.open(selectedUsers, node.orgByTypeArr);
};
const createNewConfig = () => ({
  name: 'xxxx审核',
  type: typeMap.value[props.activeName],
  projectId,
  orgId,
  flowList: [],
});
const createConfigFromDialog = () => {
  const config = editingDialogConfig.value ? { ...editingDialogConfig.value } : createNewConfig();
  config.name = addDialogForm.value.name.trim();
  config.type = typeMap.value[props.activeName];
  config.projectId = projectId;
  config.orgId = orgId;
  // 弹窗内部数据转为保存接口结构，同时保留 userList 给前端立即回显使用。
  config.flowList = addDialogForm.value.flowList.map((node, index) => ({
    id: node.id,
    name: node.name.trim() || `${toChineseNumber(index + 1)}级审核`,
    reviewType: false,
    type: node.type,
    lastValidType: node.type,
    signType: node.signType,
    userType: node.userType,
    projectId,
    orgId,
    isOpen: true,
    users: node.users,
    userList: Object.keys(node.userList || {}).length ? node.userList : { [node.unitName.trim()]: node.users },
    editStatus: 1,
  }));
  return config;
};
const submitAddDialog = async () => {
  if (!addDialogForm.value.name.trim()) {
    ElMessage.warning('请输入流程名称');
    return;
  }
  const invalidNode = addDialogForm.value.flowList.some((node) => {
    return !node.name.trim() || !node.type || !node.unitName.trim() || (node.users || []).length === 0 || !node.signType;
  });
  if (invalidNode) {
    ElMessage.warning('请完善审核节点信息');
    return;
  }
  const isSaved = await saveConfig(createConfigFromDialog());
  if (isSaved) {
    addDialogVisible.value = false;
  }
};
function toChineseNumber(num) {
  const chineseNums = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num >= 0 && num <= 10) {
    return chineseNums[num];
  }
  return num + '级'; // 超出部分退回数字表示
}

// 添加新配置
const addConfig = () => {
  openAddDialog();
};
const deleteConfigByIds = (ids, message = '确定删除选中的配置吗？') => {
  if (ids.length === 0) {
    ElMessage.error('请选择要删除的配置');
    return;
  }
  ElMessageBox.confirm(message, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    loading.value = true;
    delFundingConfig(ids)
      .then((res) => {
        if (res.code === 200) {
          ElMessage.success('删除成功');
          queryConfigList();
        } else {
          ElMessage.error('删除失败，请稍后再试');
        }
      })
      .catch((error) => {
        console.log('删除失败', error);
      })
      .finally(() => {
        loading.value = false;
      });
  });
};
// 删除配置
const delConfig = () => {
  deleteConfigByIds(selectedConfigList.value);
};
// 删除单个配置
const delSingleConfig = (config) => {
  if (!config?.id) {
    ElMessage.error('当前配置缺少ID，无法删除');
    return;
  }
  deleteConfigByIds([config.id], '确定删除该配置吗？');
};
const SelectResponsibleRef = ref(null);
// 处理人员选择确认
const handleResponsibleConfirm = (data) => {
  if (dialogReviewerContext.value) {
    const { node } = dialogReviewerContext.value;
    // 选择组件返回 id/displayText，保存接口需要 businessId/businessName。
    const users = data.rawData.map((item) => {
      const belongOrg = getUserBelongOrg(node, item);
      return {
        businessId: item.id,
        businessName: item.displayText,
        orgId: belongOrg?.id || item.orgId,
        projectId: item.projectId || projectId,
        filterType: item.filterType,
      };
    });
    node.users = users;
    node.userType = data.rawData[0].filterType === 'name' ? 'PERSON' : data.rawData[0].filterType === 'departmentName' ? 'DEPT' : 'POST';

    // 更新已选人员后重新按单位分组，保证单位名称、详情和保存参数一致。
    const groupedUserList = {};
    (node.orgByTypeArr || []).forEach((org) => {
      groupedUserList[getOrgDisplayName(org)] = [];
    });
    users.forEach((user) => {
      const org = getUserBelongOrg(node, user);
      const key = org ? getOrgDisplayName(org) : node.unitName || '--';
      if (!groupedUserList[key]) groupedUserList[key] = [];
      groupedUserList[key].push(user);
    });
    node.userList = Object.keys(groupedUserList).length ? groupedUserList : { [node.unitName || '--']: users };
    const selectedOrgNames = Object.entries(node.userList)
      .filter(([, userList]) => userList.length > 0)
      .map(([orgName]) => orgName);
    node.unitName = selectedOrgNames.length > 0 ? selectedOrgNames.join('、') : node.unitName;
    dialogReviewerContext.value = null;
  }
};
// 保存配置
const saveConfig = async (config) => {
  try {
    loading.value = true;
    const flowListArr = config.flowList.map((level, index) => {
      return {
        id: level?.id,
        configId: config?.id, // 审核配置ID 编辑用
        orgId: orgId,
        projectId: projectId,
        signType: level.signType,
        type: level.type,
        name: level.name,
        isOpen: level.isOpen,
        userType: level.userType,
        orderNum: index + 1, // 每次新增/编辑时 都进行重新排序 避免orderNum相同的情况
        // 保存接口只消费 users；userList 只用于页面按单位分组展示。
        users: (level.users || []).map((item) => ({
          businessId: item.businessId,
          businessName: item.businessName,
          orgId: item.orgId,
          projectId: item.projectId,
          flowId: item?.flowId,
          supervisionId: item?.supervisionId, // 监管id
          id: item?.id,
        })),
      };
    });
    const params = {
      id: config?.id,
      orgId: orgId,
      projectId: projectId,
      name: config.name,
      type: config.type,
      flowList: flowListArr,
    };
    const res = await addFundingConfig(params);
    if (res.code === 200) {
      ElMessage.success('保存成功');
      queryConfigList();
      return true;
    }
    return false;
  } catch (error) {
    console.error('保存配置失败', error);
    return false;
  } finally {
    loading.value = false;
  }
};
const unionSupervisionId = ref(''); // 监管单位id
const queryConfigList = async () => {
  try {
    loading.value = true;
    const params = {
      projectId: projectId,
      // orgIds: orgList.value.map((item) => item.id).length > 0 ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
      orgIds: orgList.value.map((item) => item.id),
      type: typeMap.value[props.activeName],
    };
    const res = await queryFundingConfig(params);
    if (res.code === 200) {
      selectedConfigList.value = [];
      configList.value = (res.data || []).map((item) => ({
        ...item,
        isSelected: false,
        flowList: item.flowList || [],
      }));
      let hasINTERNAL_AUDIT = false;
      // 初始化各级别的上一次合法类型
      configList.value.forEach((cfg) => {
        (cfg.flowList || []).forEach((level) => {
          // 在保存时，如果不开启 即 isOpen 为 false，且 type 传空字符，在获取时，接口数据会默认设置 type 为 INTERNAL_AUDIT
          // 前端先自行处理，避免多个相同审核类型情况
          if (level.type === 'INTERNAL_AUDIT') {
            if (hasINTERNAL_AUDIT) {
              level.type = '';
            } else {
              hasINTERNAL_AUDIT = true;
            }
          }

          if (!level.lastValidType) level.lastValidType = level.type || '';
        });
      });
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
watch(
  [() => sectionId.value, () => props.activeName],
  async () => {
    await queryConfigList();
  },
  { deep: true, immediate: true }
);
// watch(
//   () => props.activeName,
//   async () => {
//     await queryConfigList();
//   },
//   { immediate: true }
// );
const isSG = ref(false);
onMounted(() => {
  // 仅施工可以新增、删除、编辑
  isSG.value = userType === 'CONSTRUCTION_COMPANY';
});
</script>
<template>
  <div class="funding-config-page" v-loading="loading">
    <div class="config-title">{{ configTitle }}</div>
    <div class="config-toolbar" v-if="isSG">
      <el-button v-permission="'systemCenter:systemRUleConfig:addConfig'" @click="addConfig" type="primary" plain>新增审核配置</el-button>
      <el-button v-permission="'systemCenter:systemRUleConfig:delConfig'" @click="delConfig" type="danger" plain>批量删除</el-button>
    </div>
    <div class="config-list-container">
      <!-- 配置列表 -->
      <div v-for="(config, configIndex) in configList" :key="config.id || configIndex" class="config-item">
        <div class="config-row">
          <el-checkbox v-model="config.isSelected" @change="(val) => handleCheckboxChange(config, val)"></el-checkbox>
          <div class="config-row-main cursor-pointer" @click="openDetailDialog(config, $event)">
            <div class="config-row-name">名称：{{ config.name || '--' }}</div>
            <div class="config-row-meta">
              {{ getCreatorText(config) }}，
              <span class="config-row-time">{{ getCreateTimeText(config) }}创建</span>
            </div>
          </div>
          <el-button link v-if="isSG" v-permission="'systemCenter:systemRUleConfig:editConfig'" @click="openEditDialog(config)" type="primary">
            编辑
          </el-button>
          <el-button link v-if="isSG" type="primary" @click="openDetailDialog(config)">详情</el-button>
          <el-button v-if="isSG" v-permission="'systemCenter:systemRUleConfig:delConfig'" type="danger" link @click="delSingleConfig(config)">
            删除
          </el-button>
        </div>
      </div>
    </div>
    <!-- 人员选择组件 -->
    <selectResponsible
      ref="SelectResponsibleRef"
      :projectId="projectId"
      :unionSupervisionId="unionSupervisionId"
      @confirm="handleResponsibleConfirm" />
    <DefaultDialog
      destroy-on-close
      :title="editingDialogConfig ? '编辑审批流程' : '新增审批流程'"
      v-model="addDialogVisible"
      width="1090px"
      class="add-flow-dialog">
      <div class="add-flow-body">
        <div class="add-flow-tip">注：审核顺序由上至下依次进行审核！</div>
        <el-form :model="addDialogForm" label-position="top">
          <el-form-item label="流程名称" required>
            <el-input class="flow-name-input" placeholder="请输入" v-model="addDialogForm.name" maxlength="50"></el-input>
          </el-form-item>
          <div class="audit-node-list">
            <div v-for="(node, index) in addDialogForm.flowList" :key="index" class="audit-node-row">
              <el-form-item label="审核节点名称" required>
                <el-input placeholder="请输入" v-model="node.name" maxlength="50"></el-input>
              </el-form-item>
              <el-form-item label="审核类型" required>
                <el-select placeholder="请选择" v-model="node.type" @change="(val) => handleDialogFlowTypeChange(val, index)">
                  <el-option v-for="item in levelTypeOptions" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="单位名称" required>
                <el-input placeholder="选择审核类型后自动带入" v-model="node.unitName" maxlength="50" readonly></el-input>
              </el-form-item>
              <el-form-item label="审核人员" required>
                <el-input
                  :model-value="getDialogReviewerText(node)"
                  placeholder="请选择"
                  readonly
                  class="reviewer-select-input"
                  @click="openDialogReviewer(node, index)" />
              </el-form-item>
              <el-form-item label="多人审批方式" required>
                <el-select placeholder="请选择" v-model="node.signType">
                  <el-option value="COUNTERSIGN" label="会签">
                    <span class="flex items-center gap-1">
                      会签
                      <el-tooltip content="多名审批人的审批结果一致为通过时，审批结果才视为通过" placement="top">
                        <el-icon><WarningFilled /></el-icon>
                      </el-tooltip>
                    </span>
                  </el-option>
                  <el-option value="OR_SIGN" label="或签">
                    <span class="flex items-center gap-1">
                      或签
                      <el-tooltip content="多名审批人中，有一人通过或拒绝即可完成审批" placement="top">
                        <el-icon><WarningFilled /></el-icon>
                      </el-tooltip>
                    </span>
                  </el-option>
                </el-select>
              </el-form-item>
              <el-button class="audit-node-delete" link type="danger" @click="removeDialogNode(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
          <div class="add-node-box" @click="addDialogNode">新增审核节点（需要进行多层级审核，可新增节点配置）</div>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer add-flow-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAddDialog">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <DefaultDialog destroy-on-close title="审批流程详情" v-model="detailDialogVisible" width="1090px" class="detail-flow-dialog">
      <div class="detail-flow-body">
        <div class="detail-flow-header">
          <div>流程名称：{{ detailConfig.name || '--' }}</div>
          <div>创建人：{{ getCreatorText(detailConfig) }}</div>
          <div>创建时间：{{ getCreateTimeText(detailConfig) }}</div>
        </div>
        <div class="detail-node-list">
          <div v-for="(flow, index) in detailConfig.flowList || []" :key="flow.id || index" class="detail-node-card">
            <div class="detail-node-grid">
              <div>审核节点名称：{{ flow.name || '--' }}</div>
              <div>审核类型：{{ getOptionLabel(levelTypeOptions, flow.type) }}</div>
              <div>单位名称：{{ getFlowUnitText(flow) }}</div>
              <div>多人审批方式：{{ getOptionLabel(signTypeOptions, flow.signType) }}</div>
            </div>
            <div class="detail-reviewer-row">审核人员：{{ getFlowReviewerText(flow) || '--' }}</div>
          </div>
        </div>
      </div>
    </DefaultDialog>
  </div>
</template>
<style scoped>
.funding-config-page {
  padding: 18px 26px 0;
}

.config-title {
  margin-bottom: 12px;
  color: #303133;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
}

.config-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

/* 配置列表滚动容器 */
.config-list-container {
  max-height: calc(100vh - 210px);
  overflow-y: auto;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 滚动条美化（可选） */
.config-list-container::-webkit-scrollbar {
  width: 6px;
}

.config-list-container::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 3px;
}

.config-list-container::-webkit-scrollbar-track {
  background-color: #f5f5f5;
}
.config-item {
  width: 100%;
  min-height: 82px;
  padding: 0;
  background-color: #f7f7f7;
  border-radius: 4px;
  box-sizing: border-box;
}

.config-row {
  display: flex;
  align-items: center;
  min-height: 82px;
  padding: 16px 14px;
  box-sizing: border-box;
}

.config-row-main {
  flex: 1;
  min-width: 0;
  margin-left: 10px;
}

.config-row-name {
  color: #303133;
  font-size: 14px;
  line-height: 20px;
  word-break: break-all;
}

.config-row-meta {
  margin-top: 8px;
  color: #909399;
  font-size: 13px;
  line-height: 18px;
}

.add-flow-dialog :deep(.el-dialog) {
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 48px);
}

.add-flow-dialog :deep(.jd-custom-dialog-body) {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  padding-bottom: 0;
}

.add-flow-dialog :deep(.jd-custom-dialog-footer) {
  flex-shrink: 0;
}

.add-flow-body {
  max-height: calc(100vh - 190px);
  overflow: hidden;
}

.add-flow-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  margin-bottom: 14px;
  color: #ff7a00;
  font-size: 13px;
  background-color: #fff0dc;
  border-radius: 4px;
}

.flow-name-input {
  width: 450px;
}

.audit-node-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: calc(100vh - 510px);
  min-height: 94px;
  overflow-y: auto;
  padding-right: 8px;
}

.audit-node-list::-webkit-scrollbar {
  width: 6px;
}

.audit-node-list::-webkit-scrollbar-thumb {
  background-color: #c7c7c7;
  border-radius: 3px;
}

.audit-node-list::-webkit-scrollbar-track {
  background-color: #f3f3f3;
}

.audit-node-row {
  display: grid;
  grid-template-columns: 190px 190px 190px 190px 190px 20px;
  gap: 12px;
  align-items: end;
  padding: 14px 12px 14px 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.audit-node-row :deep(.el-form-item) {
  margin-bottom: 0;
}

.audit-node-row :deep(.el-select) {
  width: 100%;
}

.audit-node-delete {
  width: 20px;
  height: 32px;
  margin-bottom: 1px;
}

.reviewer-select-input {
  cursor: pointer;
}

.reviewer-select-input :deep(.el-input__inner) {
  cursor: pointer;
}

.add-node-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  margin-top: 12px;
  color: #168bff;
  font-size: 14px;
  background-color: #eef7ff;
  border: 1px dashed #168bff;
  border-radius: 6px;
  cursor: pointer;
}

.add-flow-footer {
  display: flex;
  justify-content: center;
  gap: 20px;
  padding-bottom: 10px;
}

.detail-flow-body {
  min-height: 560px;
}

.detail-flow-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  row-gap: 18px;
  margin-bottom: 18px;
  color: #303133;
  font-size: 14px;
  line-height: 20px;
}

.detail-node-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: calc(100vh - 260px);
  overflow-y: auto;
}

.detail-node-card {
  padding: 18px 16px 22px;
  background-color: #f7f7f7;
  border-radius: 8px;
}

.detail-node-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1.2fr 1fr;
  gap: 18px;
  color: #303133;
  font-size: 14px;
  line-height: 20px;
}

.detail-reviewer-row {
  margin-top: 16px;
  color: #303133;
  font-size: 14px;
  line-height: 20px;
}
</style>
