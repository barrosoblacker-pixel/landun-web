<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="600px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-form
        label-position="top"
        v-if="dialogType !== 'detail'"
        ref="fieldFormRef"
        :model="formInfo"
        :rules="rules"
        class="w-full overflow-x-hidden overflow-y-auto">
        <el-form-item label="字段名称" prop="name">
          <el-input v-model="formInfo.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="字段类型" prop="fieldType">
          <el-select v-model="formInfo.fieldType" placeholder="请选择" @change="handleFieldTypeChange">
            <el-option v-for="item in fieldTypeList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="提示文字">
          <template #label>
            <span>提示文字</span>
            <span class="text-[11px] ml-2 text-[#8F8F8F]">请输入具体内容提示 </span>
          </template>
          <el-input v-model="formInfo.hint" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="selectFieldTypeArr.includes(formInfo.fieldType)" label="配置字段" prop="selectsConfig">
          <div class="mb-2">
            <el-button type="primary" plain @click="addSelectsConfig">新增</el-button>
            <el-button type="danger" plain @click="deleteSelectsConfig">删除</el-button>
          </div>
          <el-table @selection-change="handleSelectionChange" :data="formInfo.selectsConfig" class="w-full !h-[200px] overflow-auto">
            <el-table-column type="selection" width="55" />
            <el-table-column label="名称" prop="name" align="center">
              <template #default="scope">
                <el-input v-model="scope.row.name" placeholder="请输入" maxlength="50" />
              </template>
            </el-table-column>
            <el-table-column label="排序" prop="sort" align="center">
              <template #default="scope">
                <el-input v-model="scope.row.sort" placeholder="请输入" maxlength="50" />
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
      </el-form>
      <!-- 详情 -->
      <div v-if="dialogType === 'detail'">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4">
            <span>字段名称：</span>
            <span>{{ fixedFieldMap[formInfo.name] || formInfo.name }}</span>
          </el-col>
          <el-col :span="12">
            <span>字段类型：</span>
            <span>{{ fieldTypeListDisplay[formInfo.fieldType] }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>提示文字：</span>
            <span>{{ formInfo.hint || '-' }}</span>
          </el-col>
          <el-col :span="12">
            <span>创建人：</span>
            <span>{{ formInfo.createBy?.name }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>创建时间：</span>
            <span>{{ formInfo.createTime }}</span>
          </el-col>
          <!-- 详情中 下拉选择 内置字段不显示 -->
          <el-col :span="24" v-if="selectFieldTypeArr.includes(formInfo.fieldType) && !fixedFieldMap[formInfo.name]">
            <div class="mb-2">字段配置</div>
            <el-table :data="formInfo.selectsConfig" class="w-full !h-[200px] overflow-auto">
              <el-table-column label="类型名称" prop="name" align="center"> </el-table-column>
              <el-table-column label="排序" prop="sort" align="center"> </el-table-column>
            </el-table>
          </el-col>
        </el-row>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="dialogType !== 'detail'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref } from 'vue';
import { srFieldLibraryAdd, srFieldLibraryUpdate, srFieldLibraryDetail } from '@/data/statisticalReport/fieldLibrary';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { fieldTypeListDisplay, fieldTypeList, fixedFieldMap } from '../../components/constants';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
const emits = defineEmits(['saveSuccess']);
const dialogClosed = () => {
  // 弹窗关闭时，重置表单数据
  formInfo.value = {
    orgId: userIdentity.value?.orgId,
    projectId: userIdentity.value?.projectId,
    name: '',
    selectsConfig: [],
  };
};
const formInfo = ref({
  orgId: userIdentity.value?.orgId,
  projectId: userIdentity.value?.projectId,
  name: '',
  selectsConfig: [],
});
// SELECT 类型数组
const selectFieldTypeArr = ['SELECT', 'SELECT_CHOICE'];
const fieldFormRef = ref(null);
const rules = ref({
  name: [{ required: true, message: '请输入字段名称', trigger: 'blur' }],
  fieldType: [{ required: true, message: '请选择字段类型', trigger: 'change' }],
  hint: [{ required: true, message: '请输入提示文字', trigger: 'blur' }],
  selectsConfig: [
    {
      validator: (rule, value, callback) => {
        // 如果是字段名称没有选择就提示
        if (formInfo.value.selectsConfig.length === 0 || formInfo.value.selectsConfig.every((item) => item.name === '')) {
          callback(new Error(rule.message));
        } else if (
          (formInfo.value.selectsConfig.length > 0 && formInfo.value.selectsConfig.some((item) => item.name === '')) ||
          (formInfo.value.selectsConfig.length > 0 && formInfo.value.selectsConfig.some((item) => item.sort === ''))
        ) {
          callback(new Error(rule.message));
        } else {
          callback();
        }
      },
      required: true,
      message: '请配置下拉选择字段',
      trigger: 'blur',
    },
  ],
});
const submitLoading = ref(false);
const dialogVisible = ref(false);
const dialogType = ref('');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const handleFieldTypeChange = (val) => {
  if (val !== 'SELECT') {
    formInfo.value.selectsConfig = [];
    formInfo.value.hint = '';
  }
  if (selectFieldTypeArr.includes(val)) {
    formInfo.value.hint = '请选择';
  }
};
// 新增下拉选择字段
const addSelectsConfig = () => {
  formInfo.value.selectsConfig.push({
    name: '',
    // sort: formInfo.value.selectsConfig.length == 0 ? 0 : formInfo.value.selectsConfig[formInfo.value.selectsConfig.length - 1].sort + 1,
    sort: 0,
  });
};
// 删除选中的下拉选择字段 根据下标删除
const deleteSelectsConfig = () => {
  formInfo.value.selectsConfig = formInfo.value.selectsConfig.filter((item) => !multipleSelection.value.includes(item));
};

// 选中表格行
const multipleSelection = ref([]);
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
const submitForm = () => {
  //提交
  fieldFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      // 过滤出selectsConfig 里面的name不为空的
      formInfo.value.selectsConfig = formInfo.value.selectsConfig.filter((item) => item.name);
      if (formInfo.value.id) {
        srFieldLibraryUpdate(formInfo.value).then((res) => {
          if (res.code == 200) {
            emits('saveSuccess');
            ElMessage.success(res.msg);
            submitLoading.value = false;
            dialogVisible.value = false;
          } else {
            ElMessage.error(res.msg || '更新失败');
          }
        });
      } else {
        srFieldLibraryAdd(formInfo.value).then((res) => {
          submitLoading.value = false;
          if (res.code == 200) {
            emits('saveSuccess');
            submitLoading.value = false;
            dialogVisible.value = false;
            ElMessage.success(res.msg);
          } else {
            ElMessage.error(res.msg || '新增失败');
          }
        });
      }
    }
  });
};
//详情接口
const getDataDetail = (id) => {
  srFieldLibraryDetail({ id }).then((res) => {
    formInfo.value = res.data;
  });
};

function showDialog(type, row) {
  dialogType.value = type; //新增还是编辑
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped></style>
