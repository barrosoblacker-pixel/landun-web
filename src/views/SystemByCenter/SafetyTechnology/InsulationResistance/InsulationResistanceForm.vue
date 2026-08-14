<template>
  <!-- 新增/编辑绝缘电阻检测 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-form v-loading="addLoading" ref="resistanceCheckFormRef" :model="form" :rules="rules" label-position="top" style="margin: 0 50px">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="仪表名称" prop="ircName">
              <el-input maxlength="50" show-word-limit v-model="form.ircName" placeholder="请输入检测工具名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仪表型号" prop="ircCode">
              <el-input maxlength="50" show-word-limit v-model="form.ircCode" placeholder="请输入检测工具型号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="检测内容" prop="contents">
              <el-row :gutter="10" class="mb6">
                <el-col :span="1.5">
                  <el-button type="primary" @click="handleAddDevice">添加设备</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="danger" plain :disabled="multiple" @click="handleDeleteDevice">删除</el-button>
                </el-col>
              </el-row>
              <el-table :data="resistanceCheckContentList" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="序号" align="center" width="60" type="index" />
                <el-table-column label="设备名称" align="center" prop="equipmentName" min-width="100" show-overflow-tooltip />
                <el-table-column label="设备编号" align="center" prop="equipmentCode" min-width="100" show-overflow-tooltip />
                <el-table-column label="AB" align="center" prop="iecAb" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecAb" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="BC" align="center" prop="iecBc" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecBc" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="CA" align="center" prop="iecCa" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecCa" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="BO" align="center" prop="iecBo" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecBo" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="CO" align="center" prop="iecCo" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecCo" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="A地" align="center" prop="iecAPlace" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecAPlace" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="B地" align="center" prop="iecBPlace" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecBPlace" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="C地" align="center" prop="iecCPlace" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.iecCPlace" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="测试结果" align="center" prop="checkResult" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    <el-radio-group @change="() => handleCheckResultChange(scope.row)" v-model="scope.row.checkResult">
                      <el-radio value="1">合格</el-radio>
                      <el-radio value="0">不合格</el-radio>
                    </el-radio-group>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="问题及处理意见" prop="idea">
              <el-input maxlength="10000" show-word-limit v-model="form.idea" type="textarea" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="检测日期" prop="checkDate">
              <el-date-picker
                :disabled-date="disabledDate"
                v-model="form.checkDate"
                type="date"
                placeholder="请选择"
                value-format="YYYY-MM-DD"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测人" prop="checkPeople">
              <el-autocomplete
                maxlength="50"
                show-word-limit
                v-model="form.checkPeople"
                :fetch-suggestions="querySearchAsync"
                placeholder="请输入"
                @select="handleSelect"
                clearable
                class="w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="备注" props="remark">
              <el-input maxlength="10000" show-word-limit size="large" v-model="form.remark" type="textarea" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>

    <!-- 新增设备 -->
    <DefaultDialog class="dialog min-h-3/5" title="新增设备" v-model="deviceDialog" width="50%" append-to-body destroy-on-close @close="deviceCancel">
      <el-form :model="machineryQuery" ref="machineryQueryFormRef" :inline="true" class="py-3">
        <el-form-item label="关键字：" prop="deviceName">
          <el-input v-model="machineryQuery.deviceName" placeholder="设备名称" clearable style="width: 100%" @input="handleMachiQuery" />
        </el-form-item>
        <el-form-item label="设备类型：" prop="deviceIds">
          <el-cascader
            v-model="machineryQuery.deviceIds"
            filterable
            :options="deviceTypeOpts"
            :props="{ label: 'managementTypeName', value: 'id', children: 'children', multiple: false, emitPath: false }"
            placeholder="请选择"
            clearable
            style="width: 240px"
            :collapse-tags="true"
            @change="realTimeQuery" />
        </el-form-item>
      </el-form>
      <el-table :data="machineryEquipmentList" @selection-change="handleSelectionDevice" v-loading="loading">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="设备类型" align="center" prop="typeName" min-width="100" show-overflow-tooltip />
        <el-table-column label="设备名称" align="center" prop="name" min-width="100" show-overflow-tooltip />
        <el-table-column label="设备编号" align="center" prop="num" min-width="100" show-overflow-tooltip />
      </el-table>
      <template #footer>
        <div class="dialog-footer flex justify-between w-full">
          <div>
            已选择
            <span style="color: #409eff">{{ selectList.length }}</span>
            条
          </div>
          <div>
            <el-button @click="deviceCancel">取 消</el-button>
            <el-button :disabled="machiSingle" type="primary" @click="submitMachiForm">确 定</el-button>
          </div>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, reactive, onUnmounted } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
