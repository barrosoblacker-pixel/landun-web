<template>
  <div class="h-full engineering-layout">
    <div class="content-container h-full" v-loading="loadingTwo">
      <!-- 单位工程 -->
      <div class="w-[30%] engineering-card">
        <div>
          <div class="card-header">
            单位工程
            <div class="flex flex-col items-start gap-1">
              <WithPermission :menu-code="'system:unitDivision:addUnitProject'">
                <el-button type="primary" link @click.stop="handleAdd(0, '新增')">新增</el-button>
              </WithPermission>
            </div>
            <!-- <el-tooltip trigger="click" placement="bottom" effect="light">
              <template #content>
                <div class="flex flex-col items-start gap-1">
                  <WithPermission :menu-code="'system:unitDivision:addUnitProject'">
                    <el-button type="primary" link @click.stop="handleAdd(0, '新增')">新增</el-button>
                  </WithPermission>
                </div>
              </template>
              <el-icon :size="14" @click.stop>
                <SvgIcon :icon="'acceptanceRecordAdd'" style="width: 20px; height: 20px" />
              </el-icon>
            </el-tooltip> -->
          </div>
        </div>
        <div v-if="unitProjects.length > 0" class="h-full">
          <el-scrollbar>
            <div
              v-for="(item, index) in unitProjects"
              :key="index"
              class="engineering-item"
              :class="{ 'active-card': selectedUnitProject === item }"
              @click="handleUnitSelect(item)">
              <el-tooltip
                effect="dark"
                :content="item.name + (item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '')"
                placement="top-start">
                <el-text class="name-truncate">
                  {{ item.serialNumber ? `(${item.serialNumber})${item.name}` : item.name
                  }}{{ item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '' }}
                </el-text>
              </el-tooltip>
              <div class="action-buttons">
                <WithPermission :menu-code="'system:unitDivision:addBranch'">
                  <el-button @click.stop="handleAdd(1, '新增分部', item)" link type="primary" class="edit-btn">新增分部</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:editUnitProject'">
                  <el-button @click.stop="handleEdit(0, item, '编辑单位工程')" link type="primary" class="edit-btn">编辑</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:delUnitProject'">
                  <el-button @click.stop="handleDelete(0, item)" link type="danger" class="edit-btn">删除</el-button>
                </WithPermission>
              </div>
            </div>
          </el-scrollbar>
        </div>
        <div v-else class="empty-tip">
          <el-empty :image-size="100" description="暂无数据" />
        </div>
      </div>
      <!-- 分部工程 -->
      <div class="flex-1 min-w-0 engineering-card">
        <div class="card-header">分部工程</div>
        <div v-if="partProjects.length > 0" class="h-full">
          <el-scrollbar>
            <div
              v-for="(item, index) in partProjects"
              :key="index"
              class="engineering-item"
              :class="{ 'active-card': selectedPartProject === item }"
              @click="handlePartSelect(item)">
              <el-tooltip
                effect="dark"
                :content="item.name + (item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '')"
                placement="top-start">
                <el-text class="name-truncate">
                  {{ item.serialNumber ? `(${item.serialNumber})${item.name}` : item.name
                  }}{{ item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '' }}
                </el-text>
              </el-tooltip>
              <div class="action-buttons">
                <WithPermission :menu-code="'system:unitDivision:addBranchProject'">
                  <el-button @click.stop="handleAdd(2, '新增分项', item)" link type="primary" class="edit-btn">新增分项</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:editBranchProject'">
                  <el-button @click.stop="handleEdit(1, item, '编辑分部工程')" link type="primary" class="edit-btn">编辑</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:delBranchProject'">
                  <el-button @click.stop="handleDelete(1, item)" link type="danger" class="edit-btn">删除</el-button>
                </WithPermission>
              </div>
            </div>
          </el-scrollbar>
        </div>
        <div v-else class="empty-tip">
          <el-empty :image-size="100" description="暂无数据" />
        </div>
      </div>

      <!-- 分项工程 -->
      <div class="flex-1 min-w-0 engineering-card">
        <div class="card-header">分项工程</div>
        <div v-if="subProjects.length > 0" class="h-full">
          <!-- && isSubManualSelected -->
          <el-scrollbar>
            <div
              v-for="(item, index) in subProjects"
              :key="index"
              class="engineering-item"
              :class="{ 'active-card': selectedSubProject === item }"
              @click="handleSubProjects(item, true)">
              <el-tooltip
                effect="dark"
                :content="item.name + (item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '')"
                placement="top-start">
                <el-text class="name-truncate">
                  {{ item.serialNumber ? `(${item.serialNumber})${item.name}` : item.name
                  }}{{ item.childrenList?.length > 0 ? `(${item.childrenList?.length})` : '' }}
                </el-text>
              </el-tooltip>
              <div class="action-buttons">
                <WithPermission :menu-code="'system:unitDivision:addSubItemProject'">
                  <el-button @click.stop="handleAdd(3, '新增工序', item)" link type="primary" class="edit-btn">新增工序</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:editSubItemProject'">
                  <el-button @click.stop="handleEdit(2, item, '编辑分项工程')" link type="primary" class="edit-btn">编辑</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:delSubItemProject'">
                  <el-button @click.stop="handleDelete(2, item)" link type="danger" class="edit-btn">删除</el-button>
                </WithPermission>
              </div>
            </div>
          </el-scrollbar>
        </div>
        <div v-else class="empty-tip">
          <el-empty :image-size="100" description="暂无数据" />
        </div>
      </div>

      <!-- 施工工序 -->
      <div class="flex-1 min-w-0 engineering-card">
        <div class="card-header">施工工序</div>
        <div v-if="constructionProcesses.length > 0" class="h-full">
          <!-- && isConstructionManualSelected -->
          <el-scrollbar>
            <div
              v-for="(item, index) in constructionProcesses"
              :key="index"
              class="engineering-item"
              :class="{ 'active-card': selectedConstruction === item }"
              @click="handleConstruction(item, true)">
              <el-tooltip effect="dark" :content="item.name" placement="top-start">
                <el-text class="name-truncate">
                  {{ item.serialNumber ? `(${item.serialNumber})${item.name}` : item.name }}
                </el-text>
              </el-tooltip>
              <div class="action-buttons">
                <WithPermission :menu-code="'system:unitDivision:editConstructionProcess'">
                  <el-button @click="handleEdit(3, item, '编辑施工工序')" link type="primary" class="edit-btn">编辑</el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:unitDivision:delConstructionProcess'">
                  <el-button @click.stop="handleDelete(3, item)" link type="danger" class="edit-btn">删除</el-button>
                </WithPermission>
              </div>
            </div>
          </el-scrollbar>
        </div>
        <div v-else class="empty-tip">
          <el-empty :image-size="100" description="暂无数据" />
        </div>
      </div>
    </div>

    <DefaultDialog destroy-on-close :show-close="true" :title="dialogTitle" v-model="visible" @close="closeDialog" width="26%" lock-scroll>
      <el-form ref="formRef" :rules="rules" :model="form" label-position="top" class="font-norma" v-loading="addLoading">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="序号" prop="serialNumber">
              <template #label>序号<span style="color: #999999; font-size: 13px; font-weight: 400"> 按照A0到Z0字母进行排序</span> </template>
              <el-input maxlength="4" show-word-limit clearable v-model="form.serialNumber" placeholder="例:A、A1、B、B1、C" />
            </el-form-item>
            <el-form-item prop="name" label="名称">
              <el-input v-bind="inputProps" show-word-limit clearable v-model="form.name" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { addRiskUnit, updateRiskUnit, deleteRiskUnit, getRiskUnitList } from '@/data/riskSource/module/unitDivision';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList, sectionId } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: loadingTwo, wrapLoading: wrapLoadingTwo } = useLoading();
