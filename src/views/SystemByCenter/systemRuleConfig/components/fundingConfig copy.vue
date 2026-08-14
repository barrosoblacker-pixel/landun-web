<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import selectResponsible from '@/components/biz/selectUserComponent/selectByRadio.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { addFundingConfig, queryFundingConfig, delFundingConfig, queryOrgByTypeFundingConfig } from '@/data/systemRuleConfig/fundingConfig';
import { Plus } from '@element-plus/icons-vue';
import { useSectionStore } from '@/store/sectionStore';
const props = defineProps({
  activeName: {
    type: String,
    default: '',
  },
});
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type: userType } = userIdentity.value;
const loading = ref(false);
const configList = ref([]);
const formRefs = ref([]);
const visible = ref(false);
const formRefsTwo = ref([]);
const selectedConfigList = ref([]);
// 处理复选框变更
const handleCheckboxChange = (configId, isChecked) => {
  const config = configList.value.find((item) => item.id === configId.id);
  if (isChecked) {
    config.isSelected = isChecked;
    selectedConfigList.value.push(config.id);
  } else {
    selectedConfigList.value = selectedConfigList.value.filter((id) => id !== config);
  }
};
const showAllLevels = ref({}); // 控制每个配置是否显示所有级别
// 切换显示所有级别
const toggleShowAll = (configId) => {
  showAllLevels.value[configId] = !showAllLevels.value[configId];
};
const typeMap = ref({
  fundingConfig: 'PLAN', // 使用计划
  siteSignature: 'ENDORSE', // 现场签认
  fundingConfigRecord: 'RECORD', // 使用记录
});

const levelTypeOptions = ref([
  { label: '内部审核', value: 'INTERNAL_AUDIT' },
  { label: '行业监管审核', value: 'INDUSTRY_AUDIT' },
  { label: '企业监管审核', value: 'COMPANY_AUDIT' },
  { label: '监理标段审核', value: 'SUPERVISION_AUDIT' },
  { label: '建设单位审核', value: 'CLIENT_AUDIT' },
]);
// 新增 / 批量删除 按钮是否禁用
const disableAddAndDel = computed(() => {
  return configList.value.some((item) => item.editMode);
});
// 初始化新配置模板
const createNewConfig = () => ({
  name: 'xxxx审核',
  type: typeMap.value[props.activeName],
  projectId: projectId,
  orgId: orgId,
  flowList: [
    {
      name: '一级审核',
      reviewType: false,
      type: '',
      lastValidType: '',
      signType: 'OR_SIGN',
      userType: '',
      projectId: projectId,
      orgId: orgId,
      isOpen: true,
      users: [],
      userList: {}, // 实际新增/编辑提交的是users，前端提交无影响，接口会返回
      editStatus: 1, // 添加时不需要获取
    },
  ],
  editMode: true,
});
// 添加复查级别
const addReviewLevel = (config) => {
  const levelCount = config.flowList.length;
  config.flowList.push({
    name: `${toChineseNumber(levelCount + 1)}级审核`,
    isOpen: true,
    type: '',
    lastValidType: '',
    users: [],
    reviewType: false,
    signType: 'OR_SIGN',
    userType: '',
    projectId: projectId,
    orgId: orgId,
    userList: {}, // 实际新增/编辑提交的是users，前端提交无影响，接口会返回
    editStatus: 1, // 添加时不需要获取
  });

  currentConfig.value = config;
  currentLevelIndex.value = levelCount;
};
function toChineseNumber(num) {
  const chineseNums = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num >= 0 && num <= 10) {
    return chineseNums[num];
  }
  return num + '级'; // 超出部分退回数字表示
}