import dayjs from 'dayjs';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { arrayToTree } from '@/utils/utils';
import { addIrcResults, editIrcResults, detailIrcResults } from '@/data/temporaryElectricityUse/insulationResistance/insulationResistance';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getDeviceService } from '@/data/ManMachineManage/deviceManage';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { debounce } from 'lodash';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type, name: userName } = userIdentity.value;
const emit = defineEmits(['update']);
const resistanceCheckFormRef = ref();
const initFormData = {
  orgId: '',
  projectId: '',
  id: '',
  selectedPersonName: userName,
  ircName: '',
  ircCode: '',
  insertContents: [],
  deleteContents: [],
  updateContents: [],
  checkDate: dayjs().format('YYYY-MM-DD'),
  checkPeople: userName,
};
const machineryEquipmentList = ref([]);
const selectList = ref([]);
const machiSingle = ref(true);

// 测试内容
const resistanceCheckContentList = ref([]);
// 新增设备
const machineryQueryFormRef = ref();
const machineryQuery = ref({
  pageNumber: 1,
  pageSize: 10,
  deviceName: '',
  deviceIds: [],
});
const deviceTypeOpts = ref([]);
const deviceDialog = ref(false);
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const sortList = ref([]);
const ids = ref([]);
const multiple = ref(true);
const title = ref('');
const rules = reactive({
  ircName: [{ required: true, message: '仪表名称不能为空', trigger: 'blur' }],
  ircCode: [{ required: true, message: '仪表型号不能为空', trigger: 'blur' }],
  selectedPersonName: [{ required: true, message: '检测人不能为空', trigger: 'blur' }],
  contents: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (resistanceCheckContentList.value.length > 0) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('检测内容不能为空'));
        }
      },
    },
  ],
  checkDate: [{ required: true, message: '检测日期不能为空', trigger: 'change' }],
});

// 新增内容
const handleAddDevice = () => {
  deviceDialog.value = true;
  getDevice();
  getDeviceTypeList();
};

const handleSelectionDevice = (selection) => {
  selectList.value = selection.map((item) => item);
  machiSingle.value = !selection.length;
};

const getDevice = (params = {}) => {
  wrapLoading(async () => {
    const res = await getDeviceService({
      orgId: orgId,
      projectId: projectId,
      orgIds: orgList.value.map((item) => item.id),
      inOutStatus: ['IN'],
      ...params,
    });
    if (res.code === 200) {
      machineryEquipmentList.value = res.data.rows;
    }
  });
};

// 监听内容变化
const handleContentChange = (row) => {
  addToUpdateContents(row);
};

// 修改验收结果
const handleCheckResultChange = (row) => {
  addToUpdateContents(row);
};

const addToUpdateContents = (row) => {
  if (!row.id) {
    return;
  }
  const existing = form.value.updateContents.find((item) => item.id === row.id);
  if (!existing) {
    form.value.updateContents.push({ ...row });
  } else {
    Object.assign(existing, row);
  }
};

// 删除检测内容
const handleDeleteDevice = () => {
  // 获取对应数据的下标
  const dataIndices = resistanceCheckContentList.value
    .map((item, index) => ({
      isMatch: sortList.value.some((sort) => item.sort === sort),
      index,
    }))
    .filter(({ isMatch }) => isMatch)
    .map(({ index }) => index);

  // 将要删除的数据存入 deleteContents
  const deletedItems = dataIndices.map((index) => resistanceCheckContentList.value[index]);
  form.value.deleteContents.push(...deletedItems);

  // 删除对应索引的元素
  resistanceCheckContentList.value = resistanceCheckContentList.value.filter((item, index) => {
    return !dataIndices.includes(index);
  });
};

// 获取设备类型
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data);
    deviceTypeOpts.value = deviceTypeOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};

const handleMachiQuery = (val) => {
  getDevice({ likeName: val });
};

