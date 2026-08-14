<script setup>
import { ref, reactive } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
const props = defineProps({
  unitTreeList: {
    type: Array,
    default: () => [],
  },
  configViewData: {
    type: Object,
    default: () => ({}),
  },
  deviceList: {
    type: Array,
    default: () => [],
  },
  projectList: {
    type: Array,
    default: () => [],
  },
  level1Names: {
    type: Array,
    default: () => [],
  },
  level2Names: {
    type: Array,
    default: () => [],
  },
  workIdDic: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['update:visible', 'savePlan']);

const visablePlan = ref(false);
const typeMode = ref('');
const dialogData = ref({});
const currentCode = ref('');
const currentType = ref('');
const formValues = ref({});

const formRef = ref(null); // 表单引用
const formRules = reactive({
  content: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
  includeSpecial: [{ required: true, message: '请选择是否包含危大工程', trigger: 'change' }],
  dangerousOperation: [{ required: true, message: '请选择危险作业类型', trigger: 'change' }],
  involveDevice: [{ required: true, message: '请选择涉及设备', trigger: 'change' }],
  constructionTeam: [{ required: true, message: '请选择施工队伍', trigger: 'change' }],
  constructionGroup: [{ required: true, message: '请选择施工班组', trigger: 'change' }],
  riskUnitIds: [{ required: true, message: '请选择关联单元划分', trigger: 'change' }],
  planTime: [{ required: true, message: '请选择计划日期', trigger: 'change' }],
  specialPlan: [
    {
      required: true,
      validator(_rule, value, cb) {
        if (formValues.value.includeSpecial == 'no') {
          cb();
        } else {
          cb('请选择专项施工方案');
        }
      },
    },
  ],
});

const close = () => {
  emit('update:visible', false);
  visablePlan.value = false;
};

const childClone = ref({});
const configViewDataClone = ref({});
const open = (child, configViewData, type) => {
  childClone.value = JSON.parse(JSON.stringify(child));
  configViewDataClone.value = JSON.parse(JSON.stringify(configViewData));
  currentCode.value = child.code;
  currentType.value = child.type;
  dialogData.value = JSON.parse(JSON.stringify(child));
  typeMode.value = type;
  visablePlan.value = true;
  formRef.value?.resetFields();
  formValues.value = {
    code: child.code,
    content: configViewData.content || '',
    includeSpecial: '',
    specialPlan: '',
    dangerousOperation: '',
    involveDevice: '',
    constructionTeam: '',
    constructionGroup: '',
    riskUnitIds: [],
    planTime: '',
    havePlan: true,
    workContent: '',
  };

  // 如果有associated数据，解析它并设置表单值
  if (configViewData.associated) {
    try {
      const associatedData = JSON.parse(configViewData.associated);
      formValues.value.includeSpecial = associatedData.includeSpecial || '';
      formValues.value.specialPlan = associatedData.specialPlan || '';
      formValues.value.constructionTeam = associatedData.constructionTeam || '';
      formValues.value.constructionGroup = associatedData.constructionGroup || '';
      formValues.value.involveDevice = associatedData.involveDevice || '';
      formValues.value.dangerousOperation = associatedData.dangerousOperation || '';
      selectClassGroup(associatedData.constructionTeam ?? '');
    } catch (e) {
      console.error('解析associated数据失败:', e);
    }
  }
  if (currentCode.value === 'WORK_PLAN' || currentCode.value === '') {
    formValues.value.riskUnitIds = configViewData.riskUnitIds || [];
    formValues.value.planTime = configViewData.planTime || '';
    formValues.value.havePlan = configViewData.havePlan == 'true' ? true : false;
    formValues.value.workContent = configViewData.workContent || '';

    if (props.unitTreeList.length > 0) {
      treeSelect.value = props.unitTreeList;
    } else {
      // 这个是在外层过来的数据
      treeSelect.value = configViewData.gridRiskUnitTree || [];
    }
  }
};
const teamGroups = ref([]);
const selectClassGroup = (val) => {
  const selectedGroup = props.level2Names.filter((item) => item.parentId === val);
  if (Array.isArray(selectedGroup)) {
    teamGroups.value = selectedGroup.map((item) => {
      return {
        label: item.crewName,
        value: item.id,
        ...item,
      };
    });
  }
};

const save = () => {
  formRef.value.validate((valid) => {
    if (!valid) {
      return;
    }
    const data = {
      id: childClone.value.config,
      parentId: childClone.value.parentId,
      gridMgmtId: childClone.value.gridMgmtId,
      content: formValues.value.content,
      orgId: configViewDataClone.value.orgId,
      projectId: configViewDataClone.value.projectId,
      planId: configViewDataClone.value.planId,
      riskUnitIds: formValues.value.riskUnitIds || [],
      // planTime: formValues.value.planTime,
      // havePlan: formValues.value.havePlan,
      // workContent: formValues.value.workContent,
    };

    // 根据code或type处理不同数据
    if (currentCode.value) {
      switch (currentCode.value) {
        case 'PROJECT':
          data.associated = JSON.stringify({
            includeSpecial: formValues.value.includeSpecial,
            specialPlan: formValues.value.specialPlan,
          });
          break;
        case 'DANGEROUS_OPERATION':
          data.associated = JSON.stringify({
            dangerousOperation: formValues.value.dangerousOperation,
          });
          break;
        case 'INVOLVE_DEVICE':
          data.associated = JSON.stringify({
            involveDevice: formValues.value.involveDevice,
          });
          data.code = 'INVOLVE_DEVICE';
          break;
        case 'INVOLVE_CONSTRUCTION':
          data.associated = JSON.stringify({
            constructionTeam: formValues.value.constructionTeam,
            constructionGroup: formValues.value.constructionGroup,
          });
          // data.code = 'INVOLVE_CONSTRUCTION';
          break;
        case 'WORK_PLAN':
          data.riskUnitIds = formValues.value.riskUnitIds;
          data.planTime = formValues.value.planTime;
          data.havePlan = formValues.value.havePlan === true ? 'true' : 'false';
          data.workContent = formValues.value.workContent;
          data.code = 'INVOLVE_CONSTRUCTION'; //后端要的
          break;
      }
    } else {
      // 没有code时根据type处理
      switch (currentType.value) {
        case '0': // 输入框
          data.content = formValues.value.content;
          data.riskUnitIds = formValues.value.riskUnitIds;
          data.planTime = formValues.value.planTime;
          data.havePlan = formValues.value.havePlan === true ? 'true' : 'false';
          data.workContent = formValues.value.workContent;
          break;
        case '1': // 文本域
          data.content = formValues.value.content;
          data.riskUnitIds = formValues.value.riskUnitIds;
          data.planTime = formValues.value.planTime;
          data.havePlan = formValues.value.havePlan === true ? 'true' : 'false';
          data.workContent = formValues.value.workContent;
          break;
        case '2': // 日期选择
          data.content = formValues.value.content;
          data.riskUnitIds = formValues.value.riskUnitIds;
          data.planTime = formValues.value.planTime;
          data.havePlan = formValues.value.havePlan === true ? 'true' : 'false';
          data.workContent = formValues.value.workContent;
          break;
      }
    }

    ElMessage.success('保存成功');
    emit('savePlan', data, childClone.value, configViewDataClone.value);
    close();
  });
};
const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7; // 86400000毫秒=1天
};
const treeSelect = ref([]);
const treeProps = {
  label: 'name',
  value: 'id',
  children: 'childrenList',
};
defineExpose({ open, close });
</script>