const { loading: addLoading, wrapLoading: updateLoading } = useLoading();
// import SvgIcon from '@/components/base/SvgIcon.vue';
import { ElMessageBox, ElMessage } from 'element-plus';

// const isSubManualSelected = ref(false);
// const isConstructionManualSelected = ref(false);

// 单位工程
const unitProjects = ref([]);
// 分部工程
const partProjects = ref([]);
// 分项工程
const subProjects = ref([]);
// 施工工序
const constructionProcesses = ref([]);
const visible = ref(false);
const dialogTitle = ref('');
const form = ref({});
const formRef = ref(null);
// 选中的单位工程
const selectedUnitProject = ref(null);
// 选中的分部工程
const selectedPartProject = ref(null);

// 选中分项工程
const selectedSubProject = ref(null);

// 选中施工工序
const selectedConstruction = ref(null);

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  serialNumber: [
    {
      required: true,
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请输入序号'));
          return;
        }
        // 正则：第一位大写字母，后续可跟数字（但不能以0开头，且数字部分非空时至少1位）
        const reg = /^[A-Z]([1-9]\d*)?$/;
        if (!reg.test(value)) {
          // 细化错误提示，明确不允许字母后直接跟0
          callback(new Error('序号格式错误，第一位需为大写字母，后续若有数字则不能以0开头（例：A、A1、B23，不允许A0、B01）'));
        } else {
          callback();
        }
      },
    },
  ],
};