// 创建防抖版本的查询函数（延迟300ms）
const debouncedHandleMachiQuery = debounce((value) => handleMachiQuery(value), 300);

// 获取详情
const handleView = (row) => {
  updateTrrLoading(async () => {
    const { data } = await detailIrcResults(row.id);
    Object.assign(form.value, data);
    if (data.checkPeople && Array.isArray(data.checkPeople)) {
      const [x] = data.checkPeople;
      form.value.selectedPersonName = x.name;
    } else {
      form.value.selectedPersonName = data.checkPeople;
    }
    resistanceCheckContentList.value = data.contents;
  });
};

// 实时查询
const realTimeQuery = (val) => {
  if (val) {
    getDevice({ nameIds: [val] });
  } else {
    getDevice({ nameIds: [] });
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  sortList.value = selection.map((item) => item.sort);
  multiple.value = !selection.length;
};

const handleSelect = (item) => {
  form.value.checkPeople = item.name;
  // form.value.checkPeople = [
  //   {
  //     userId: item.accountId,
  //     name: item.name,
  //     identityId: item.id,
  //   },
  // ];
};
const querySearchAsync = async (queryString, cb) => {
  const res = await getIdentityList({
    name: queryString,
    orgId: orgId,
    projectId: projectId,
    status: 'ACTIVE',
    approveStatus: 'APPROVAL',
    includeIdentityTypes: [type],
    excludeIdentityTypes: ['WORKER'],
  });
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    value: item.name,
    ...item,
  }));
  cb(suggestions);
};
const disabledDate = (time) => {
  return time.getTime() > Date.now();
};

const submitMachiForm = async () => {
  selectList.value.forEach((item) => {
    const deviceItem = {
      equipmentId: item.id,
      equipmentName: item.name,
      equipmentCode: item.num,
      ircResultsId: form.value.id,
      sort: resistanceCheckContentList.value.length > 0 ? resistanceCheckContentList.value[resistanceCheckContentList.value.length - 1].sort + 1 : 1,
      checkResult: undefined,
    };

    // 同时添加到两个数组
    resistanceCheckContentList.value.push(deviceItem);
    form.value.insertContents.push({ ...deviceItem });
  });
  deviceCancel();
};

const cancel = () => {
  closeDrawer();
};

const closeDrawer = () => {
  reset();
  drawerVisible.value = false;
};

const submitForm = () => {
  resistanceCheckFormRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          // resistanceCheckContentList.value.forEach((item) => {
          //   console.log(item?.id);
          //   if (!item.id) {
          //     form.value.insertContents.push(item);
          //   }
          // });
          const obj = {
            ...form.value,
            contents: undefined,
          };
          await editIrcResults(obj);
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          form.value.insertContents = resistanceCheckContentList.value;
          // if (form.value.checkPeople && form.value.checkPeople?.length <= 0) {
          //   form.value.checkPeople = [
          //     {
          //       userId: userAccountId,
          //       name: userName,
          //       identityId: userId,
          //     },
          //   ];
          // } else {
          //   form.value.checkPeople = form.value.selectedPersonName;
          // }
          await addIrcResults(form.value);
        }
        ElMessage({
          message: '编辑成功',
          type: 'success',
        });
        drawerVisible.value = false;
        emit('update');
      });
    }
  });
};

const reset = () => {
  form.value = { ...initFormData };
  // form.value.deleteContents = [];
  // form.value.insertContents = [];
  // form.value.updateContents = [];
  resistanceCheckFormRef.value?.resetFields();
  resistanceCheckContentList.value = [];
  sortList.value = [];
};

// 取消新增设备
const deviceCancel = () => {
  deviceDialog.value = false;
  machineryQueryFormRef.value?.resetFields();
  machineryEquipmentList.value = [];
  selectList.value = [];
};

function openDrawer(obj, row) {
  title.value = obj;
  drawerVisible.value = true;
  form.value.deleteContents = [];
  form.value.insertContents = [];
  form.value.updateContents = [];
  getDeviceTypeList();
  if (row?.id) {
    handleView(row);
  } else {
    reset();
  }
}
defineExpose({
  openDrawer,
});

onUnmounted(() => {
  debouncedHandleMachiQuery.cancel();
});
</script>
<style scoped lang="scss">
:deep(.el-dialog__footer) {
  display: flex;
  justify-content: space-between;
}
</style>
