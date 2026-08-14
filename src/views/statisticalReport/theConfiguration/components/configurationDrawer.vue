<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="titleMap[dialogType]"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="700px"
    @close="dialogClosed">
    <div v-loading="submitLoading">
      <el-form
        :rules="rules"
        label-position="top"
        v-if="dialogType !== 'detail'"
        ref="configurationFormRef"
        :model="formConfigurationInfo"
        class="w-full">
        <el-row :gutter="60">
          <el-col :span="12">
            <el-form-item label="统计报表名称" prop="name">
              <el-input v-model="formConfigurationInfo.name" placeholder="请输入配置名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- 参见三方禁用下拉选择 -->
            <el-form-item label="选择项目" prop="projects">
              <template #label>
                <span>选择项目</span>
                <span class="text-[11px] ml-2 text-[#8F8F8F]">当前项目下所有施工标段均可参与填报 </span>
              </template>
              <el-select multiple v-model="formConfigurationInfo.projects" placeholder="请选择" :disabled="disabledProject">
                <el-option v-for="item in projectDataList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="截止填报日期" prop="deadline">
              <el-date-picker
                :disabled-date="disabledDate"
                class="!w-full"
                v-model="formConfigurationInfo.deadline"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="报表字段配置" prop="fields">
              <div class="mb-2">
                <el-button type="primary" plain @click="addSelectsConfig">新增</el-button>
                <el-button type="danger" plain @click="deleteSelectsConfig">删除</el-button>
              </div>
              <el-table @selection-change="handleSelectionChange" :data="formConfigurationInfo.fields" class="w-full !h-[200px] overflow-auto">
                <el-table-column type="selection" width="55" />
                <el-table-column label="字段名称" prop="name" align="center">
                  <template #default="scope">
                    <el-select v-model="scope.row.fieldId" @change="fieldIdChange" placeholder="请选择">
                      <el-option v-for="item in fieldList" :key="item.id" :label="item.name" :value="item.id" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="是否为必填" prop="required" align="center">
                  <template #default="scope">
                    <el-select v-model="scope.row.required" placeholder="请选择">
                      <el-option
                        v-for="item in [
                          { value: '0', label: '否' },
                          { value: '1', label: '是' },
                        ]"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value" />
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="排序" prop="sort" align="center">
                  <template #default="scope">
                    <el-input v-model="scope.row.sort" placeholder="请输入" maxlength="50" />
                  </template>
                </el-table-column>
                <el-table-column label="列表是否显示" prop="listShow" align="center">
                  <template #default="scope">
                    <el-select v-model="scope.row.listShow" placeholder="请选择">
                      <el-option
                        v-for="item in [
                          { value: '0', label: '否' },
                          { value: '1', label: '是' },
                        ]"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value" />
                    </el-select>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!-- 详情 -->
      <div v-if="dialogType === 'detail'">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4">
            <span>统计报表名称：</span>
            <span>{{ formConfigurationInfo.name }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>选择项目：</span>
            <span>{{ projectName }}</span>
          </el-col>
          <el-col :span="12" class="mb-4">
            <span>截止填报日期：</span>
            <span>{{ formConfigurationInfo.deadline }}</span>
          </el-col>
          <el-col :span="24" class="mb-4">
            <div>报表字段配置</div>
            <el-table :data="formConfigurationInfo.fields" class="w-full !h-[200px] overflow-auto">
              <el-table-column type="selection" width="55" />
              <el-table-column label="字段名称" prop="name" align="center">
                <template #default="scope">
                  <el-select v-model="scope.row.fieldId" placeholder="请选择" disabled>
                    <el-option v-for="item in formConfigurationInfo.fields" :key="item.id" :label="item.fieldName" :value="item.fieldId" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="是否为必填" prop="required" align="center">
                <template #default="scope">
                  <el-select v-model="scope.row.required" placeholder="请选择" disabled>
                    <el-option
                      v-for="item in [
                        { value: '0', label: '否' },
                        { value: '1', label: '是' },
                      ]"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="排序" prop="sort" align="center">
                <template #default="scope">
                  <el-input v-model="scope.row.sort" placeholder="请输入" maxlength="50" disabled />
                </template>
              </el-table-column>
              <el-table-column label="列表是否显示" prop="listShow" align="center">
                <template #default="scope">
                  <el-select v-model="scope.row.listShow" placeholder="请选择" disabled>
                    <el-option
                      v-for="item in [
                        { value: '0', label: '否' },
                        { value: '1', label: '是' },
                      ]"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value" />
                  </el-select>
                </template>
              </el-table-column>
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
import { srFieldLibraryQueryAll } from '@/data/statisticalReport/fieldLibrary';
import { ref, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { srFieldLibraryAdd, srReportConfigUpdate, srReportConfigDetail } from '@/data/statisticalReport/theConfiguration';
import { newProjectQuery, queryProjectRelates, queryEnterpriseProjectRelates } from '@/data/userManage/BackendUserManagementPage';
import { fixedFieldMap, transformFieldName } from '../../components/constants';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);

