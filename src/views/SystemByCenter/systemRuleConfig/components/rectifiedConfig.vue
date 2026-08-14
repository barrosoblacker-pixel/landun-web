<script setup>
import { ref, onMounted, watch, reactive, computed, nextTick } from 'vue';
import { IdentityTypeOptions } from '@/enums/global';
import { Delete, WarningFilled } from '@element-plus/icons-vue';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { addRectifiledConfig, editRectifiledConfig, getRectifiledConfig, delRectifiledConfig } from '@/data/systemRuleConfig/rectifiledConfig.js';
import { storeToRefs } from 'pinia';
import { getCurOrgAndProjectId } from '@/utils/section';
import { ElMessage, ElMessageBox } from 'element-plus';

// 状态管理
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList, sectionId } = storeToRefs(useSectionStore());
const { options: filterOptions } = IdentityTypeOptions;

//判断是否为自己所在的标段或监管单位
const sectionInfo = ref(getCurOrgAndProjectId(2));

// 组件状态
const loading = ref(false); // 加载状态
const SelectResponsibleRef = ref();
const filerIdentityTypes = ['ADMIN', 'WORKER', 'PROJECT_MANAGER', 'CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
const personOptions = filterOptions.filter((option) => !filerIdentityTypes.includes(option.value));
const configList = ref([]);
const selectedConfigList = ref({ ids: [] });

// 弹窗状态
const dialogVisible = ref(false);
const dialogType = ref('add'); // 'add' or 'edit'
const detailVisible = ref(false);
const editFormRef = ref(null);
const currentLevelIndex = ref(-1);

// 新增 / 批量删除 按钮是否禁用
const disableAddAndDel = computed(() => {
  return false;
});

// 初始化新配置模板
const defaultForm = () => ({
  id: '',
  name: '',
  identityType: '',
  reviewLevels: [
    {
      reviewName: '一级复查节点',
      reviewType: true,
      orSignCoSign: '',
      rectificationReview: [],
      rectificationReviewName: [],
    },
  ],
});
const editForm = ref(defaultForm());

const formRules = reactive({
  name: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
  identityType: [{ required: true, message: '请选择检查人身份', trigger: 'change' }],
});

const getIdentityLabel = (val) => {
  const opt = personOptions.find((o) => o.value === val);
  return opt ? opt.label : val;
};

const getOrSignLabel = (val) => {
  if (val === 'COUNTERSIGN') return '会签';
  if (val === 'OR_SIGN') return '或签';
  return '';
};

// 获取选人名称文本展示
const getDisplayNames = (namesArray) => {
  if (!namesArray || namesArray.length === 0) return '';
  return namesArray.map((item) => item.identityName ?? item.departmentName ?? item.postName).join('，');
};

const openAddDialog = () => {
  dialogType.value = 'add';
  editForm.value = defaultForm();
  dialogVisible.value = true;
};

const openEditDialog = (config) => {
  dialogType.value = 'edit';
  editForm.value = {
    id: config.id,
    name: config.name,
    identityType: config.identityType,
    reviewLevels: JSON.parse(JSON.stringify(config.reviewLevels)),
  };
  dialogVisible.value = true;
};

const openDetailDialog = (config) => {
  editForm.value = {
    ...config,
    reviewLevels: JSON.parse(JSON.stringify(config.reviewLevels)),
  };
  detailVisible.value = true;
};

// 删除配置 (批量)
const delConfig = () => {
  if (selectedConfigList.value.ids.length === 0) {
    ElMessage.error('请选择要删除的配置');
    return;
  }
  handleDeleteConfig(selectedConfigList.value);
};

// 单条删除
const handleSingleDelete = (config) => {
  handleDeleteConfig({ ids: [config.id] });
};

const handleDeleteConfig = (payload) => {
  ElMessageBox.confirm('确定删除选中的配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    loading.value = true;
    delRectifiledConfig(payload)
      .then((res) => {
        if (res.code === 200) {
          ElMessage.success('删除成功');
          getConfigList();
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

// 添加复查级别
const addReviewLevel = async () => {
  const levelCount = editForm.value.reviewLevels.length;
  editForm.value.reviewLevels.push({
    reviewName: `${toChineseNumber(levelCount + 1)}级复查节点`,
    reviewType: true,
    orSignCoSign: '',
    rectificationReview: [],
    rectificationReviewName: [],
  });

  await nextTick();
  if (editFormRef.value && editFormRef.value.$el) {
    editFormRef.value.$el.scrollTo({
      top: editFormRef.value.$el.scrollHeight,
      behavior: 'smooth',
    });
  }
};

const removeReviewLevel = (index) => {
  editForm.value.reviewLevels.splice(index, 1);
};

function toChineseNumber(num) {
  const chineseNums = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (num >= 0 && num <= 10) {
    return chineseNums[num];
  }
  return num + '级'; // 超出部分退回数字表示
}

// 打开人员选择弹窗
const addPerson = (levelIndex) => {
  currentLevelIndex.value = levelIndex;
  const rawData = editForm.value.reviewLevels[levelIndex].rectificationReview || [];
  SelectResponsibleRef.value.open(rebuildOriginalStructure(rawData));
};

// 处理人员选择确认
const handleResponsibleConfirm = (data) => {
  if (currentLevelIndex.value === -1) return;
  const transformedData = transformSelectedData(data.rawData);
  editForm.value.reviewLevels[currentLevelIndex.value].rectificationReview = transformedData;
  editForm.value.reviewLevels[currentLevelIndex.value].rectificationReviewName = transformedData;
  currentLevelIndex.value = -1;
};

// 处理复选框变更
const handleCheckboxChange = (configId, isChecked) => {
  const config = configList.value.find((item) => item.id === configId.id);
  if (isChecked) {
    config.isSelected = isChecked;
    selectedConfigList.value.ids.push(config.id);
  } else {
    selectedConfigList.value.ids = selectedConfigList.value.ids.filter((id) => id !== config.id);
  }
};

// 转换人员选择数据为接口格式
const transformSelectedData = (originalData) => {
  if (!Array.isArray(originalData)) return [];
  return originalData.map((person) => {
    let evenType = person.evenType;
    if (!evenType) {
      switch (person.filterType) {
        case 'name':
          evenType = 'PEOPLE';
          break;
        case 'departmentName':
          evenType = 'DEPARTMENT';
          break;
        case 'postName':
          evenType = 'POST';
          break;
        default:
          evenType = 'PEOPLE';
      }
    }

    const item = { evenType, orgId: person.orgId };
    if (evenType === 'PEOPLE') {
      item.identityId = person.identityId || person.id;
      item.identityName = person.identityName || person.name;
    } else if (evenType === 'POST') {
      item.postId = person.postId || person.id;
      item.postName = person.postName || person.name;
    } else if (evenType === 'DEPARTMENT') {
      item.departmentId = person.departmentId || person.id;
      item.departmentName = person.departmentName || person.name;
    }
    return item;
  });
};

// 保存配置
const saveConfig = async () => {
  try {
    if (!editFormRef.value) return;
    await editFormRef.value.validate();

    // Validate nodes
    for (const [index, level] of editForm.value.reviewLevels.entries()) {
      if (!level.reviewName) return ElMessage.error(`请输入第${index + 1}个节点的复查节点名称`);
      if (!level.orSignCoSign) return ElMessage.error(`请选择第${index + 1}个节点的多人审批方式`);
      if (!level.rectificationReview || level.rectificationReview.length === 0) return ElMessage.error(`请选择第${index + 1}个节点的审核人员`);
    }

    loading.value = true;

    const rectificationReviewTypeList = editForm.value.reviewLevels.map((level) => {
      return {
        firstLevelReview: level.reviewName,
        firstLevelReviewType: '1', // 默认一直为true即'1'
        firstOrSignCoSign: level.orSignCoSign,
        rectificationReviewList: level.rectificationReview,
      };
    });

    const params = {
      orgId: orgId,
      identityType: editForm.value.identityType,
      name: editForm.value.name,
      rectificationReviewTypeList,
    };

    let res = null;
    if (editForm.value.id) {
      params.id = editForm.value.id;
      res = await editRectifiledConfig(params);
    } else {
      res = await addRectifiledConfig(params);
    }

    if (res.code === 200) {
      ElMessage.success('保存成功');
      dialogVisible.value = false;
      getConfigList();
      selectedConfigList.value = { ids: [] };
    }
  } finally {
    loading.value = false;
  }
};

// 获取配置列表
const getConfigList = async () => {
  loading.value = true;
  try {
    if (!sectionId.value) {
      return;
    }
    const res = await getRectifiledConfig(sectionId.value);
    if (res.code === 200) {
      selectedConfigList.value = { ids: [] }; // 重置选中列表
      configList.value = res.data.map((item) => {
        const configData = JSON.parse(item.json);
        const reviewLevels = [];
        if (configData.rectificationReviewTypeList) {
          configData.rectificationReviewTypeList.forEach((level, index) => {
            reviewLevels[index] = {
              reviewName: level.firstLevelReview,
              reviewType: true,
              orSignCoSign: level.firstOrSignCoSign,
              rectificationReview: level.rectificationReviewList,
              rectificationReviewName: level.rectificationReviewList || [],
            };
          });
        }
        return {
          id: item.id,
          configurationId: item.configurationId,
          identityType: configData.identityType,
          name: configData.name || item.name || '',
          createByName: item.createBy?.name || item.createByName || '',
          createBy: item.createBy,
          createTime: item.createTime || '',
          reviewLevels,
          rawData: item,
          isSelected: false,
        };
      });
    }
  } catch (error) {
    console.log(error, '获取配置列表失败');
  } finally {
    loading.value = false;
  }
};

// 转换为选人组件格式
const rebuildOriginalStructure = (flatArray = []) => {
  return flatArray.map((item) => {
    const filterType = item.evenType === 'PEOPLE' ? 'name' : item.evenType === 'DEPARTMENT' ? 'departmentName' : 'postName';
    let displayText = '';
    if (filterType === 'name') displayText = item.identityName;
    if (filterType === 'departmentName') displayText = item.departmentName;
    if (filterType === 'postName') displayText = item.postName;

    const res = {
      id: item.identityId || item.departmentId || item.postId,
      filterType,
      displayText,
      evenType: item.evenType,
      orgId: item.orgId,
    };

    if (item.identityName) res.name = item.identityName;
    if (item.departmentName) res.departmentName = item.departmentName;
    if (item.postName) res.postName = item.postName;

    return res;
  });
};

onMounted(() => {
  getConfigList();
});

watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    getConfigList();
  },
  { deep: true }
);
</script>

<template>
  <div v-loading="loading">
    <!-- 操作按钮 -->
    <div class="mb-4" v-if="sectionInfo.isOwnSection">
      <el-button v-permission="'systemCenter:systemRUleConfig:addConfig'" :disabled="disableAddAndDel" @click="openAddDialog" type="primary" plain>
        新增复查配置
      </el-button>
      <el-button v-permission="'systemCenter:systemRUleConfig:delConfig'" :disabled="disableAddAndDel" @click="delConfig" type="danger" plain>
        批量删除
      </el-button>
    </div>

    <div class="config-list-container">
      <!-- 配置列表 -->
      <div v-for="config in configList" :key="config.id" class="list-card-item cursor-pointer" @click="openDetailDialog(config)">
        <div class="card-left">
          <div @click.stop>
            <el-checkbox v-model="config.isSelected" @change="(val) => handleCheckboxChange(config, val)"></el-checkbox>
          </div>
          <div class="card-content">
            <div class="card-title">名称：{{ config.name || `${getIdentityLabel(config.identityType)}审核` }}</div>
            <div class="card-subtitle">{{ config?.createBy?.name || '未知' }}，{{ config.createTime || '未知时间' }}创建</div>
          </div>
        </div>
        <div class="card-right" @click.stop>
          <el-link
            v-if="sectionInfo.isOwnSection"
            v-permission="'systemCenter:systemRUleConfig:editConfig'"
            type="primary"
            :underline="false"
            @click="openEditDialog(config)"
            class="mr-3"
            >编辑</el-link
          >
          <el-link type="primary" :underline="false" @click="openDetailDialog(config)" class="mr-3">详情</el-link>
          <el-link
            v-if="sectionInfo.isOwnSection"
            v-permission="'systemCenter:systemRUleConfig:delConfig'"
            type="danger"
            :underline="false"
            @click="handleSingleDelete(config)"
            >删除</el-link
          >
        </div>
      </div>
    </div>

    <div v-if="configList.length === 0">
      <el-empty description="暂无数据" />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogType === 'add' ? '新增审批流程' : '编辑审批流程'" width="800px" destroy-on-close>
      <div class="dialog-alert-bar">注：复查顺序由上至下依次进行复查！</div>

      <el-form :model="editForm" :rules="formRules" ref="editFormRef" label-position="top" class="custom-scroll-form">
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="流程名称" prop="name" class="is-required">
            <el-input v-model="editForm.name" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label="检查人身份" prop="identityType" class="is-required">
            <template #label>
              检查人身份
              <span class="text-gray-400 font-normal ml-2 text-xs">此身份人员检查问题采用当前问题复查配置</span>
            </template>
            <el-select v-model="editForm.identityType" placeholder="请选择" style="width: 100%">
              <el-option v-for="item in personOptions" :key="item.value" :value="item.value" :label="item.label"></el-option>
            </el-select>
          </el-form-item>
        </div>

        <div v-for="(level, index) in editForm.reviewLevels" :key="index" class="node-card relative">
          <div class="grid grid-cols-3 gap-4 w-full">
            <el-form-item label="复查节点名称" class="!mb-0 is-required">
              <el-input v-model="level.reviewName" placeholder="请输入"></el-input>
            </el-form-item>

            <el-form-item label="多人审批方式" class="!mb-0 is-required">
              <el-select v-model="level.orSignCoSign" placeholder="请选择" style="width: 100%">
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

            <el-form-item label="审核人员" class="!mb-0 is-required">
              <div class="flex w-full items-center gap-2">
                <el-input
                  readonly
                  :value="getDisplayNames(level.rectificationReviewName)"
                  placeholder="请选择"
                  @click="addPerson(index)"
                  class="cursor-pointer flex-1">
                </el-input>
                <el-icon
                  v-if="editForm.reviewLevels.length > 1"
                  color="#f56c6c"
                  class="cursor-pointer"
                  style="font-size: 20px"
                  @click="removeReviewLevel(index)"
                  ><Delete
                /></el-icon>
              </div>
            </el-form-item>
          </div>
        </div>

        <div class="dashed-add-btn" @click="addReviewLevel">新增复查节点（需要进行多层级复查审核，可新增节点配置）</div>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center mt-4">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveConfig" :loading="loading">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="详情" width="800px" destroy-on-close>
      <div class="mb-4 grid grid-cols-2 gap-y-3 text-sm text-gray-700">
        <div>流程名称：{{ editForm.name || '-' }}</div>
        <div>检查人身份：{{ getIdentityLabel(editForm.identityType) }}</div>
        <div>创建人：{{ editForm.createByName || '-' }}</div>
        <div>创建时间：{{ editForm.createTime || '-' }}</div>
      </div>

      <div v-for="(level, index) in editForm.reviewLevels" :key="index" class="detail-node-card">
        <div class="grid grid-cols-2 gap-y-3 text-sm">
          <div>
            复查节点名称：<span class="text-gray-500">{{ level.reviewName }}</span>
          </div>
          <div>
            多人审批方式：<span class="text-gray-500">{{ getOrSignLabel(level.orSignCoSign) }}</span>
          </div>
          <div class="col-span-2">
            审核人员：<span class="text-gray-500">{{ getDisplayNames(level.rectificationReviewName) || '-' }}</span>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 人员选择组件 -->
    <PersonnelSelection ref="SelectResponsibleRef" :projectId="projectId" @confirm="handleResponsibleConfirm" />
  </div>
</template>

<style scoped>
.config-list-container {
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  padding-right: 10px;
}

.config-list-container::-webkit-scrollbar {
  width: 6px;
}
.config-list-container::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 3px;
}

.list-card-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px 20px;
  margin-bottom: 12px;
  transition: box-shadow 0.3s;
}
.list-card-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.card-left {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.card-subtitle {
  font-size: 13px;
  color: #999;
}

.card-right {
  display: flex;
  align-items: center;
}

.dialog-alert-bar {
  background-color: #fff8e6;
  color: #e6a23c;
  padding: 10px 16px;
  border-radius: 4px;
  text-align: center;
  font-size: 14px;
  margin-bottom: 20px;
}

.node-card {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}

.dashed-add-btn {
  border: 1px dashed #409eff;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  color: #409eff;
  cursor: pointer;
  font-size: 14px;
  background-color: #f0f7ff;
  transition: all 0.3s;
}
.dashed-add-btn:hover {
  background-color: #e6f1fc;
}

.detail-node-card {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

:deep(.el-input__wrapper.is-focus) {
  cursor: pointer;
}
:deep(.el-input__inner) {
  cursor: pointer;
}
:deep(.el-dialog__header) {
  padding-bottom: 0;
}

.custom-scroll-form {
  max-height: 60vh;
  overflow-y: auto;
  /* 隐藏滚动条 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE 10+ */
}
.custom-scroll-form::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}
</style>
