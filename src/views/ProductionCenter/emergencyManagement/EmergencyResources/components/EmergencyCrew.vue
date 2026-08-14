<script setup>
// 应急人员
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ArrowDown } from '@element-plus/icons-vue';
import {
  getBscEmergencyPerson,
  addBscEmergencyPerson,
  editBscEmergencyPerson,
  getManagerRoster,
  getBscEmergencyGroup,
  delBscEmergencyPerson,
  getBscEmergencyPersonInfo,
  queryContractionTeam,
} from '@/data/EmergencyResources/EmergencyCrew';
import { download } from '@/utils/utils';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import leaderConfig from '@/views/ProductionCenter/ResponsibilitySystem/components/leaderConfig.vue';
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'EMG_CREW_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const hasTeamMembersPermission = computed(() => permissions.value?.includes('system:emergencyResources:teamMembers'));
const hasWorkersPermission = computed(() => permissions.value?.includes('system:emergencyResources:workers'));
const visibleButtonsCount = computed(() => {
  let count = 0;
  if (hasTeamMembersPermission.value) count++;
  if (hasWorkersPermission.value) count++;
  return count;
});
const searchData = ref({
  sort: 'DESC',
});
const visible = ref(false);
const formRef = ref();
const totals = ref(0);
const paginationParams = ref({ pageNum: 1, pageSize: 10 });
const tableData = ref([]);
const formConfig = reactive([
  { label: '姓名', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '联系电话', key: 'phone', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '应急人员类型',
    key: 'types',
    type: 'checkbox',
    options: [
      { label: '应急小组人员', value: '0' },
      { label: '施工作业人员', value: '1' },
    ],
  },
]);
const formType = ref(null);
const selectionIds = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('');
const postList = ref([]); // 应急岗位
const groupIdList = ref([]); // 施工队伍
const nameList = ref([]); // 姓名
const teamGroups = ref([]); // 班组
const hasOptionValue = (options, value) => {
  return options.some((item) => item.value == value);
};
// 表单数据和校验规则
const formData = reactive({
  orgId: '',
  projectId: '',
  name: '',
  teamId: '',
  constructionTeam: '',
  groupId: '',
  phone: '',
  remark: '',
  teamGroup: '',
  teamName: '',
  groupName: '',
  type: '',
  personId: '',
});

const rules = reactive({
  name: [{ required: true, message: '请选择姓名', trigger: ['blur'] }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  // teamId: [{ required: true, message: '请输入施工队伍', trigger: 'blur' }],
  teamId: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (!value || !formData.constructionTeam) {
          callback(new Error('施工队伍、班组不能为空'));
        } else {
          callback(undefined);
        }
      },
    },
  ],
  teamName: [{ required: true, message: '请输入岗位', trigger: 'blur' }],
  groupId: [{ required: true, message: '请选择应急岗位', trigger: 'blur' }],
});

function handleQuery(params) {
  searchData.value = { ...params };
  getList();
}

/** 详情 */
const handleDetails = async (row) => {
  visible.value = true;
  formType.value = row.type;
  getPersonInfo(row);
};

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};

/** 导出 */
const handleExport = async () => {
  if (selectionIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行导出');
    return;
  }
  const params = { ids: selectionIds.value };
  await download('/system/bscEmergencyPerson/export', params);
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await delBscEmergencyPerson(id);
    getList();
  });
};

// 选择姓名
const selectChange = (val) => {
  if (val) {
    const selectedGroup = nameList.value.find((item) => item.value === val);
    if (selectedGroup) {
      formData.name = selectedGroup.label;
      formData.personId = selectedGroup.value;
      if (formType.value === '0') {
        formData.teamId = selectedGroup.postId;
        formData.teamName = selectedGroup.postName;
        formData.phone = selectedGroup.phoneNumber;
        formData.groupId = '';
      } else {
        formData.phone = selectedGroup.cellphone;
      }
    } else {
      formData.teamId = '';
      formData.teamName = '';
      formData.personId = '';
    }
  } else {
    formData.phone = '';
    formData.groupId = '';
    formData.teamId = '';
    formData.teamName = '';
    formData.personId = '';
  }
};