// 项目下拉数据
const projectDataList = ref([]);
const projectList = () => {
  // 行业
  if (userIdentity.value.type == 'INDUSTRY_SUPERVISION') {
    newProjectQuery({ supervisionId: userIdentity.value.supervisionId }).then((res) => {
      // projectDetailsList.value = res.data;
      projectDataList.value = res.data;
    });
  }
  // 项目
  if (userIdentity.value.type == 'PROJECT_SUPERVISION') {
    queryProjectRelates({ supervisionId: userIdentity.value.supervisionId }).then((res) => {
      // projectDetailsList.value = res.data;
      projectDataList.value = res.data;
    });
  }
  // 企业
  if (userIdentity.value.type == 'ENTERPRISE_SUPERVISION') {
    queryEnterpriseProjectRelates({ supervisionId: userIdentity.value.supervisionId }).then((res) => {
      projectDataList.value = res.data;
    });
  }
  if (
    userIdentity.value?.type === 'CONSTRUCTION' ||
    userIdentity.value?.type === 'SUPERVISOR_UNIT' ||
    userIdentity.value?.type === 'CONSTRUCTION_COMPANY'
  ) {
    projectDataList.value = [
      {
        id: userIdentity.value.projectId,
        name: userIdentity.value.projectName,
      },
    ];
    formConfigurationInfo.value.projects = [{ choseId: userIdentity.value.projectId, projectName: userIdentity.value.projectName }];
  }
};
// 参见三方禁用选择框
const disabledProject = computed(() => {
  return (
    userIdentity.value?.type === 'CONSTRUCTION' ||
    userIdentity.value?.type === 'SUPERVISOR_UNIT' ||
    userIdentity.value?.type === 'CONSTRUCTION_COMPANY'
  );
});
// 报表字段配置 字段名称 改变
const fieldIdChange = () => {
  // 固定字段不能重复添加
  const fixedFieldIds = ['1', '2', '3', '4', '5']; // 固定字段目前id为此5个数字
  const selectedFieldIds = [];
  formConfigurationInfo.value.fields.map((item) => {
    if (fixedFieldIds.includes(item.fieldId)) {
      selectedFieldIds.push(item.fieldId);
    }
  });
  const filterSet = new Set(selectedFieldIds);
  // 过滤已选择的 固定字段
  fieldList.value = originFieldList.value.filter((item) => !filterSet.has(item.id));
};
// 查询所有字段
const originFieldList = ref([]);
const fieldList = ref([]);
const fieldListQuery = () => {
  srFieldLibraryQueryAll({ projectId: userIdentity.value?.projectId, orgIds: [userIdentity.value?.orgId] }).then((res) => {
    fieldList.value = (res.data || []).map((item) => ({
      ...item,
      name: item.type === 0 ? fixedFieldMap[item.name] : item.name || '-',
    }));
    originFieldList.value = [...fieldList.value];
  });
};
const emits = defineEmits(['saveSuccess']);
const submitLoading = ref(false);
const dialogVisible = ref(false);
const dialogType = ref('');
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
const configurationFormRef = ref(null);
const rules = {
  name: [{ required: true, message: '请输入统计报表名称', trigger: 'blur' }],
  fields: [
    {
      validator: (rule, value, callback) => {
        // 如果是字段名称没有选择就提示
        if (formConfigurationInfo.value.fields.length === 0) {
          callback(new Error(rule.message));
        } else if (formConfigurationInfo.value.fields.length > 0 && formConfigurationInfo.value.fields.some((item) => item.fieldId === '')) {
          callback(new Error(rule.message));
        } else {
          callback();
        }
      },
      required: true,
      message: '请配置报表字段',
      trigger: 'blur',
    },
  ],
  deadline: [{ required: true, message: '请选择截止填报日期', trigger: 'blur' }],
  projects: [{ required: true, message: '请选择项目', trigger: 'blur' }],
};
// 平铺项目名称
const projectName = computed(() => {
  return formConfigurationInfo.value.projects?.map((item) => item.projectName).join(',');
});
// 表单数据
const formConfigurationInfo = ref({
  orgId: userIdentity.value?.orgId,
  projectId: userIdentity.value?.projectId,
  projects: [], // 选择的项目ids
  deadline: '', // 截止填报日期
  name: '', // 统计报表名称
  fields: [
    // {
    //   fieldId: '', //报表配置id
    //   required: '1', // 是否必填 0否1是
    //   sort: 1, // 排序
    //   listShow: '1', // 是否在列表中显示 0否1是
    // },
  ], // 报表字段配置
});
// 禁用日期：只能选择今天以后
const disabledDate = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() < today.getTime();
};
const dialogClosed = () => {
  // 弹窗关闭时，重置表单数据
  formConfigurationInfo.value = {
    orgId: userIdentity.value?.orgId,
    projectId: userIdentity.value?.projectId,
    fields: [],
  };
};
// 新增下拉选择字段
const addSelectsConfig = () => {
  formConfigurationInfo.value.fields.push({
    required: '1',
    listShow: '1',
    fieldId: '', //报表配置id
    sort:
      formConfigurationInfo.value.fields.length == 0 ? 1 : formConfigurationInfo.value.fields[formConfigurationInfo.value.fields.length - 1].sort + 1,
  });
};
// 删除选中的下拉选择字段 根据下标删除
const deleteSelectsConfig = () => {
  formConfigurationInfo.value.fields = formConfigurationInfo.value.fields.filter((item) => !multipleSelection.value.includes(item));
};

