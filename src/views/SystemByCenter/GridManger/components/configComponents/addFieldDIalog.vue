<template>
  <DefaultDialog
    destroy-on-close
    v-if="filedDialogVisible"
    v-model="filedDialogVisible"
    :title="modeType === 'add' ? '新增' : '编辑'"
    width="600px"
    :before-close="handleClose">
    <el-form ref="formRef" :rules="rules" :model="fieldForm" label-position="top" class="field-form" @keyup.enter="handleSave">
      <el-form-item label="字段名称" required class="field-name-input" prop="name">
        <el-input v-model="fieldForm.name" placeholder="请输入" />
        <!-- 系统字段 Popover -->
        <el-popover ref="systemPopover" trigger="hover" placement="bottom" width="120">
          <div v-for="item in systemFields" :key="item.value" class="popover-item cursor-pointer" @click="pickSystemField(item)">
            {{ item.label }}
          </div>
          <template #reference>
            <div style="color: #409eff; cursor: pointer; margin-left: 8px" class="system-field-selector">系统字段</div>
          </template>
        </el-popover>
      </el-form-item>
      <el-form-item v-if="shouldShowTypeField" label="字段类型" required prop="type">
        <el-select v-model="fieldForm.type" placeholder="请选择字段类型">
          <el-option label="单行文本" value="0" />
          <el-option label="多行文本" value="1" />
          <el-option label="日期" value="2" />
        </el-select>
      </el-form-item>

      <!-- 关联网格责任人 -->
      <el-form-item label="关联网格责任人" prop="chargePersonDisplay">
        <template #label>
          <span>关联网格责任人</span><span class="text-[13px] text-[#c3c3c3] pl-2">仅关联人员可对此项内容进行编辑和维护</span>
        </template>
        <el-input
          v-model="fieldForm.chargePersonDisplay"
          placeholder="可按照部门、岗位、人员选择，建议优先选择部门或岗位"
          readonly
          style="width: 100%"
          @click="addGrid"></el-input>
        <el-icon color="#0F79F0" size="20" class="cursor-pointer iconAdd" @click="addGrid">
          <EpCirclePlusFilled />
        </el-icon>
      </el-form-item>

      <!-- 说明 -->
      <el-form-item label="说明">
        <el-input type="textarea" :rows="3" placeholder="填写字段说明信息内容" v-model="fieldForm.note" />
      </el-form-item>
    </el-form>

    <!-- 底部按钮 -->
    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </DefaultDialog>
  <PersonnelSelection :model="'all'" ref="SelectResponsibleRef" :projectId="props.configListItem.projectId" @confirm="handleResponsibleConfirm" />
  <!-- <SelectResponsible ref="SelectResponsibleRef" :projectId="props.configListItem.projectId" @confirm="handleResponsibleConfirm" /> -->
</template>
<script setup>
import { ref, reactive, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import EpCirclePlusFilled from '~icons/ep/circle-plus-filled';
// import SelectResponsible from './selectResponsible.vue';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
const formRef = ref();
const filedDialogVisible = ref(false);
const SelectResponsibleRef = ref();
const selectedResponsibleData = ref([]); // 存储原始选择数据
const modeType = ref('add');
const props = defineProps({
  configListItem: {
    type: Object,
    default: () => ({}),
  },
});
const emit = defineEmits(['addGrid']);

const fieldForm = reactive({
  name: '',
  isSystemField: false, // 是否为系统字段
  systemFieldType: '', // 系统字段类型
  type: '',
  code: '',
  chargePerson: '{}',
  chargePersonDisplay: '', // 责任人文本显示（界面用）
  note: '',
});

const rules = reactive({
  name: [{ required: true, message: '请输入字段名称', trigger: 'blur' }],
  type: [
    {
      required: true,
      message: '请选择字段类型',
      trigger: 'change',
      validator: (rule, value, callback) => {
        // 如果是系统字段，跳过校验
        if (fieldForm.isSystemField) {
          callback();
        } else {
          // 非系统字段必须选择类型
          if (!value) {
            callback(new Error(rule.message));
          } else {
            callback();
          }
        }
      },
    },
  ],
  chargePersonDisplay: [
    {
      required: true,
      message: '请选择关联网格责任人',
      trigger: 'change',
      validator: (rule, value, callback) => {
        if (value) {
          callback();
        } else {
          if (!value) {
            callback(new Error(rule.message));
          } else {
            callback();
          }
        }
      },
    },
  ],
});
/** 系统字段可选择项 */
const systemFields = [
  { label: '涉及设备', value: 'device', code: 'INVOLVE_DEVICE' }, // 添加code字段
  { label: '涉及施工队伍/班组', value: 'team', code: 'INVOLVE_CONSTRUCTION' },
];

/** 触发 Popover 的 ref，用来手动关闭 */
const systemPopover = ref();

/** 选择系统字段 */
const pickSystemField = (item) => {
  fieldForm.name = item.label;
  fieldForm.isSystemField = true;
  fieldForm.systemFieldType = item.code;
  fieldForm.type = ''; // 清掉之前可能选过的类型
  systemPopover.value?.hide?.(); // 手动关闭 Popover
};

// 取消按钮事件
const handleCancel = () => {
  filedDialogVisible.value = false;
  // 清空
  fieldForm.name = '';
  fieldForm.isSystemField = false;
  fieldForm.type = '';
  fieldForm.code = '';
  fieldForm.systemFieldType = '';
  fieldForm.chargePerson = '{}';
  fieldForm.chargePersonDisplay = '';
  fieldForm.note = '';
  resetForm();
};

const handleClose = (done) => {
  // 清空
  fieldForm.name = '';
  fieldForm.isSystemField = false;
  fieldForm.type = '';
  fieldForm.code = '';
  fieldForm.systemFieldType = '';
  fieldForm.chargePerson = '{}';
  fieldForm.chargePersonDisplay = '';
  fieldForm.note = '';

  resetForm();
  done();
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    const saveData = {
      ...fieldForm,
      ...(fieldForm.isSystemField ? { code: fieldForm.systemFieldType } : {}),
    };

    emit('addGrid', saveData, modeType.value);
    handleCancel();
  } catch (error) {
    console.log('校验失败:', error);
  }
};

