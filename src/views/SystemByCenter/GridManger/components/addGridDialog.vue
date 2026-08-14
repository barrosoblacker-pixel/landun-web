<!-- 卡片 新增/编辑 -->
<script setup>
import { ref } from 'vue';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading } = useLoading();
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getRiskUnitList } from '@/data/riskSource/module/unitDivision';
import { addGridCardlist, editGridCardlist } from '@/data/gridManger/gridManger.js'; // 引入新增接口
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
const loading = ref(false);
const formRef = ref();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const dialogVisible = ref(false);
const mode = ref('add'); // 内部状态管理模式
const emit = defineEmits(['success']); // 新增成功事件
const props = defineProps({
  detailData: {
    type: Object,
    default: () => ({}),
  },
});
const treeProps = {
  label: 'name',
  value: 'id',
  children: 'childrenList',
};
// 初始表单数据
const initialForm = {
  gridName: '',
  workContent: '',
  riskUnitIds: [],
};
const treeSelect = ref([]);
const form = ref({ ...initialForm });
const idParams = ref({
  orgId: '',
  projectId: '',
});
const rules = {
  gridName: [{ required: true, message: '请输入网格区域名称', trigger: 'blur' }],
  workContent: [{ required: true, message: '请输入作业内容', trigger: 'blur' }],
  riskUnitIds: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (form.value.riskUnitIds?.length <= 0) {
          callback(new Error('请选择关联单元划分'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
};

function filterOutType(data, childrenField = 'childrenList') {
  if (!Array.isArray(data)) return [];
  return data
    .filter((item) => item.type !== 3) // 过滤施工工序
    .map((item) => ({
      ...item,
      [childrenField]: filterOutType(item[childrenField], childrenField),
    }));
}

const queryListTree = () => {
  wrapLoading(async () => {
    const { data } = await getRiskUnitList({
      projectId,
      orgId,
      orgIds: orgList.value.map((item) => item.id),
    });

    const tree = data?.data || [];
    const filteredTree = filterOutType(tree, 'childrenList');
    treeSelect.value = filteredTree;
  });
};

const handleClose = (done) => {
  done();
};

const handleCancel = () => {
  dialogVisible.value = false;
};

const handleSubmit = () => {
  wrapLoading(async () => {
    try {
      loading.value = true;
      const isAddMode = mode.value === 'add';
      const actionName = isAddMode ? '新增' : '编辑';
      await formRef.value.validate();
      const baseParams = {
        ...form.value,
        ...(isAddMode ? { orgId, projectId } : { ...idParams.value, id: props.detailData.id }),
      };
      const apiCall = isAddMode ? addGridCardlist : editGridCardlist;
      const { code, msg, data } = await apiCall(baseParams);
      if (code !== 200) {
        throw new Error(msg || `${actionName}失败`);
      }
      ElMessage.success(`${actionName}成功`);
      dialogVisible.value = false;
      emit('success', data);
    } catch (error) {
      console.error(error);
    } finally {
      loading.value = false;
    }
  });
};

// 暴露方法
defineExpose({
  open: (type = 'add', data = {}) => {
    mode.value = type;
    idParams.value.orgId = data.orgId;
    idParams.value.projectId = data.projectId;

    if (type === 'edit') {
      form.value = {
        riskUnitIds: data.riskUnitIds,
        gridName: data.gridName,
        workContent: data.workContent,
      };
    } else {
      form.value = { ...initialForm };
    }
    queryListTree();
    dialogVisible.value = true;
    loading.value = false;
  },
});
</script>
<template>
  <DefaultDialog
    v-if="dialogVisible"
    :title="mode === 'add' ? '新增网格区域' : '编辑网格区域'"
    v-model="dialogVisible"
    width="800px"
    destroy-on-close
    :before-close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" label-position="top" @keyup.enter="handleSubmit" v-loading="addLoading">
      <el-form-item label="网格区域" prop="gridName">
        <el-input :maxlength="50" v-model="form.gridName" placeholder="例如：办公区-东侧A区，生活区-员工宿舍A区，钢筋加工场-作业区" />
      </el-form-item>
      <el-form-item label="关联单元划分" prop="riskUnitIds">
        <el-tree-select
          show-checkbox
          multiple
          filterable
          clearable
          ref="treeRef"
          :data="treeSelect"
          v-model="form.riskUnitIds"
          node-key="id"
          :props="treeProps"
          :default-expanded-keys="form.riskUnitIds"
          :default-checked-keys="form.riskUnitIds"
          style="width: 100%" />
      </el-form-item>

      <el-form-item label="作业内容" prop="workContent">
        <el-input v-model="form.workContent" type="textarea" :rows="3" :maxlength="800" show-word-limit placeholder="请输入作业内容" />
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="loading">保存</el-button>
      </span>
    </template>
  </DefaultDialog>
</template>
<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-form-item__label) {
  /* font-weight: 600; */
  padding-bottom: 0;
  margin-bottom: 4px;
}
</style>
