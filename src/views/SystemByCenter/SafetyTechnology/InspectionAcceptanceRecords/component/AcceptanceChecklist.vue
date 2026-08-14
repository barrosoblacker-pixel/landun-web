<template>
  <div class="safetyInspect mx-auto w-full h-full overflow-hidden flex bg-[#ffffff]">
    <div class="safetyInspect_left pr-[18px]">
      <div class="safetyInspect_left_title">
        <div class="flex items-center justify-between pt-[12px]">
          <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack"> 返回</el-button>
          <div class="text-[15px]">安全检测/验收</div>
          <el-tooltip trigger="click" placement="bottom" effect="light">
            <template #content>
              <div class="flex flex-col items-start gap-1">
                <WithPermission :menu-code="'system:acceptanceRecords:add'">
                  <el-button type="primary" link @click.stop="handleAdd(null)">新增</el-button>
                </WithPermission>
              </div>
            </template>
            <el-icon :size="14" @click.stop>
              <SvgIcon :icon="'acceptanceRecordAdd'" style="width: 20px; height: 20px" />
            </el-icon>
          </el-tooltip>
        </div>
      </div>
      <inputSearch
        class="search-input"
        v-model="searchParams.name"
        input-width="100%"
        hintText="请输入检测验收记录名称"
        @search-change="handleSearch()"
        @search-click="handleSearch()"></inputSearch>
      <!-- 模板区域 -->
      <el-scrollbar class="w-full pt-3" v-loading="loading" style="height: 75vh">
        <template v-if="dataList?.length > 0">
          <div
            class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
            v-for="row in dataList"
            :key="row.id"
            @click="handleItemClick(row)"
            :class="{ 'active-card': selectedId === row.id }">
            <div class="'flex flex-col justify-between gap-y-1'">
              <div class="flex justify-between items-center mb-1">
                <el-tooltip effect="dark" :content="`${row.name}`" placement="top-start">
                  <div class="name-truncate">{{ row.name }}</div>
                </el-tooltip>
                <!-- <el-text truncated> {{ row.checkName }}</el-text> -->
                <el-tooltip trigger="click" placement="bottom" effect="light">
                  <template #content>
                    <div class="flex flex-col items-start gap-1">
                      <div>
                        <WithPermission :menu-code="'system:acceptanceRecords:edit'">
                          <el-button type="primary" link @click.stop="handleAdd(row)">编辑</el-button>
                        </WithPermission>
                      </div>
                      <div>
                        <WithPermission :menu-code="'system:acceptanceRecords:export'">
                          <el-button type="primary" :disabled="!row.hcId" link @click.stop="customExport(row)">导出</el-button>
                        </WithPermission>
                      </div>
                      <div>
                        <WithPermission :menu-code="'system:acceptanceRecords:delete'">
                          <el-button type="danger" link @click.stop="deleteDangerFunc(row)">删除</el-button>
                        </WithPermission>
                      </div>
                    </div>
                  </template>
                  <el-icon :size="14" @click.stop>
                    <MoreFilled class="cursor-pointer" />
                  </el-icon>
                </el-tooltip>
              </div>
            </div>
            <div class="pt-1 flex">
              <!-- <DictTag round :options="objectToTagsEnum(StatusTypeOptions)" :value="String(row.auditStatus ?? '')" /> -->
              <el-tooltip effect="dark" :content="`${row.createBy.name}于${row.createTime}创建`" placement="bottom">
                <el-text class="name-truncate">{{ `${row.createBy.name}于${row.createTime}创建` }}</el-text>
              </el-tooltip>
            </div>
          </div>
        </template>
        <template v-else>
          <el-empty description="暂无数据" :image-size="150" />
        </template>
      </el-scrollbar>
    </div>
    <el-divider direction="vertical" class="divider-full-width" />
    <div class="safetyInspect_right overflow-hidden">
      <!-- 右边安全检测/验收项目 -->
      <div class="title">
        <div class="left flex">
          <div class="text-[15px]">用表名称：{{ props.projectContent.name }}</div>
          <div class="text-[15px] ml-[20px]">关联专项施工方案：{{ props.projectContent.businessName }}</div>
        </div>
      </div>
      <TestItem ref="TestItemRef" :curInspectId="inspectId" :dataList="projectList" :projectData="props.projectContent" />
    </div>

    <DefaultDialog destroy-on-close :show-close="true" :title="'编辑'" v-model="visible" @close="closeDialog" width="26%" lock-scroll>
      <el-form ref="formRef" :model="form" label-position="top" class="font-norma" v-loading="addLoading">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="name">
              <el-input maxlength="50" clearable v-model="form.name" placeholder="请输入" />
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
// import DictTag from '@/components/base/DictTag.vue';
// import { StatusTypeOptions } from '@/views/SystemByCenter/enums';
import WithPermission from '@/components/base/WithPermission.vue';
import dayjs from 'dayjs';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import Fa6SolidReply from '~icons/fa6-solid/reply';
import { onMounted, ref, inject, watch } from 'vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
// import DictTag from '@/components/base/DictTag.vue';
import { MoreFilled } from '@element-plus/icons-vue';
import inputSearch from '@/components/biz/inputSearch.vue';
// import { globalAuditStatusTagsOptions } from '@/enums/global.js';
import {
  addInspectionRecordService,
  editInspectionRecordService,
  delInspectionRecordService,
  queryInspectionRecord,
} from '@/data/safetyInspect/module/inspectRecord';
// import { objectToTagsEnum, windowOpenOnlineLetter } from '@/utils/utils';
import TestItem from './TestItem.vue';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { ElMessageBox, ElMessage } from 'element-plus';
const { orgList } = storeToRefs(useSectionStore());
const emits = defineEmits(['goBack']);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const dataList = ref([]);
const projectList = ref([]);
const formRef = ref();
// const activeRow = ref({});
const searchParams = ref({});
const TestItemRef = ref(null);
const visible = ref(false);
const props = defineProps({
  inspectId: {
    type: String,
    default: '' | null,
  },
  solutionId: {
    type: String,
    default: '' | null,
  },
  projectContent: {
    type: Object,
    default: () => {},
  },
});
const selectedId = ref(null);
// 搜索
function handleSearch() {
  dataList.value = [];
  getDataList();
}
const initForm = {
  name: '', //名称
  inspectId: '', //安全检测id
  projectId: '',
  orgId: '',
};
const form = ref({ ...initForm });