// 切换编辑模式
const toggleEdit = (id) => {
  const config = configList.value.find((item) => item.id === id);

  config.flowList.map((level) => {
    // editStatus 编辑状态 实际不用提交
    // 0-第一次由查看改为编辑状态，需要在点击 添加 人员时根据审核类型查询标段/监管单位信息
    // 1-已查询过，不用再次查询
    if (!level.editStatus) {
      level.editStatus = 0;
      level.users = [];
      // 切换编辑时 需手动生成新users
      for (const key in level.userList) {
        level.users = level.users.concat(level.userList[key]);
      }
    }
  });

  if (config) config.editMode = !config.editMode;
};
// 添加新配置
const addConfig = () => {
  const config = createNewConfig();
  configList.value.unshift(config);

  currentConfig.value = config;
  currentLevelIndex.value = 0;
};
// 删除配置
const delConfig = () => {
  if (selectedConfigList.value.length === 0) {
    ElMessage.error('请选择要删除的配置');
    return;
  }
  ElMessageBox.confirm('确定删除选中的配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    loading.value = true;
    delFundingConfig(selectedConfigList.value)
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
const SelectResponsibleRef = ref(null);
const currentEditingConfig = ref(null);
const selectUserData = ref([]);
// 打开人员选择弹窗
const addPerson = async (config, levelIndex, userListKey) => {
  const originalLevel = config.flowList[levelIndex] || {};

  if (!originalLevel.editStatus) {
    currentConfig.value = config;
    currentLevelIndex.value = levelIndex;
    await queryOrgByTypeFn(originalLevel.type, true);
    // 不用再次获取
    originalLevel.editStatus = 1;
  }

  if (originalLevel.orgByTypeArr.length === 0) {
    ElMessage.error('当前审核类型无标段/监管单位信息，请切换其他审核类型');
    return;
  }

  currentEditingConfig.value = { config, levelIndex, userListKey };
  const userType = originalLevel?.userType || 'DEPT';
  selectUserData.value = originalLevel.users.map((user) => ({
    ...user,
    displayText: user.businessName,
    id: user.businessId,
    filterType: userType === 'PERSON' ? 'name' : userType === 'DEPT' ? 'departmentName' : 'postName',
  }));
  SelectResponsibleRef.value.open(selectUserData.value || [], originalLevel.orgByTypeArr);
};
// 处理人员选择确认
const handleResponsibleConfirm = (data) => {
  selectUserData.value = JSON.parse(JSON.stringify(data.rawData));
  if (!currentEditingConfig.value) return;
  const { config, levelIndex, userListKey } = currentEditingConfig.value;
  const users = data.rawData.map((item) => ({
    businessId: item.id,
    businessName: item.displayText,
    orgId: item.orgId,
    projectId: item.projectId,
    filterType: item.filterType,
  }));
  config.flowList[levelIndex].users = users;
  config.flowList[levelIndex].userList[userListKey] = users;
  config.flowList[levelIndex].userType =
    data.rawData[0].filterType === 'name' ? 'PERSON' : data.rawData[0].filterType === 'departmentName' ? 'DEPT' : 'POST';
  currentEditingConfig.value = null;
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
        users: level.users.map((item) => ({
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
    }
  } catch (error) {
    console.error('保存配置失败', error);
  } finally {
    loading.value = false;
  }
};
const reviewNameRename = ref('');
const currentConfig = ref(null);
const currentLevelIndex = ref(-1);
const nameType = ref('');
// 重命名复查级别
const handleRename = (config, levelIndex, type) => {
  nameType.value = type;
  visible.value = true;
  currentConfig.value = config;
  currentLevelIndex.value = levelIndex;
  if (type === 'title') {
    reviewNameRename.value = config.name;
  } else {
    reviewNameRename.value = config.flowList[levelIndex].name;
  }
};
// 开关状态改变
const handleSwitchChange = (val, config, levelIndex) => {
  config.flowList[levelIndex].isOpen = val;
};
const submit = () => {
  if (!reviewNameRename.value.trim()) {
    ElMessage.warning('请输入有效的名称');
    return;
  }
  if (nameType.value === 'title') {
    currentConfig.value.name = reviewNameRename.value;
  } else {
    currentConfig.value.flowList[currentLevelIndex.value].name = reviewNameRename.value;
  }
  visible.value = false;
};
// 审核类型 单选操作
const handleFlowTypeChange = (val, config, levelIndex) => {
  // 校验同一审批流程内是否存在相同的审核类型（排除当前级别）
  const hasDuplicateType = (config?.flowList || []).some((level, idx) => idx !== levelIndex && level?.type === val);
  if (hasDuplicateType) {
    ElMessage.error('同一审批流程内，环节审核类型不支持多选');
    // 恢复到上一次合法选择
    const previousType = config.flowList[levelIndex].lastValidType || '';
    config.flowList[levelIndex].type = previousType;
    return;
  }

  // 记录当前上下文，依据选择的审核类型查询对应的组织数据
  currentConfig.value = config;
  currentLevelIndex.value = levelIndex;
  // 更新上一次合法选择
  config.flowList[levelIndex].lastValidType = val;
  queryOrgByTypeFn(val);
};
const unionSupervisionId = ref(''); // 监管单位id
const queryOrgByTypeFn = async (type, isTagEdit = false) => {
  try {
    loading.value = true;
    const params = {
      orgId: orgId, // 用户信息中获取的orgId 注:需优先在顶部标段选择中获取此字段 防止配置错误
      type,
    };
    const { code, data } = await queryOrgByTypeFundingConfig(params);
    if (code === 200) {
      unionSupervisionId.value = type == 'INDUSTRY_AUDIT' ? data[0]?.id : '';
      const level = currentConfig.value.flowList[currentLevelIndex.value];
      level.orgByTypeArr = data || [];
      if (!isTagEdit) {
        level.userList = {};
        if (level.orgByTypeArr.length === 0) {
          level.userList[`--`] = []; // 无数据时 增加默认项
        } else {
          level.orgByTypeArr.map((org) => {
            // 行业监管、企业监管只有单位name 没有标段号code
            level.userList[`${org.code ? `${org.code}:` : ''}${org.name}`] = [];
          });
        }
        level.users = [];
      }
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
const queryConfigList = async () => {
  try {
    loading.value = true;
    const params = {
      projectId: projectId,
      orgIds: orgList.value.map((item) => item.id).length > 0 ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
      type: typeMap.value[props.activeName],
    };
    const res = await queryFundingConfig(params);
    if (res.code === 200) {
      configList.value = res.data;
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
      selectUserData.value = [];
    }
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false;
  }
};
watch(
  () => props.activeName,
  () => {
    queryConfigList();
  },
  { immediate: true }
);
const isSG = ref(false);
onMounted(() => {
  // 仅施工可以新增、删除、编辑
  isSG.value = userType === 'CONSTRUCTION_COMPANY';
});
</script>
<template>
  <div v-loading="loading">
    <!-- 操作按钮 -->
    <div class="mb-4" v-if="isSG">
      <el-button v-permission="'systemCenter:systemRUleConfig:addConfig'" :disabled="disableAddAndDel" @click="addConfig" type="primary" plain
        >新增审核配置</el-button
      >
      <el-button v-permission="'systemCenter:systemRUleConfig:delConfig'" :disabled="disableAddAndDel" @click="delConfig" type="danger" plain
        >批量删除</el-button
      >
    </div>
    <div class="config-list-container">
      <!-- 配置列表 -->
      <div v-for="config in configList" :key="config.id" class="config-item">
        <!-- 非编辑状态 -->
        <div v-if="!config.editMode">
          <div class="flex items-center justify-between pl-4">
            <div class="flex items-center">
              <el-checkbox v-model="config.isSelected" @change="(val) => handleCheckboxChange(config, val)"></el-checkbox>
              <div class="mr-1 ml-2">{{ config.name }}</div>
            </div>
            <el-button v-if="isSG" v-permission="'systemCenter:systemRUleConfig:editConfig'" @click="toggleEdit(config.id)" type="primary"
              >编辑</el-button
            >
          </div>

          <!-- 渲染复查级别（非编辑状态） -->
          <div class="level-container">
            <!-- 始终显示第一级 -->
            <div class="level-item" v-if="config.flowList.length > 0">
              <div class="flex items-center">
                <div class="mt-3 mb-3">{{ config.flowList[0].name }}</div>
                <el-switch class="mr-2 ml-2" v-model="config.flowList[0].isOpen" disabled></el-switch>
              </div>
              <div v-show="config.flowList[0].isOpen">
                <el-form :model="config.flowList[0]" ref="formRefs">
                  <el-form-item prop="type">
                    <el-radio-group v-model="config.flowList[0].type" disabled>
                      <el-radio v-for="item in levelTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-form>
              </div>
              <div
                v-show="config.flowList[0].isOpen"
                class="itemBack"
                v-for="(users, userListKey, orgIndex) in config.flowList[0].userList"
                :key="orgIndex">
                <div class="mb-2">{{ userListKey }}</div>
                <el-tag v-for="(item, i) in users" :key="i" class="tagClass">
                  {{ item.businessName }}
                </el-tag>
              </div>
            </div>

            <!-- 查看全部时显示剩余级别（修复 v-if 和 v-for 冲突 + 调整收起按钮位置） -->
            <div v-if="showAllLevels[config.id]">
              <!-- 先渲染所有剩余级别 -->
              <template v-for="(level, index) in config.flowList" :key="level.id || index">
                <div class="level-item" v-if="index > 0">
                  <div class="flex items-center">
                    <div class="mt-3 mb-3">{{ level.name }}</div>
                    <el-switch class="mr-2 ml-2" v-model="level.isOpen" disabled></el-switch>
                  </div>
                  <div v-show="level.isOpen">
                    <el-form :model="level" ref="formRefs">
                      <el-form-item prop="type">
                        <el-radio-group v-model="level.type" disabled>
                          <el-radio v-for="item in levelTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio>
                        </el-radio-group>
                      </el-form-item>
                    </el-form>
                  </div>
                  <div v-show="level.isOpen" class="itemBack" v-for="(users, userListKey, orgIndex) in level.userList" :key="orgIndex">
                    <div class="mb-2">{{ userListKey }}</div>
                    <el-tag v-for="(item, i) in users" :key="i" class="tagClass">
                      {{ item.businessName }}
                    </el-tag>
                  </div>
                </div>
              </template>

              <!-- 收起按钮放在所有级别底部 -->
              <div class="text-center">
                <el-button type="text" @click="toggleShowAll(config.id)" class="text-primary"> 收起 </el-button>
              </div>
            </div>

            <!-- 查看全部按钮（仅在未展开且有多个级别时显示） -->
            <div v-if="config.flowList.length > 1 && !showAllLevels[config.id]" class="text-center">
              <el-button type="text" @click="toggleShowAll(config.id)" class="text-primary"> 查看全部 </el-button>
            </div>
          </div>
        </div>

        <!-- 编辑状态 -->
        <div v-else>
          <div class="flex items-center justify-between pl-4">
            <div class="mr-1 flex">
              <div class="mr-1">{{ config.name }}</div>
              <span class="text-primary cursor-pointer mr-2 ml-2" @click="handleRename(config, index, 'title')">重命名</span>
            </div>
            <el-button @click="saveConfig(config)" type="primary">保存</el-button>
          </div>

          <!-- 渲染所有复查级别（编辑状态） -->
          <div v-for="(level, index) in config.flowList" :key="index" class="pl-4">
            <div class="flex items-center">
              <div class="mt-3 mb-3">{{ level.name }}</div>
              <span class="text-primary cursor-pointer mr-2 ml-2" @click="handleRename(config, index, 'noTitle')">重命名</span>
              <el-switch class="mr-2" v-model="level.isOpen" @change="(val) => handleSwitchChange(val, config, index)"></el-switch>
              <!-- 添加必填验证的 radio-group -->
            </div>
            <div v-show="level.isOpen">
              <el-form :model="level" ref="formRefs">
                <el-form-item prop="type">
                  <el-radio-group v-model="level.type" @change="(val) => handleFlowTypeChange(val, config, index)">
                    <el-radio v-for="item in levelTypeOptions" :key="item.value" :value="item.value">{{ item.label }}</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-form>
            </div>

            <div class="itemBack" v-show="level.isOpen">
              <div v-for="(users, userListKey, orgIndex) in level.userList" :key="orgIndex">
                <div class="mb-2">{{ userListKey }}</div>
                <div>
                  <el-tag v-for="(item, i) in users" :key="i" class="tagClass">
                    {{ item.businessName }}
                  </el-tag>
                  <el-button type="primary" class="tagClass" plain @click="addPerson(config, index, userListKey)">
                    <el-icon><Plus /></el-icon>添加
                  </el-button>
                </div>
              </div>
              <el-form :model="level" ref="formRefsTwo" style="margin-top: 18px">
                <el-form-item prop="signType">
                  <el-radio-group v-model="level.signType">
                    <el-radio value="COUNTERSIGN">会签（多名审批人的审批结果一致为通过时，审批结果才视为通过）</el-radio>
                    <el-radio value="OR_SIGN">或签（多名审批人中，有一人通过或拒绝即可完成审批）</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-form>
            </div>
          </div>

          <!-- 新增复查级别按钮 -->
          <div class="dashed-box2" @click="addReviewLevel(config)">
            <span>新增级别</span>
          </div>
          <!-- <div class="text-center pt-10 pb-2">
            <el-button @click="configList = []">取消</el-button>
            <el-button @click="saveConfig(config)" type="primary">保存</el-button>
          </div> -->
        </div>
      </div>
    </div>
    <!-- 人员选择组件 -->
    <selectResponsible
      ref="SelectResponsibleRef"
      :projectId="projectId"
      :unionSupervisionId="unionSupervisionId"
      @confirm="handleResponsibleConfirm" />
    <DefaultDialog destroy-on-close title="重命名" v-model="visible" style="width: 200px">
      <el-input placeholder="请输入名称" v-model="reviewNameRename" maxlength="50"></el-input>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="visible = false">取 消</el-button>
          <el-button type="primary" @click="submit">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<style scoped>
/* 配置列表滚动容器 */
.config-list-container {
  max-height: calc(100vh - 210px);
  overflow-y: auto;
  padding-right: 10px;
  border-radius: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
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
  width: calc((100% - 16px) / 2);
  /* min-width: 700px; */
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f9f9f9;
  border-radius: 4px;
  box-sizing: border-box;
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.config-body {
  margin-bottom: 10px;
}

.config-footer {
  display: flex;
  justify-content: flex-end;
}

.tagClass {
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 8px 10px;
  margin: 0 10px 10px 0;
  min-height: 32px;
  border-radius: 4px;
  min-width: 100px;
  text-align: center;
  white-space: nowrap;
}

.text-primary {
  color: var(--el-color-primary);
}

.add-level-btn {
  margin-top: 10px;
  margin-left: 16px;
}
.dashed-box2 {
  width: 97%;
  margin: 10px auto 0; /* 水平居中 */
  border: 2px dashed #3f97f8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  margin-top: 10px;
  min-height: 60px;
  cursor: pointer;
  transition: all 0.3s;
  color: #3f97f8;
  background-color: rgba(63, 151, 248, 0.05);
}
.dashed-box2:hover {
  background-color: rgba(63, 151, 248, 0.1);
  transform: scale(1.02);
}
.dashed-box2 span {
  font-size: 14px;
  font-weight: 500;
}
.itemBack {
  background-color: white;
  padding: 15px;
}
</style>
