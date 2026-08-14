<template>
  <div class="flex h-full">
    <div class="w-12%">
      <div class="flex justify-center py-4 text-4">目录</div>
      <div>
        <el-menu :default-active="selectValue" class="el-menu-vertical-demo">
          <el-menu-item :index="item.value" v-for="item in tableContents" :key="item.value" @click="handleSelect(item)">
            {{ item.label }}
          </el-menu-item>
        </el-menu>
      </div>
    </div>
    <div class="w-88% h-full border-l p-4 flex flex-col">
      <div class="flex justify-between items-center">
        <div>
          <div v-if="selectValue == 'PROJECT'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增分类</el-button>
          </div>

          <div v-if="selectValue == 'ACCIDENT_TYPE'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增类型</el-button>
          </div>
          <div v-if="selectValue == 'DEVICE_TYPE'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增分类</el-button>
          </div>
          <div v-if="selectValue == 'TYPEOF_HOMEWORK_OCCUPATION'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增分类</el-button>
          </div>
          <div v-if="selectValue == 'SECURITY_DETECTION_TYPE'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增分类</el-button>
          </div>
          <div v-if="selectValue == 'RISK_SOURCE_LIBRARY_TYPE'">
            <div v-if="!drillDown">
              <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增单位工程</el-button>
            </div>
            <div v-else>
              <el-button @click="solidReplyFun" type="primary" :icon="Fa6SolidReply">返回</el-button>
              <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification(true)">新增分部分项工程</el-button>
            </div>
          </div>
          <div v-if="selectValue == 'COMMON_PROBLEM_TYPES'">
            <div v-if="!drillDown">
              <el-button type="primary" v-permission="tableContentsMap[selectValue].add" @click="addClassification">新增分类</el-button>
            </div>
            <div v-else>
              <el-button @click="solidReplyFun" type="primary" :icon="Fa6SolidReply">返回</el-button>
              <el-button type="primary" v-permission="tableContentsMap[selectValue].add" @click="addClassification(true)">新增类型</el-button>
            </div>
          </div>
          <div v-if="selectValue == 'TYPES_OF_HAZARDOUS_ENGINEERING'">
            <div v-if="!drillDown">
              <el-button type="primary" @click="addClassification">新增</el-button>
            </div>
            <div v-else>
              <el-button @click="solidReplyFun" type="primary" :icon="Fa6SolidReply">返回</el-button>
              <el-button type="primary" @click="addClassification(true)">新增</el-button>
            </div>
          </div>
          <div v-if="selectValue == 'HAZARDOUS_HARMFUL_FACTORS'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增类型</el-button>
          </div>
          <!-- 危险作业类型 -->
          <div v-if="selectValue == 'DANGEROUS_WORK_TYPE'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增类型</el-button>
          </div>
          <!-- 设备品种类型 -->
          <div v-if="selectValue == 'LIFTING_EQUIPMENT_BAND_TYPE'">
            <el-button v-permission="tableContentsMap[selectValue].add" type="primary" @click="addClassification">新增品牌</el-button>
          </div>
        </div>
        <el-input
          @change="queryList"
          class="!rounded-10 search-input"
          v-model="searchName"
          clearable
          maxlength="50"
          style="width: 300px"
          placeholder="名称">
          <template #prefix>
            <el-icon class="cursor-pointer el-input__icon" @click="queryList"><search /></el-icon>
          </template>
        </el-input>
      </div>
      <div class="mt-2 h-full" v-loading="tableLoading">
        <el-table style="height: calc(100% - 100px)" row-key="id" header-row-class-name="custom-class" :data="tableData">
          <el-table-column label-class-name="tableHead" prop="managementTypeName" label="名称">
            <template #default="scope">
              <span
                @click="goDrillDownFunc(scope.row)"
                v-if="
                  (selectValue == 'RISK_SOURCE_LIBRARY_TYPE' ||
                    selectValue == 'COMMON_PROBLEM_TYPES' ||
                    selectValue == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
                  !drillDown
                "
                class="!cursor-pointer text-[#0079fd]"
                >{{ scope.row.managementTypeName }}</span
              >
              <span v-else>{{ scope.row.managementTypeName }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="selectValue == 'DEVICE_TYPE' || selectValue == 'TYPEOF_HOMEWORK_OCCUPATION'" prop="abbreviation" label="简称" />
          <el-table-column align="center" prop="orderNum" label="排序" />
          <el-table-column align="center" prop="status" label="状态">
            <template #default="scope">
              <DictTag :options="objectToTagsEnum(statusOptions)" :value="String(scope.row.status ?? '')" />
            </template>
          </el-table-column>
          <el-table-column align="center" prop="createTime" label="创建时间" />
          <el-table-column align="center" prop="id" label="操作">
            <template #default="scope">
              <el-button
                v-if="
                  selectValue == 'PROJECT' ||
                  selectValue == 'DEVICE_TYPE' ||
                  selectValue == 'TYPEOF_HOMEWORK_OCCUPATION' ||
                  selectValue == 'SECURITY_DETECTION_TYPE' ||
                  ((selectValue == 'RISK_SOURCE_LIBRARY_TYPE' ||
                    selectValue == 'COMMON_PROBLEM_TYPES' ||
                    selectValue == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
                    drillDown)
                "
                link
                type="primary"
                size="small"
                v-permission="tableContentsMap[selectValue].add"
                :disabled="scope.row.parentId != 0"
                @click="addTheFather(scope.row)"
                >新增</el-button
              >
              <el-button link type="primary" v-permission="tableContentsMap[selectValue].editor" size="small" @click="editorTheFather(scope.row)"
                >编辑</el-button
              >
              <el-button link type="danger" v-permission="tableContentsMap[selectValue].delete" size="small" @click="deleteTheFather(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 新增修改项目分类 -->
    <DefaultDialog
      @close="resetForm(formRef)"
      :title="`${actionType === 'edit' ? '修改' : '新增'}`"
      v-model="dialogVisible"
      destroy-on-close
      append-to-bod
      width="520px">
      <div v-loading="loading">
        <el-form ref="formRef" label-position="top" label-width="auto" :model="form" style="max-width: 600px">
          <!-- parentId === 0是父级  不是0就是子集-->
          <el-form-item
            v-if="
              (columnObj.parentId == 0 &&
                (selectValue == 'PROJECT' ||
                  selectValue == 'DEVICE_TYPE' ||
                  selectValue == 'TYPEOF_HOMEWORK_OCCUPATION' ||
                  selectValue == 'SECURITY_DETECTION_TYPE' ||
                  selectValue == 'RISK_SOURCE_LIBRARY_TYPE' ||
                  selectValue == 'COMMON_PROBLEM_TYPES' ||
                  selectValue == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
                actionType == 'add') ||
              (columnObj.parentId != 0 &&
                (selectValue == 'PROJECT' ||
                  selectValue == 'DEVICE_TYPE' ||
                  selectValue == 'TYPEOF_HOMEWORK_OCCUPATION' ||
                  selectValue == 'SECURITY_DETECTION_TYPE' ||
                  selectValue == 'RISK_SOURCE_LIBRARY_TYPE' ||
                  selectValue == 'COMMON_PROBLEM_TYPES' ||
                  selectValue == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
                actionType == 'edit')
            "
            :label="abbreviationOptions[selectValue]"
            prop="parentId"
            :rules="[{ required: true, message: '请输入' }]">
            <el-select v-model="form.parentId" placeholder="请选择" clearable>
              <el-option v-for="item in classificationList" :key="item.id" :label="item.managementTypeName" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="headTextfun()" prop="managementTypeName" :rules="[{ required: true, message: '请输入' }]">
            <el-input v-model="form.managementTypeName" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="排序" prop="orderNum" :rules="[{ required: true, message: '请输入' }]">
            <el-input-number :min="0" class="w-full" v-model="form.orderNum" controls-position="right" />
          </el-form-item>
          <!-- 事故类型  危险有害因素-->
          <el-form-item label="说明" v-if="selectValue == 'ACCIDENT_TYPE' || selectValue == 'HAZARDOUS_HARMFUL_FACTORS'">
            <el-input type="textarea" :autosize="{ minRows: 3, maxRows: 4 }" v-model="form.remake" placeholder="请输入" maxlength="500" />
          </el-form-item>
          <!-- 设备类型 作业工种类型 -->
          <el-form-item
            v-if="selectValue == 'DEVICE_TYPE' || selectValue == 'TYPEOF_HOMEWORK_OCCUPATION'"
            label="简称"
            prop="abbreviation"
            :rules="[
              { required: true, message: '请输入' },
              { pattern: '^[A-Z]{2,6}$', message: '请输入2-6位大写字母', trigger: 'blur' },
            ]">
            <el-input v-model="form.abbreviation" placeholder="请输入2～6位设备大写字母简称" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="1" size="large">启用</el-radio>
              <el-radio :value="0" size="large">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>

      <template #footer v-if="!loading">
        <el-button @click="resetForm(formRef)">取消</el-button>
        <el-button type="primary" @click="submitForm(formRef)">保存</el-button>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Search } from '@element-plus/icons-vue';
import Fa6SolidReply from '~icons/fa6-solid/reply';
import { tableContents, abbreviationOptions, tableContentsMap } from '@/enums/tableContents';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: tableLoading, wrapLoading: updateTableLoading } = useLoading();
import { managementList, managementAdd, managementDetail, managementDelete, managementEdit } from '@/data/ITOperationManagement/typeManagement';
import { ElMessage, ElMessageBox } from 'element-plus';
import { objectToTagsEnum, arrayToTree } from '@/utils/utils';
import DictTag from '@/components/base/DictTag.vue';

// 下钻表格
const drillDown = ref(false);
const drillDownObj = ref({});
const goDrillDownFunc = (item) => {
  drillDownObj.value = item;
  drillDown.value = true;
  tableData.value = [];
  if (
    (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
      selectValue.value == 'COMMON_PROBLEM_TYPES' ||
      selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
    drillDown
  ) {
    form.value.distinguishData = drillDownObj.value.id;
  }
  queryList();
};

const headText = ref(false);
const headTextfun = () => {
  if (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' && drillDown.value && !headText.value) {
    return '作业活动名称';
  } else if (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' && drillDown.value && headText.value) {
    return '分部分项名称';
  } else if (selectValue.value == 'LIFTING_EQUIPMENT_BAND_TYPE' && !drillDown.value && !headText.value) {
    return '品牌名称';
  } else {
    return '名称';
  }
};
const solidReplyFun = () => {
  drillDown.value = false;
  tableData.value = [];
  drillDownObj.value = {};

  queryList();
};
// 表格状态枚举
const statusOptions = ref({
  1: { type: 'success', label: '正常' },
  0: { type: 'danger', label: '停用' },
});
// 选中的菜单
const selectValue = ref('');
// 新增修改菜单类型
const actionType = ref('');
const dialogVisible = ref(false);
// 表单数据
const formRef = ref(null);
const form = ref({
  managementTypeName: '', //名称
  orderNum: 0, //排序
  status: 1, //状态
  managementDifferentiation: '', //类型
  remake: '', //说明
  distinguishData: null, //类型父级
});
const handleSelect = (item) => {
  selectValue.value = item.value;
  if (selectValue.value != ['TYPES_OF_HAZARDOUS_ENGINEERING', 'COMMON_PROBLEM_TYPES', 'RISK_SOURCE_LIBRARY_TYPE', 'TYPES_OF_HAZARDOUS_ENGINEERING']) {
    solidReplyFun();
  } else {
    queryList();
  }
  headText.value = false;
  form.value.orderNum = 0;
  form.value.status = 1;
  drillDownObj.value = {};
};
const addClassification = (headTextValue) => {
  // resetForm(formRef.value)

  if (headTextValue == true) {
    form.value.distinguishData = drillDownObj.value.id;
    headText.value = headTextValue;
  } else {
    form.value = {};
    headText.value = false;
  }
  delete form.value.id;
  form.value.orderNum = 0;
  form.value.status = 1;
  form.value.managementTypeName = '';
  form.value.managementDifferentiation = '';
  form.value.remake = '';
  columnObj.value = {};
  dialogVisible.value = true;
  actionType.value = 'add';
  form.value.managementDifferentiation = selectValue.value;
  delete form.value.parentId; //新增时删除父级id
};
// 提交表单
const submitForm = (formEl) => {
  if (!formEl) return;
  formEl.validate(async (valid) => {
    if (valid) {
      if (actionType.value === 'add') {
        try {
          // 正确 await wrapLoading 返回的 Promise
          const res = await wrapLoading(async () => {
            // 注意这里使用 async 箭头函数，并返回异步操作的结果
            return managementAdd(form.value);
          });
          if (res.code == '200') {
            ElMessage.success('新增成功');
            dialogVisible.value = false;
            // resetForm(formRef.value);
            queryList();
          }
        } catch (error) {
          console.log(error);

          ElMessage.error(error.message);
        }
      } else {
        managementEdit(form.value).then((res) => {
          if (res.code == '200') {
            ElMessage.success('修改成功');
            dialogVisible.value = false;
            // resetForm(formRef.value);
            queryList();
          }
        });
        console.log('修改');
      }
    } else {
      console.log('error submit!');
    }
  });
};
// 重置表单
const resetForm = (formEl) => {
  if (!formEl) return;
  formEl.resetFields();
  columnObj.value = {};

  form.value = {};
  form.value.orderNum = 0;
  form.value.status = 1;
  form.value.managementTypeName = '';
  form.value.managementDifferentiation = '';
  form.value.remake = '';

  dialogVisible.value = false;
};

const tableData = ref([]);
const searchName = ref('');

// 分类列表
const classificationList = ref([]);
// 列的对象
const columnObj = ref({});
// 新增父级
const addTheFather = (row) => {
  columnObj.value = row;
  form.value.parentId = row.id;
  form.value.managementDifferentiation = row.managementDifferentiation;
  if (
    (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
      selectValue.value == 'COMMON_PROBLEM_TYPES' ||
      selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
    drillDown
  ) {
    form.value.distinguishData = drillDownObj.value.id;
    headText.value = false;
  }
  //项目类型
  if (
    row.managementDifferentiation == 'PROJECT' ||
    row.managementDifferentiation == 'DEVICE_TYPE' ||
    selectValue.value == 'TYPEOF_HOMEWORK_OCCUPATION' ||
    selectValue.value == 'SECURITY_DETECTION_TYPE' ||
    selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
    selectValue.value == 'COMMON_PROBLEM_TYPES' ||
    selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING'
  ) {
    actionType.value = 'add';
    delete form.value.id;
    // delete form.value.distinguishData;
    dialogVisible.value = true;
  }
};
//编辑父级 or 子集
const editorTheFather = (row) => {
  columnObj.value = row;
  form.value.parentId = row.id;
  form.value.managementDifferentiation = row.managementDifferentiation;
  managementDetail(row.id).then((res) => {
    form.value = res.data;
  });
  if (
    (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
      selectValue.value == 'COMMON_PROBLEM_TYPES' ||
      selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
    drillDown
  ) {
    form.value.distinguishData = drillDownObj.value.id;
    headText.value = false;
  }
  if (
    row.managementDifferentiation == 'PROJECT' ||
    row.managementDifferentiation == 'ACCIDENT_TYPE' ||
    row.managementDifferentiation == 'DEVICE_TYPE' ||
    row.managementDifferentiation == 'TYPEOF_HOMEWORK_OCCUPATION' ||
    row.managementDifferentiation == 'SECURITY_DETECTION_TYPE' ||
    row.managementDifferentiation == 'RISK_SOURCE_LIBRARY_TYPE' ||
    row.managementDifferentiation == 'COMMON_PROBLEM_TYPES' ||
    row.managementDifferentiation == 'TYPES_OF_HAZARDOUS_ENGINEERING' ||
    row.managementDifferentiation == 'HAZARDOUS_HARMFUL_FACTORS' ||
    row.managementDifferentiation == 'DANGEROUS_WORK_TYPE' ||
    row.managementDifferentiation == 'LIFTING_EQUIPMENT_BAND_TYPE'
  ) {
    // getProjectType();
    actionType.value = 'edit';
    dialogVisible.value = true;
  }
};
// 获取项目类型的父级列表
const getProjectType = () => {
  let obj = {
    managementDifferentiation: selectValue.value,
    parentId: '0',
  };
  if (
    (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
      selectValue.value == 'COMMON_PROBLEM_TYPES' ||
      selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
    drillDown
  ) {
    obj.distinguishData = drillDownObj.value.id;
  }
  managementList(obj).then((res) => {
    classificationList.value = res.data;
  });
};
// 删除
const deleteTheFather = (row) => {
  ElMessageBox.confirm('是否确认删除?', '提示', { type: 'warning' }).then(async () => {
    managementDelete(row.id).then((res) => {
      if (res.code == '200') {
        ElMessage.success('删除成功');
        queryList();
      }
    });
  });
};
// 查询列表
function queryList() {
  let obj = {
    managementTypeName: searchName.value,
    managementDifferentiation: selectValue.value,
    distinguishData: '',
  };
  if (selectValue.value == 'ACCIDENT_TYPE') {
    obj.parentId = '0';
  }
  if (
    (selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
      selectValue.value == 'COMMON_PROBLEM_TYPES' ||
      selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING') &&
    drillDown
  ) {
    obj.distinguishData = drillDownObj.value.id;
  }
  updateTableLoading(async () => {
    const res = await managementList(obj);
    if (selectValue.value == 'ACCIDENT_TYPE') {
      tableData.value = res.data;
    } else {
      tableData.value = arrayToTree(res.data || []);
    }
  });
  if (
    selectValue.value == 'PROJECT' ||
    selectValue.value == 'DEVICE_TYPE' ||
    selectValue.value == 'TYPEOF_HOMEWORK_OCCUPATION' ||
    selectValue.value == 'SECURITY_DETECTION_TYPE' ||
    selectValue.value == 'RISK_SOURCE_LIBRARY_TYPE' ||
    selectValue.value == 'COMMON_PROBLEM_TYPES' ||
    selectValue.value == 'TYPES_OF_HAZARDOUS_ENGINEERING'
  ) {
    // 获取项目类型的父级列表
    getProjectType();
  }
}

onMounted(() => {
  selectValue.value = tableContents[0].value;
  queryList();
});
</script>

<style lang="scss" scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}
.el-menu {
  border-right: 0px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.custom-class th) {
  background-color: #eff0f2 !important;
}
:deep(.butte .el-form-item__content) {
  display: flex;
  justify-content: center;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left;
}
:deep(.tableHead .cell) {
  text-align: center !important;
}
</style>