// 选择施工班组
const selectConstructionTeam = () => {
  // console.log('selectConstructionTeam val ===>', val)
  nameList.value = [];
  formData.name = '';
  getContractionTeam();
};

// 选择 施工队伍
const selectClassGroup = (val) => {
  if (val) {
    const selectedGroup = groupIdList.value.find((item) => item.value === val);
    formData.groupId = '';
    formData.constructionTeam = '';
    formData.name = '';
    teamGroups.value = [];
    nameList.value = [];
    if (Array.isArray(selectedGroup.children)) {
      teamGroups.value = selectedGroup.children.map((item) => {
        return {
          label: item.crewName,
          value: item.id,
          ...item,
        };
      });
    }
  } else {
    formData.phone = '';
    formData.groupId = '';
    formData.constructionTeam = '';
    formData.name = '';
    teamGroups.value = [];
    nameList.value = [];
  }
};
// 选择 应急岗位
const selectPost = (val) => {
  if (val) {
    const resArr = postList.value.filter((item) => val.includes(item.value));
    formData.groupName = resArr.map((i) => i.label).join(',');
  } else {
    formData.groupName = '';
  }
};

// 编辑
const handleEdit = async (row) => {
  dialogTitle.value = row.type === '0' ? '编辑应急岗位人员' : '编辑施工班组';
  formType.value = row.type;
  resetForm();
  dialogVisible.value = true;

  // 编辑时 需要在获取详情后 在获取应急岗位
  await getBscEmergencyGroupList();
  await getPersonInfo(row);
  if (row.type === '0') {
    await getManagerRosterList();
  } else {
    await getWorkCrew();
  }
};

// 获取应急人员详情
const getPersonInfo = (row) => {
  return recordWrapLoading(async () => {
    const { data } = await getBscEmergencyPersonInfo(row.id);
    Object.assign(formData, data);
    // 存在 应急岗位 被删除等情况 需做一次过滤 避免无法匹配下拉数据
    const groupIdArr = data.groupId?.split(',');
    const filterPosts = postList.value.filter((item) => groupIdArr.indexOf(item.value) > -1);
    formData.groupId = filterPosts.map((item) => item.value);
    // 施工作业人员
    if (row?.type == '1') {
      getContractionTeam();
    }
  });
};