<template>
  <DefaultDialog destroy-on-close v-model="visablePlan" :title="dialogData.name" width="600px">
    <!-- WORK_PLAN -->
    <template v-if="currentCode">
      <!-- 原有code判断的逻辑保持不变 -->
      <template v-if="['WORK_PLAN', 'ACCIDENT', 'PRECAUTIONS', 'EDUCATION'].includes(currentCode)">
        <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="140px" label-position="top">
          <el-form-item v-if="currentCode !== 'WORK_PLAN'" label="内容" prop="content">
            <el-input
              type="textarea"
              :disabled="typeMode === 'view'"
              v-model="formValues.content"
              maxlength="800"
              show-word-limit
              :rows="6"
              placeholder="" />
          </el-form-item>
          <div v-if="currentCode === 'WORK_PLAN'">
            <el-radio-group v-model="formValues.havePlan" :disabled="typeMode === 'view'">
              <el-radio :value="true">有施工计划</el-radio>
              <el-radio :value="false">无施工计划</el-radio>
            </el-radio-group>
            <div class="auto-content">{{ formValues.workContent }}</div>
            <div v-if="formValues.havePlan">
              <el-form-item prop="planTime" required label="计划日期">
                <el-date-picker
                  :disabled="typeMode === 'view'"
                  v-model="formValues.planTime"
                  type="date"
                  placeholder="选择日期"
                  format="YYYY-MM-DD"
                  value-format="YYYY-MM-DD"
                  :disabled-date="disabledDate"
                  style="width: 100%" />
              </el-form-item>
              <el-form-item label="关联单元划分" prop="riskUnitIds">
                <el-tree-select
                  :disabled="typeMode === 'view'"
                  show-checkbox
                  multiple
                  filterable
                  clearable
                  ref="treeRef"
                  :data="treeSelect"
                  v-model="formValues.riskUnitIds"
                  node-key="id"
                  :props="treeProps"
                  :default-expanded-keys="formValues.riskUnitIds"
                  :default-checked-keys="formValues.riskUnitIds"
                  style="width: 100%" />
              </el-form-item>
              <el-form-item label="备注">
                <el-input
                  type="textarea"
                  :disabled="typeMode === 'view'"
                  v-model="formValues.content"
                  maxlength="800"
                  show-word-limit
                  :rows="6"
                  placeholder="" />
              </el-form-item>
            </div>
          </div>
        </el-form>
      </template>
      <!-- PROJECT -->
      <template v-else-if="currentCode === 'PROJECT'">
        <el-form label-width="140px" label-position="top" ref="formRef" :model="formValues" :rules="formRules">
          <el-form-item label="是否包含危大工程" required prop="includeSpecial">
            <el-select :disabled="typeMode === 'view'" v-model="formValues.includeSpecial" placeholder="请选择" style="width: 100%">
              <el-option label="是" value="yes" />
              <el-option label="否" value="no" />
            </el-select>
          </el-form-item>
          <el-form-item label="专项施工方案" required prop="specialPlan">
            <el-select
              :disabled="typeMode === 'view' || formValues.includeSpecial == 'no'"
              multiple
              v-model="formValues.specialPlan"
              placeholder="请选择专项方案"
              style="width: 100%">
              <el-option v-for="item in props.projectList" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </template>
      <!-- DANGEROUS_OPERATION -->
      <template v-else-if="currentCode === 'DANGEROUS_OPERATION'">
        <el-form label-width="140px" label-position="top" ref="formRef" :model="formValues" :rules="formRules">
          <el-form-item label="危险作业类型" required prop="dangerousOperation">
            <el-select :disabled="typeMode === 'view'" v-model="formValues.dangerousOperation" placeholder="请选择危险作业类型" style="width: 100%">
              <el-option v-for="item in props.workIdDic" :key="item.id" :label="item.name" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </template>
      <!-- INVOLVE_DEVICE -->
      <template v-else-if="currentCode === 'INVOLVE_DEVICE'">
        <el-form label-width="140px" label-position="top" ref="formRef" :model="formValues" :rules="formRules">
          <el-form-item label="涉及设备" required prop="involveDevice">
            <el-select :disabled="typeMode === 'view'" v-model="formValues.involveDevice" placeholder="请选择涉及设备" style="width: 100%">
              <el-option v-for="item in props.deviceList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-form>
      </template>
      <!-- INVOLVE_CONSTRUCTION -->
      <template v-else-if="currentCode === 'INVOLVE_CONSTRUCTION'">
        <el-form label-width="140px" label-position="top" ref="formRef" :model="formValues" :rules="formRules">
          <el-form-item label="施工队伍" required prop="constructionTeam">
            <el-select
              :disabled="typeMode === 'view'"
              v-model="formValues.constructionTeam"
              placeholder="请选择施工队伍"
              style="width: 100%"
              @change="selectClassGroup">
              <el-option v-for="item in props.level1Names" :key="item.id" :label="item.crewName" :value="item.id"> </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="施工班组" required prop="constructionGroup">
            <el-select :disabled="typeMode === 'view'" v-model="formValues.constructionGroup" placeholder="请选择施工班组" style="width: 100%">
              <el-option v-for="item in teamGroups" :key="item.id" :label="item.crewName" :value="item.id"></el-option>
            </el-select>
          </el-form-item>
        </el-form>
      </template>
    </template>
    <!-- 没有code但有type的情况 -->
    <template v-else-if="currentType">
      <!-- 单行输入框 -->
      <template v-if="currentType === '0'">
        <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="140px" label-position="top">
          <el-form-item label="内容" prop="content">
            <el-input :disabled="typeMode === 'view'" v-model="formValues.content" placeholder="请输入内容" clearable style="width: 100%" />
          </el-form-item>
        </el-form>
      </template>
      <!-- 多行文本输入 -->
      <template v-else-if="currentType === '1'">
        <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="140px" label-position="top">
          <el-form-item label="内容" prop="content">
            <el-input
              maxlength="10000"
              show-word-limit
              type="textarea"
              :disabled="typeMode === 'view'"
              v-model="formValues.content"
              placeholder="请输入内容"
              clearable
              style="width: 100%" />
          </el-form-item>
        </el-form>
      </template>
      <!-- 日期选择器 -->
      <template v-else-if="currentType === '2'">
        <el-form ref="formRef" :model="formValues" :rules="formRules" label-width="140px" label-position="top">
          <el-form-item label="日期" prop="content">
            <el-date-picker
              :disabled="typeMode === 'view'"
              v-model="formValues.content"
              type="date"
              placeholder="选择日期"
              style="width: 100%"
              value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-form>
      </template>
    </template>
    <!-- 操作按钮 -->
    <template #footer>
      <el-button @click="close" v-if="typeMode !== 'view'">取消</el-button>
      <el-button type="primary" @click="save" v-if="typeMode !== 'view'">保存</el-button>
    </template>
  </DefaultDialog>
</template>

<style scoped>
.el-form-item {
  margin-bottom: 18px;
}
.auto-content {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
  min-height: 140px;
}
</style>