// 选中表格行
const multipleSelection = ref([]);
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
function showDialog(type, row) {
  fieldListQuery();

  if (type !== 'detail') {
    projectList();
  }

  dialogType.value = type; //新增还是编辑
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
//详情接口
function getDataDetail(id) {
  submitLoading.value = true;
  srReportConfigDetail({ id }).then((res) => {
    submitLoading.value = false;
    formConfigurationInfo.value = res.data;
    formConfigurationInfo.value.fields.forEach((item) => {
      item.required = item.required == true ? '1' : '0';
      item.listShow = item.listShow == true ? '1' : '0';
      item.fieldName = transformFieldName(item.fieldName);
    });
  });
}
//提交表单
const submitForm = () => {
  configurationFormRef.value.validate((valid) => {
    if (valid) {
      // 过滤出fields 里面的configId不为空的
      formConfigurationInfo.value.fields = formConfigurationInfo.value.fields.filter((item) => item.fieldId);
      formConfigurationInfo.value.fields.forEach((item) => {
        item.required = item.required == '1' ? true : false;
        item.listShow = item.listShow == '1' ? true : false;
      });
      submitLoading.value = true;
      // 编辑
      if (dialogType.value == 'edit') {
        srReportConfigUpdate({ ...formConfigurationInfo.value }).then((res) => {
          emits('saveSuccess');
          ElMessage.success(res.msg);
          submitLoading.value = false;
          dialogVisible.value = false;
        });
      } else {
        // 新增
        srFieldLibraryAdd({ ...formConfigurationInfo.value }).then((res) => {
          emits('saveSuccess');
          ElMessage.success(res.msg);
          submitLoading.value = false;
          dialogVisible.value = false;
        });
      }
    } else {
      console.log('表单验证失败');
    }
  });
};
defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped></style>