const selectedUnitId = ref(''); // 单位工程选中ID
const selectedPartId = ref(''); // 分部工程选中ID
const selectedSubId = ref(''); // 分项工程选中ID
const selectedConstructionId = ref(''); // 施工工序选中ID
//单位工程选中
const handleUnitSelect = (unit) => {
  //若当前选中项未更改则无变化
  if (selectedUnitId.value == unit.id) {
    return;
  }
  selectedUnitProject.value = unit;
  selectedUnitId.value = unit.id; // 保存选中ID
  partProjects.value = unit.childrenList || [];
  selectedPartProject.value = null;
  selectedPartId.value = null;
  subProjects.value = [];
  selectedSubProject.value = null;
  constructionProcesses.value = [];
  selectedConstruction.value = null;

  if (partProjects.value.length > 0) {
    handlePartSelect(partProjects.value[0]);
  }
};
//分部选中
const handlePartSelect = (part) => {
  if (selectedPartId.value == part.id) {
    return;
  }
  selectedPartId.value = part.id;
  selectedPartProject.value = part;
  subProjects.value = part.childrenList || [];
  selectedSubProject.value = null;
  constructionProcesses.value = [];
  selectedConstruction.value = null;
  if (subProjects.value.length > 0) {
    handleSubProjects(subProjects.value[0]);
  }
};
//分项选中
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const handleSubProjects = (sub, isManual = false) => {
  selectedSubProject.value = sub;
  constructionProcesses.value = sub.childrenList || [];
  selectedConstruction.value = null;
  selectedSubId.value = sub.id;
  // if (isManual) selectedSubId.value = sub.id;
  // isSubManualSelected.value = isManual;

  if (constructionProcesses.value.length > 0) {
    handleConstruction(constructionProcesses.value[0], false);
  }
};

const handleConstruction = (row, isManual = false) => {
  console.log(isManual);
  selectedConstruction.value = row;
  selectedConstructionId.value = row.id;
  // if (isManual) selectedConstructionId.value = row.id;
  // isConstructionManualSelected.value = isManual;
};

const handleAdd = (type, title, item) => {
  dialogTitle.value = title;
  form.value = { type };
  if (type !== 0) {
    form.value.parentId = item.id;
  }
  console.log(form.value);
  visible.value = true;
};
const handleEdit = (type, item, title) => {
  dialogTitle.value = title;
  form.value = { ...item, type };
  visible.value = true;
};

async function handleDelete(type, item) {
  const hasChildren = checkHasChildren(type, item);
  if (hasChildren) {
    ElMessage.warning('当前项存在子级，不允许删除');
    return;
  }
  ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(async () => {
    await deleteRiskUnit({ id: item.id });
    ElMessage.success('删除成功');
    getList();
  });
}

function checkHasChildren(type, item) {
  switch (type) {
    case 0:
      return item.childrenList && item.childrenList.length > 0;
    case 1:
      return item.childrenList && item.childrenList.length > 0;
    case 2:
      return item.childrenList && item.childrenList.length > 0;
    case 3:
      return false;
    default:
      return false;
  }
}
const closeDialog = () => {
  resetForm();
};
const resetForm = () => {
  visible.value = false;
  form.value = {};
  formRef.value.resetFields();
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    updateLoading(async () => {
      if (valid) {
        try {
          const params = form.value.id ? { ...form.value } : { orgId, projectId, ...form.value };
          const { data } = form.value.id ? await updateRiskUnit(params) : await addRiskUnit(params);
          if (data.code === 200) {
            ElMessage.success(data.msg);
            visible.value = false;
            getList();
            resetForm();
          } else {
            ElMessage.error(data.msg);
          }
        } catch (error) {
          ElMessage.error('操作失败，请重试');
          console.log(error);
        }
      }
    });
  });
};