const getList = () => {
  let obj = {
    pageNumber: paginationParams.value.pageNum,
    pageSize: paginationParams.value.pageSize,
    projectId: projectId,
    ...searchData.value,
  };
  if (orgList.value.length) {
    obj.orgIds = orgList.value.map((item) => item.id);
  } else {
    obj.orgId = orgId;
  }
  wrapLoading(async () => {
    const { rows, total } = await getBscEmergencyPerson(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

const leaderConfigRef = ref(null);
// 应急小组配置
function showConfigDialog(row, type) {
  leaderConfigRef.value.showDialog(row?.id || null, type);
}

// 新增0应急小组人员/1施工作业人员
function showForm(type) {
  formType.value = type;
  dialogTitle.value = type === '0' ? '新增应急岗位人员' : '新增施工作业人员';
  dialogVisible.value = true;
  resetForm();

  getBscEmergencyGroupList();
  if (type === '0') {
    getManagerRosterList();
  } else {
    getWorkCrew();
  }
}

// 获取应急岗位（原 应急小组）配置列表
const getBscEmergencyGroupList = async () => {
  const { data } = await getBscEmergencyGroup({
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
  });
  if (data && data?.length > 0) {
    postList.value = data.map((item) => {
      return {
        label: item.groupName,
        value: item.id,
      };
    });
  }
};

//根据施工队伍班组查询人员信息集合
const getContractionTeam = async () => {
  const { data } = await queryContractionTeam({
    constructionId: formData.teamId,
    teamId: formData.constructionTeam,
  });
  if (data && data?.length > 0) {
    nameList.value = data.map((item) => {
      return {
        label: item.fullName,
        value: item.id,
        cellphone: item.cellphone,
      };
    });
  }
};

// 获取管理人员花名册列表
const getManagerRosterList = async () => {
  const { rows } = await getManagerRoster({
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
    hasEmergency: false,
  });
  if (rows && rows?.length > 0) {
    nameList.value = rows.map((item) => {
      return {
        label: item.name,
        value: item.id,
        postName: item.postName,
        postId: item.postId,
        phoneNumber: item.phoneNumber,
      };
    });
  }
};

// 获取施工队伍列表
const getWorkCrew = async () => {
  const { data } = await getWorkCrewList({ orgIds: orgList.value.map((item) => item.id), orgId: orgId, projectId: projectId });
  groupIdList.value = [];
  teamGroups.value = [];
  if (data && data?.length > 0) {
    groupIdList.value = data.map((item) => {
      return {
        label: item.crewName,
        value: item.id,
        children: item.children,
      };
    });
    const selectedGroup = groupIdList.value.find((item) => item.value == formData.teamId);
    if (selectedGroup) {
      if (Array.isArray(selectedGroup.children)) {
        teamGroups.value = selectedGroup.children.map((item) => {
          return {
            label: item.crewName,
            value: item.id,
            ...item,
          };
        });
      }
    }
  }
  // 存在 施工班组 被删除等情况 需做一次过滤 避免无法匹配下拉数据
  formData.constructionTeam = hasOptionValue(teamGroups.value, formData.constructionTeam) ? formData.constructionTeam : '';
  // 存在 施工队伍 被删除等情况 需做一次过滤 避免无法匹配下拉数据
  formData.teamId = hasOptionValue(groupIdList.value, formData.teamId) ? formData.teamId : '';
};

// 取消表单
function cancelForm() {
  dialogVisible.value = false;
  resetForm();
}

// 重置表单数据
function resetForm() {
  formData.name = '';
  formData.teamId = '';
  formData.constructionTeam = '';
  formData.groupId = '';
  formData.phone = '';
  formData.remark = '';
  formData.teamGroup = '';
  formData.id = '';
  formData.personId = '';
  // formData.teamName = '';

  // 表单下拉选项存在混用情况 需重置
  nameList.value = [];
  postList.value = [];
  groupIdList.value = [];
  teamGroups.value = [];

  if (!formRef.value) return;
  formRef.value.resetFields();
}

// 提交表单
const confirmForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = { ...formData };
      params.groupId = params.groupId.join(',');

      recordWrapLoading(async () => {
        if (formData.id) {
          await editBscEmergencyPerson(params).then(() => {
            ElMessage.success('编辑成功');
          });
        } else {
          params.orgId = orgId;
          params.projectId = projectId;
          params.type = formType.value;
          await addBscEmergencyPerson(params).then(() => {
            ElMessage.success('新增成功');
          });
        }
        cancelForm();
        getList();
      });
    }
  });
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm
      :form-config="formConfig"
      @search="handleQuery"
      placeholder="姓名/联系电话"
      :customKey="'keywords'"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div class="flex gap-[8px] items-center">
          <WithPermission :menu-code="'system:emergencyResources:postConfig'">
            <el-button class="batch-btn" @click="showConfigDialog(null, 'emergency')" type="primary" plain>应急岗位配置</el-button>
          </WithPermission>

          <WithPermission :menu-code="'system:emergencyResources:export'">
            <el-button class="batch-btn" @click="handleExport" type="primary" plain>台账导出</el-button>
          </WithPermission>

          <el-dropdown v-if="visibleButtonsCount === 2" trigger="click">
            <el-button type="primary">
              新增人员<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="showForm('0')">应急小组人员</el-dropdown-item>
                <el-dropdown-item @click="showForm('1')">施工作业人员</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button v-else-if="visibleButtonsCount === 1 && hasTeamMembersPermission" type="primary" @click="showForm('0')">
            应急小组人员
          </el-button>

          <el-button v-else-if="visibleButtonsCount === 1 && hasWorkersPermission" type="primary" @click="showForm('1')"> 施工作业人员 </el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="180"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="150"
        show-overflow-tooltip
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="120" :width="colWidths.name" show-overflow-tooltip label="姓名" align="left" key="name" prop="name">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="200"
        :width="colWidths.departmentName"
        show-overflow-tooltip
        label="部门/施工队伍"
        key="departmentName"
        prop="departmentName"
        align="left">
        <template #default="scope">
          <span>{{ scope.row.departmentName ? scope.row.departmentName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="200"
        :width="colWidths.teamName"
        show-overflow-tooltip
        label="岗位/作业工种"
        key="teamName"
        prop="teamName"
        align="left">
        <template #default="scope">
          <span>{{ scope.row.teamName ? scope.row.teamName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="200" :width="colWidths.groupName" show-overflow-tooltip label="应急岗位" column-key="groupName" align="left">
        <template #default="scope">
          <span>{{ scope.row.groupName ? scope.row.groupName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="200" :width="colWidths.type" show-overflow-tooltip label="应急人员类型" column-key="type" align="left">
        <template #default="scope">
          <span>{{ scope.row.type === '0' ? '应急小组人员' : '施工作业人员' }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column min-width="200" show-overflow-tooltip label="岗位(施工队伍)" key="teamName" prop="teamName" align="left">
        <template #default="scope">
          <span>{{ scope.row.teamName ? scope.row.teamName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="200" show-overflow-tooltip label="应急小组(施工班组)" key="groupName" prop="groupName" align="left">
        <template #default="scope">
          <span>{{ scope.row.groupName ? scope.row.groupName : '-' }}</span>
        </template>
      </el-table-column> -->
      <el-table-column min-width="120" :width="colWidths.phone" show-overflow-tooltip label="联系电话" key="phone" prop="phone" align="left">
        <template #default="scope">
          <span>{{ scope.row.phone ? scope.row.phone : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="120" :width="colWidths.createBy" show-overflow-tooltip label="创建人" align="left" key="createBy" prop="createBy">
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="150"
        :width="colWidths.createTime"
        show-overflow-tooltip
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime" />
      <el-table-column label="备注" align="left" key="remake" column-key="remark" :width="colWidths.remark" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.remark ? row.remark : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:emergencyResources:edit'">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:emergencyResources:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:emergencyResources:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑 -->
    <DefaultDialog
      :show-close="true"
      :title="dialogTitle"
      v-model="dialogVisible"
      width="40%"
      destroy-on-close
      class="emergency-crew-dialog"
      :lock-scroll="false">
      <el-form ref="formRef" :model="formData" :rules="rules" label-position="top" v-loading="recordLoading">
        <!-- 应急岗位（原 应急小组）人员表单 -->
        <template v-if="formType === '0'">
          <el-row :gutter="20">
            <el-col :span="12" class="construction-form-col">
              <el-form-item label="姓名" prop="name">
                <el-select
                  :disabled="formData.id ? true : false"
                  clearable
                  filterable
                  v-model="formData.name"
                  placeholder="请选择"
                  @change="selectChange">
                  <el-option v-for="item in nameList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="岗位" prop="teamName">
                <el-input disabled v-model="formData.teamName" placeholder="请输入"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="应急岗位" prop="groupId">
                <!-- <el-input v-if="formData.id" disabled v-model="formData.groupName" placeholder="请输入"></el-input> -->
                <!-- <el-select v-else multiple clearable filterable v-model="formData.groupId" placeholder="请选择" @change="selectPost"> -->
                <el-select multiple clearable filterable v-model="formData.groupId" placeholder="请选择" @change="selectPost">
                  <el-option v-for="item in postList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="formData.phone" placeholder="请输入联系电话"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input :rows="5" maxlength="800" show-word-limit type="textarea" v-model="formData.remark" placeholder="请输入备注"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 施工作业人员表单 -->
        <template v-else-if="formType === '1'">
          <el-row :gutter="20" class="construction-form-row">
            <!-- 第一列 -->
            <el-col :span="12">
              <el-form-item label="施工队伍" prop="teamId">
                <el-row :gutter="10" class="construction-team-row">
                  <el-col :span="10" class="construction-team-col">
                    <el-select clearable filterable v-model="formData.teamId" placeholder="请选择施工队伍" @change="selectClassGroup">
                      <el-option v-for="item in groupIdList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                    </el-select>
                  </el-col>
                  <el-col :span="14" class="construction-team-col">
                    <el-select clearable filterable v-model="formData.constructionTeam" placeholder="请选择施工班组" @change="selectConstructionTeam">
                      <el-option v-for="item in teamGroups" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                    </el-select>
                  </el-col>
                </el-row>
              </el-form-item>
              <el-form-item label="应急岗位" prop="groupId">
                <el-select multiple clearable filterable v-model="formData.groupId" placeholder="请选择" @change="selectPost">
                  <el-option v-for="item in postList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <!-- 第二列 -->
            <el-col :span="12">
              <el-form-item label="姓名" prop="name">
                <el-select clearable filterable v-model="formData.name" placeholder="请选择姓名" @change="selectChange">
                  <el-option v-for="item in nameList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="formData.phone" placeholder="请输入联系电话"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input :rows="5" type="textarea" maxlength="800" show-word-limit v-model="formData.remark" placeholder="请输入备注"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </template>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelForm">取消</el-button>
          <el-button type="primary" @click="confirmForm">确定</el-button>
        </span>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog :show-close="true" :title="'详情'" v-model="visible" width="40%" destroy-on-close :lock-scroll="false">
      <el-scrollbar height="500">
        <el-form ref="formRef" :model="formData" :rules="rules" label-position="left" v-loading="recordLoading" class="px-4">
          <div class="details-box">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="姓名：">
                  <el-text truncated> {{ formData.name || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="部门/施工队伍：">
                  <el-text truncated> {{ formData.departmentName || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="岗位/作业工种：">
                  <el-text truncated> {{ formData.teamName || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="应急岗位：">
                  <el-text truncated>{{ formData.groupName || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：">
                  <el-text truncated>{{ formData.phone || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建人：">
                  <el-text truncated>{{ formData.createBy?.name || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建时间：">
                  <el-text truncated>{{ formData.createTime || '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="备注：">
                  <el-text>
                    {{ formData.remark || '-' }}
                  </el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
      </el-scrollbar>
    </DefaultDialog>

    <!-- 应急小组配置 注：原为直接刷新table 现改为获取应急小组配置列表 -->
    <leaderConfig @refreshData="getBscEmergencyGroupList()" ref="leaderConfigRef" />

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNum"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
  </div>
</template>

<style scoped lang="scss">
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog) {
  min-height: 50vh;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .jd-custom-dialog-body) {
  overflow: auto !important;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .jd-custom-dialog-body .el-form-item__content) {
  width: 100%;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .construction-form-col > .el-form-item > .el-form-item__content) {
  width: 100%;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .construction-team-row) {
  width: 100%;
  margin-left: 0 !important;
  margin-right: 0 !important;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .construction-team-col) {
  min-width: 0;
}

:deep(.el-overlay .el-overlay-dialog .jd-custom-dialog.emergency-crew-dialog .construction-team-row .el-select) {
  width: 100%;
}
</style>