const handleAdd = (row) => {
  visible.value = true;
  resetForm();
  if (row) {
    visible.value = true;
    const { id, name, orgId, projectId } = row;
    form.value.id = id;
    form.value.orgId = orgId;
    form.value.projectId = projectId;
    form.value.name = name;
  } else {
    addAcceptanceRecord();
  }
};

function handleItemClick(item) {
  selectedId.value = item.id;
  activeRecord.value = { ...item };
  TestItemRef.value.initComponentData(activeRecord.value);
}

// 新增检测/验收记录
const addAcceptanceRecord = () => {
  updateTrrLoading(async () => {
    const params = {
      businessId: props.solutionId,
      inspectId: props.inspectId,
      orgId: orgId,
      projectId: projectId,
      name: `${dayjs(new Date()).format('YYYY-MM-DD')} ${props.projectContent.name}`,
    };
    await addInspectionRecordService(params);
    getDataList();
  });
};
const closeDialog = () => {
  form.value.name = '';
  resetForm();
};
const resetForm = () => {
  form.value.name = '';
  visible.value = false;
};

const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          form.value.inspectId = props.inspectId;
          form.value.businessId = props.solutionId;
          if (form.value.name === '') {
            ElMessage.warning('名称不能为空');
            return;
          }
          await editInspectionRecordService({ ...form.value }).finally(() => ElMessage.success('编辑成功'));
          visible.value = false;
        }
        getDataList();
      });
    }
  });
};
//当前选中记录
const activeRecord = ref({});
//获取验收记录列表
function getDataList() {
  wrapLoading(async () => {
    const params = {
      inspectId: props.inspectId,
      businessId: props.solutionId,
      ...(searchParams.value.name ? { name: searchParams.value.name } : {}),
    };
    const { data } = await queryInspectionRecord(params);
    dataList.value = data?.data || [];
    if (dataList.value.length) {
      //判断当前选中项是否在新的数据列表中
      let index = dataList.value.findIndex((item) => activeRecord.value?.id == item?.id);
      let initIndex = index == -1 ? 0 : index;
      let obj = dataList.value[initIndex];
      activeRecord.value = obj;
      selectedId.value = activeRecord.value.id;
    } else {
      activeRecord.value = {};
      selectedId.value = null;
    }
    //更新右侧数据
    TestItemRef.value.initComponentData(activeRecord.value);
  });
}
// function clickRow(row) {
//   // 点击数据与当前选中相同-直接返回
//   if (activeRow.value.id == row.id) {
//     return;
//   }
//   activeRow.value = row;
// }

const goBack = () => {
  emits('goBack');
};

const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delInspectionRecordService({ id: row.id }).then(() => {
      loading.value = true;
      ElMessage.success('删除成功!');
      getDataList();
    });
  });
};
// 显示新增/编辑
// function showActionDialog(data, type) {
//   console.log(data, type);
// }
// 在线论证
// const onlineLetter = () => {
//   ElMessage.warning('开发中!');
//   // windowOpenOnlineLetter();
// };
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    dataList.value = [];
    getDataList();
  },
  { deep: true }
);
onMounted(() => {
  getDataList();
});
</script>
<style lang="scss" scoped>
.divider-full-width {
  height: 100%;
}
.safetyInspect {
  height: 100%;
  &_left {
    width: 20%;
    min-width: 240px;
    flex-shrink: 0;
    // padding: 15px 0;
    :deep(.search-input .el-input__wrapper) {
      border-radius: 50px;
      opacity: 0.8;
      margin: 10px 0;
    }
    // &_title {
    //   padding: 4px 12px;
    //   display: flex;
    //   justify-content: space-between;
    // }
    .dataList {
      display: flex;
      flex-direction: column;
      padding: 0 16px;
      gap: 10px;
      &_card {
        display: flex;
        flex-direction: column;
        gap: 8px;

        padding: 12px;
        box-sizing: border-box;
        border-radius: 6px;
        background-color: #f9f9f9;
        .row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 15px;
          .author {
            color: #999b9c;
            font-size: 14px;
          }
        }
      }
      .activeCard {
        background-color: #e7f5ff;
        // border: 1px solid #c9e5ff;
      }
    }
  }
  &_right {
    flex: 1;
    padding: 12px;
    overflow-x: auto;
  }
}
.name-truncate {
  display: inline-block;
  max-width: 90%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.infoRow:hover {
  color: #54acfc;
}
.active-card {
  background-color: rgba(24, 144, 255, 0.0980392156862745);
}
</style>