const inputProps = computed(() => {
  // const isTextarea = form.value.type === 3;
  // const isAddSubItem = isTextarea && dialogTitle.value === '新增分项';
  return {
    type: 'text',
    maxlength: 50,
    // type: isAddSubItem ? 'text' : isTextarea ? 'textarea' : 'text',
    // rows: isAddSubItem ? 2 : isTextarea ? 5 : 2,
    // maxlength: isAddSubItem ? '50' : isTextarea ? '800' : '50',
  };
});

const findTargetItem = (list, targetId, pickFirst = true) => {
  if (!list || list.length === 0) return null;
  if (targetId) {
    const matched = list.find((item) => item.id === targetId);
    if (matched) return matched;
  }
  return pickFirst ? list[0] : null;
};

const getList = () => {
  wrapLoadingTwo(async () => {
    getRiskUnitList({
      projectId: projectId,
      // orgId: orgId,
      orgIds: orgList.value.map((item) => item.id),
    })
      .then(({ data }) => {
        unitProjects.value = data.data || [];
        // 1. 处理单位工程
        const targetUnit = findTargetItem(unitProjects.value, selectedUnitId.value);
        selectedUnitProject.value = targetUnit;

        // 2. 处理分部工程（基于选中的单位工程）
        const parts = selectedUnitProject.value?.childrenList || [];
        partProjects.value = parts;
        const targetPart = findTargetItem(parts, selectedPartId.value);
        selectedPartProject.value = targetPart;

        // 3. 处理分项工程（基于选中的分部工程）
        const subs = selectedPartProject.value?.childrenList || [];
        subProjects.value = subs;
        const targetSub = findTargetItem(subs, selectedSubId.value);
        selectedSubProject.value = targetSub;

        // 4. 处理施工工序（基于选中的分项工程）
        const constructions = selectedSubProject.value?.childrenList || [];
        constructionProcesses.value = constructions;
        const targetConstruction = findTargetItem(constructions, selectedConstructionId.value);
        selectedConstruction.value = targetConstruction;
      })
      .catch(() => {
        partProjects.value = [];
        subProjects.value = [];
        constructionProcesses.value = [];
        selectedUnitProject.value = null;
        selectedPartProject.value = null;
        selectedSubProject.value = null;
        selectedConstruction.value = null;
      });
  });
};
watch(
  () => sectionId.value,
  (val) => {
    if (val) {
      getList();
    } else {
      unitProjects.value = [];
      partProjects.value = [];
      subProjects.value = [];
      constructionProcesses.value = [];
      selectedUnitProject.value = null;
      selectedPartProject.value = null;
      selectedSubProject.value = null;
      selectedConstruction.value = null;
    }
  },
  { deep: true }
);

onMounted(() => {
  if (sectionId.value) {
    getList();
  }
});
</script>
<style scoped>
.engineering-layout {
  background-color: #f5f6fb !important;
}

.top-tabs {
  margin-bottom: 16px;
}

.content-container {
  display: flex;
  gap: 8px;
}

.engineering-card {
  background-color: #ffffff;
  border-radius: 6px;
  padding: 15px 20px;
  border-radius: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
}

.add-btn {
  color: #409eff;
}

.name-truncate {
  flex-grow: 1;
  display: inline-block;
  /* max-width: 100px; */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.active-card {
  background-color: rgba(24, 144, 255, 0.0980392156862745);
}

.engineering-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.engineering-item {
  transition: all 0.2s ease;
  border: 1px solid #eee;
  padding: 10px 10px;
  margin-bottom: 10px;
  border-radius: 8px;
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.action-buttons {
  flex-shrink: 0;
  opacity: 1;
  visibility: visible;
  transition: all 0.2s ease;
}

.edit-btn {
  font-size: 13px;
}

/* 鼠标悬浮时显示按钮容器 */
.engineering-item:hover .action-buttons {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
}

.empty-tip {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
