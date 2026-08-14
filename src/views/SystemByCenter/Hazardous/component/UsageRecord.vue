<template>
  <div class="p-2 drawerDialog">
    <DrawerDialog v-model="drawerVisible" :with-header="false">
      <div class="pb-3 flex justify-between">
        <div>
          <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack">返回</el-button>
          <span class="text-base font-normal ml-3">验收记录</span>
        </div>
        <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
      </div>
      <div class="flex">
        <el-aside width="200px" style="background-color: rgba(247, 247, 247, 1)" class="rounded-md flex justify-center">
          <el-button class="mt-4" type="primary" @click="visible = true">新增验收记录</el-button>
          <!-- <el-scrollbar>
            <BlockItemGroup
              class="w-full"
              item-class="w-60"
              :data="[{ label: '', value: getProjectListResult?.data || [] }]"
              content-key="name"
              value-key="id"
              v-model:active-index="activeIndex"
              @double-click="handleDoubleClick"
              @change="handleSupervisionChange">
              <template #menu="{ row }">
                <div class="flex flex-col items-start gap-1">
                  <div>
                    <el-button type="primary" link @click="visible = true">重命名</el-button>
                  </div>
                  <div>
                    <el-button type="primary" link @click="openDetail(row?.id)">导出</el-button>
                  </div>
                  <div>
                    <el-button type="danger" link @click="handleDelete(row?.id)">删除</el-button>
                  </div>
                </div>
              </template>
            </BlockItemGroup>
          </el-scrollbar> -->
        </el-aside>

        <el-container>
          <el-main>
            <el-form :model="drawerForm" label-position="top" :rules="rules">
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="危化品名称" prop="ppeName">
                    <el-input v-model="drawerForm.ppeName" @input="limitInputLength('normalInput', 50)" placeholder="请输入" size="large"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="剩余数量" prop="ppeTotalNumber">
                    <el-input size="large" v-model="drawerForm.ppeTotalNumber" placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="网格区域">
                    <el-input size="large" placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="施工队伍">
                    <el-date-picker style="width: 100%" size="large" type="date" placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="施工班组">
                    <el-date-picker style="width: 100%" size="large" type="date" placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="使用数量">
                    <el-input size="large" placeholder="自动获取"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="40">
                <el-col :span="12">
                  <el-form-item label="使用日期">
                    <el-date-picker size="large" style="width: 100%" type="date" placeholder="年/月/日"></el-date-picker>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="使用人">
                    <el-input size="large" placeholder="请输入"></el-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="具体用途">
                <el-input size="large" type="textarea"></el-input>
              </el-form-item>
              <el-form-item label="不合格处理意见">
                <el-input size="large" type="textarea"></el-input>
              </el-form-item>
            </el-form>
          </el-main>
        </el-container>
      </div>
    </DrawerDialog>

    <DefaultDialog destroy-on-close :show-close="true" title="重命名" v-model="visible" @close="closeDialog" width="26%">
      <el-form ref="formRef" :model="drawerForm" label-position="top" class="font-norma">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="ppeName">
              <el-input size="large" clearable v-model="drawerForm.ppeName" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm" class="mr-10 w-20 h-10">取 消</el-button>
          <el-button class="w-20 h-10" type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, reactive, watch } from 'vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import Fa6SolidReply from '~icons/fa6-solid/reply';
// const activeIndex = ref(0);
const drawerVisible = ref(false);
const visible = ref(false);
const formRef = ref();
const props = defineProps({
  record: {
    type: Object,
    default: () => null,
  },
});

const isEditing = ref(false);

function toggleEditMode() {
  if (isEditing.value) {
    saveForm();
  } else {
    isEditing.value = true;
  }
}

const initState = {
  ppeName: '',
  ppeTotalNumber: 0,
  ppeResidualNumber: 0,
  unit: '',
  orgName: '',
  checkNumber: 0,
};

const drawerForm = ref({ ...initState });

const rules = reactive({
  ppeName: [{ required: true, message: '请输入劳保用品名称', trigger: 'blur' }],
  ppeTotalNumber: [{ required: true, message: '请输入进场数量', trigger: 'blur' }],
  normalInput: [
    { required: true, message: '请输入劳保用品名称', trigger: 'blur' },
    { max: 50, message: '最多只能输入50个字符', trigger: 'blur' },
  ],
  textArea: [
    { required: true, message: '请输入内容', trigger: 'blur' },
    { max: 800, message: '最多只能输入800个字符', trigger: 'blur' },
  ],
});

function limitInputLength(formRef, field, maxLength) {
  const value = formRef.value[field];
  if (value && value.length > maxLength) {
    formRef.value[field] = value.slice(0, maxLength);
  }
}

const closeDialog = () => {
  resetForm();
};

const resetForm = () => {
  visible.value = false;
  isEditing.value = false;
  drawerForm.value = { ...initState };
  if (!formRef.value) return;
  formRef.value.resetFields();
};

function openDrawer() {
  drawerVisible.value = true;
}

const goBack = () => {
  drawerVisible.value = false;
  resetForm();
};

watch(
  () => props.record,
  (newVal) => {
    console.log('newVal', newVal);
    if (newVal) {
      drawerForm.value = { ...newVal }; // 拷贝数据到表单
    }
  },
  { deep: true, immediate: true }
);
defineExpose({
  openDrawer,
});

// const submitForm = () => {
//   formRef.value?.validate((valid) => {
//     if (valid) {
//       updateTrrLoading(async () => {
//         if (form.value.id) {
//           await editLabourProtectionAppliance({ ...form.value, ...paginationParams.value }).finally(() => ElMessage.success('编辑成功'));
//         } else {
//           await addLabourProtectionAppliance({ ...form.value, ...paginationParams.value }).finally(() => ElMessage.success('新增成功'));
//         }
//         dialogClose();
//         getList();
//       });
//     }
//   });
// };
</script>
<style scoped>
/* .drawerDialog {
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
} */
.container {
  display: flex;
}
:deep(.el-dialog) {
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
}
/* .el-aside {
  padding: 20px;
}
.el-header {
  line-height: 60px;
} */
</style>