const resetForm = () => {
  Object.assign(fieldForm, {
    name: '',
    isSystemField: false,
    systemFieldType: '',
    type: '',
    chargePerson: '{}',
    chargePersonDisplay: '',
    note: '',
    parentId: '',
    id: '',
  });
  selectedResponsibleData.value = [];
  formRef.value?.resetFields();
};
const hiddenTypeCodes = [
  'PROJECT', //是否包含危大工程
  'WORK_PLAN', //施工计划
  'DANGEROUS_OPERATION', //涉及危险作业
  'EDUCATION', //班组教育内容
  'ACCIDENT', //易发生危险事故
  'PRECAUTIONS', //施工安全注意事项
  'INVOLVE_DEVICE', // 涉及设备
  'INVOLVE_CONSTRUCTION', // 涉及施工队伍/班组
];
const shouldShowTypeField = computed(() => {
  // 编辑模式：如果code在hiddenTypeCodes中，不显示
  if (modeType.value === 'edit') {
    return !hiddenTypeCodes.includes(fieldForm.code);
  }
  // 新增模式：如果不是系统字段，就显示
  return !fieldForm.isSystemField;
});
// 打开对话框方法
const open = (level, type) => {
  resetForm();
  modeType.value = type;
  if (type === 'add') {
    resetForm();
    fieldForm.parentId = level.id;
  } else {
    fieldForm.id = level.id;
    fieldForm.name = level.name;
    fieldForm.code = level.code;
    fieldForm.type = level.type;
    fieldForm.note = level.note;
    fieldForm.parentId = level.id;
    if (level.chargePerson) {
      try {
        const parsed = JSON.parse(level.chargePerson);
        fieldForm.chargePerson = level.chargePerson;
        fieldForm.chargePersonDisplay = Object.values(parsed)
          .flat()
          .map((item) => item.displayText)
          .filter(Boolean);
        selectedResponsibleData.value = parsed;
      } catch (e) {
        console.error('解析责任人数据失败:', e);
      }
    }
  }
  filedDialogVisible.value = true;
};

const addGrid = () => {
  SelectResponsibleRef.value.open(selectedResponsibleData.value);
};

// 处理选人组件的确认事件
const handleResponsibleConfirm = (data) => {
  selectedResponsibleData.value = JSON.parse(JSON.stringify(data.rawData));
  // 界面显示用 displayText 拼接字符串
  fieldForm.chargePersonDisplay = Object.values(data.rawData)
    .flat()
    .map((item) => item.displayText)
    .join('、');

  // 提交用 数组字符串
  fieldForm.chargePerson = JSON.stringify(selectedResponsibleData.value);
};

// 暴露方法给父组件
defineExpose({
  open,
});
</script>
<style scoped lang="scss">
.field-name-input {
  flex: 1;
  position: relative;
}

.system-field-selector {
  position: absolute;
  top: -35px;
  right: 0px;

  .trigger-text {
    color: #409eff;
  }
}

.iconAdd {
  position: absolute;
  right: 10px;
}

.system-field-options {
  padding: 8px 0;
}

.system-field-options .option {
  padding: 8px 12px;
  cursor: pointer;
}

.system-field-options .option:hover {
  background-color: var(--el-fill-color-light);
}

.el-form-item {
  margin-bottom: 20px;
}

.el-form-item__tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.popover-item:hover {
  color: #409eff;
  /* Element Plus 的主蓝色 */
}
</style>
