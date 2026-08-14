<template>
  <div :class="{ 'h-full': fillHeight }">
    <div class="blcok" :class="{ 'h-full flex flex-col': fillHeight }">
      <div class="flex items-center justify-between">
        <div class="font-600 text-[13px]">
          {{ tableTitle }}
        </div>
        <div>
          <el-button
            size="small"
            plain
            type="primary"
            v-show="sectionInfo.isOwnSection && (permissions || []).includes('system:notice:issued:action')"
            @click="showNoticeDialog(null, 'add')"
            >新增</el-button
          >
        </div>
      </div>
      <el-table
        :height="fillHeight ? 'calc(100% - 44px)' : 200"
        v-loading="loading"
        :data="noticeData"
        @selection-change="handleSelectionChange"
        body-class="tableBox"
        class="mt-5 min-h-110px">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column label="序号" width="50" align="center" type="index" />
        <el-table-column label="名称" min-width="100" align="center" prop="name" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.name ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="通知文件" show-overflow-tooltip align="center" prop="title" min-width="150">
          <template #default="{ row }">
            <span
              style="color: #409eff; cursor: pointer"
              @click="handlePreview(row?.planFiles && row?.planFiles[0] ? row?.planFiles[0]?.filePath : null)"
              >{{ row?.planName || '-' }}</span
            >
          </template>
        </el-table-column>
        <el-table-column label="附件" show-overflow-tooltip align="center" prop="pdTypeName" min-width="150">
          <template #default="{ row }">
            <span v-if="row.files?.length === 1" style="color: #409eff; cursor: pointer" @click="handlePreview(row.files[0]?.filePath || null)">{{
              getFiles(row.files)
            }}</span>

            <el-popover trigger="click" v-else placement="right-start" :width="300" teleported="false">
              <template #default>
                <div class="popover-content">
                  <div
                    v-for="item in row.files"
                    :key="item.id"
                    class="popover-file-name cursor-pointer"
                    @click="handlePreview(item?.filePath || null)">
                    {{ item.fileName }}
                  </div>
                </div>
              </template>
              <template #reference>
                <el-button link :type="'primary'">{{ getFiles(row.files) }}</el-button>
              </template>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column label="通知时间" show-overflow-tooltip align="center" prop="description" width="200">
          <template #default="{ row }">
            <span>{{ row.createTime || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" prop="description" min-width="180">
          <template #default="{ row }">
            <el-button v-permission="'system:notice:issued:detail'" type="primary" link size="small" @click="showNoticeDialog(row, 'detail')"
              >详情</el-button
            >
            <el-button v-permission="'system:notice:issued:detail'" type="primary" link size="small" @click="downloadFile(row)">下载</el-button>
            <el-button
              :disabled="['CONSTRUCTION_COMPANY', 'SUPERVISOR_UNIT'].includes(userIdentity.type)"
              v-show="sectionInfo.isOwnSection"
              v-permission="'system:notice:issued:del'"
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 通知印发 新增/编辑 -->
    <DialogCom
      style="width: 500px"
      :loading="model.loading"
      :title="model.modeId ? '编辑' : '新增通知'"
      v-model="model.noticeDialog"
      @confirm="formSubmit"
      confimText="立即下发">
      <el-form label-position="top" ref="noticeRef" :rules="rules" :model="model.form">
        <el-form-item label="名称" prop="name">
          <el-input :maxlength="50" show-word-limit v-model="model.form.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item prop="noticeFileId">
          <template #label>
            通知文件
            <span class="color-[#999999] text-[13px]">当前专项工作类型下的文件</span>
          </template>
          <el-select v-model="model.form.noticeFileId" placeholder="请选择" clearable @change="handleNoticeFileId">
            <el-option v-for="item in enabledPlanList" :key="item.id" :label="item.planName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="通知内容">
          <el-input type="textarea" :rows="3" :maxlength="800" show-word-limit v-model="model.form.noticeContent" placeholder="请输入通知内容" />
        </el-form-item>
        <el-form-item>
          <div style="line-height: 1.2; width: 100%" class="w-full">
            <FileUpload
              class="w-full"
              :show-label="true"
              :form-label="'附件'"
              :limit="999"
              :show-tips="true"
              :file-type="['pdf']"
              v-model="model.form.files">
              <template #default>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </div>
              </template>
            </FileUpload>
          </div>
        </el-form-item>
      </el-form>
    </DialogCom>
    <!-- 通知印发详情 -->
    <detailNotice ref="detailNoticeRef" />
  </div>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';
import { ElMessageBox, ElMessage } from 'element-plus';
import DialogCom from './dialogCom.vue';
import { ref, watch, inject } from 'vue';
import { addNotice, delNotice, updateNoticeService, detailNoticeService } from '@/data/productionCenter/specialWork/specialWorkApi';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import detailNotice from './detailNotice.vue';
import { usePermissionStore } from '@/store/permissionStore';
const emit = defineEmits(['refreshNotice']);
const props = defineProps({
  // 方案列表
  planList: {
    type: Array,
    default: () => [],
  },
  // 方案信息
  activePlan: {
    type: Array,
    default: () => [],
  },
  // 活动信息
  activeTab: {
    type: Object,
    default: () => {},
  },
  // 通知印发数据
  noticeData: {
    type: Array,
    default: () => [],
  },
  // 下方阶段配置、活动总结均未展示时，通知区域填满右侧可用高度
  fillHeight: {
    type: Boolean,
    default: false,
  },
});

// 状态管理
const { permissions } = storeToRefs(usePermissionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgList } = storeToRefs(useSectionStore());
let { projectId, sectionId: orgId } = useSectionStore();

// 注入方法
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));

// 响应式数据
// const noticeData = ref([]);
const loading = ref(false);
const tableTitle = ref('上级来文');
const titleMap = {
  CONSTRUCTION_SECTION: '上级来文',
  SUPERVISOR_SECTION: '上级来文',
  CONSTRUCTION_COMPANY_SECTION: '上级来文',
};

const enabledPlanList = ref([]);
const noticeRef = ref();
const model = ref({
  noticeDialog: false,
  loading: false,
  modeId: '',
  form: {
    files: [],
    title: '',
    noticeScope: '',
    noticeContent: '',
    orgId,
    projectId,
    fileIds: [],
    name: '',
    noticeFileId: '', // 通知文件ID
  },
});

// 表单校验规则
const rules = ref({
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  // noticeFileId: [{ required: true, message: '请选择通知文件', trigger: 'change' }],
  files: [{ required: true, message: '请上传附件', trigger: 'change' }],
});

const detailNoticeRef = ref(null);
let selectedRows = ref([]);

// 通知新增/编辑/详情
function showNoticeDialog(row, type) {
  // 详情逻辑
  if (type === 'detail') {
    detailNoticeRef.value.showDialog(row);
    return;
  }

  // 编辑逻辑
  if (row) {
    model.value.modeId = row.id;
    detailNoticeService(row.id).then((res) => {
      model.value.form = {
        ...res.data,
        files: res.data.files || [], // 确保文件数组存在
        noticeFileId: res.data.noticeFileId || '',
      };
      let arr = JSON.parse(model.value.form.noticeScope || '[]');
      model.value.form.noticeScopeIds = arr?.length ? arr?.map((item) => item.orgId) : [];
    });
  } else {
    // 新增逻辑 - 适配多方案数组
    // const defaultPlanId = props.activePlan.length > 0 ? props.activePlan[0].id : '';
    model.value.modeId = '';
    model.value.form = {
      files: [],
      noticeFileId: '',
      orgId,
      projectId,
      fileIds: [],
      name: '',
      noticeContent: '',
      title: '',
      noticeScope: '',
      noticeScopeIds: [],
    };
  }
  enabledPlanList.value = props.planList.filter((item) => {
    if (item?.wordNo) {
      return !!item?.wordFile?.length;
    } else {
      return !!item?.attachmentFile?.length;
    }
  });
  model.value.noticeDialog = true;
}

const handleNoticeFileId = (id) => {
  model.value.form.noticeFileId = id;
};

// 表单提交
const formSubmit = () => {
  noticeRef.value?.validate((valid) => {
    if (!valid) return;
    // 校验通知文件和附件
    if (model.value.form.files?.length <= 0 && !model.value.form.noticeFileId) {
      ElMessage.warning('请选择通知文件或上传附件！');
      return;
    }

    model.value.loading = true;
    // 处理文件ID
    const fileIds = model.value.form.files.map((item) => item.id);
    // 构造请求参数
    const params = {
      ...model.value.form,
      fileIds,
      orgId,
      projectId,
    };

    delete params.files;
    delete params.noticeScopeIds;

    // 区分编辑/新增
    const request = model.value.modeId
      ? updateNoticeService(params)
      : addNotice({
          ...params,
          sourceId: props.activeTab?.sourceId || null,
          planId: params.noticeFileId,
        });

    request
      .then(() => {
        // getData();
        model.value.noticeDialog = false;
        model.value.modeId = '';
        ElMessage.success('操作成功!');
        emit('refreshNotice', props.activeTab.id);
      })
      .catch((err) => {
        ElMessage.error('操作失败：' + (err.message || '未知错误'));
      })
      .finally(() => {
        model.value.loading = false;
      });
  });
};

// 处理附件名称展示
const getFiles = (file) => {
  if (!file || !Array.isArray(file) || file.length === 0) return '-';

  if (file.length > 1) {
    return `${file.length}个文件`;
  } else {
    return file[0].fileName || '-';
  }
};

// 删除通知
const handleDelete = (row) => {
  ElMessageBox.confirm('是否确认删除?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    delNotice([row.id])
      .then(() => {
        ElMessage.success('删除成功！');
        emit('refreshNotice', props.activeTab.id);
        // getData();
      })
      .catch(() => {
        ElMessage.error('删除失败！');
      });
  });
};

// 表格选择事件
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 下载文件
function downloadFile(row) {
  // 下载附件
  if (row.files?.length > 0) {
    row.files.forEach((file) => {
      if (file.filePath && file.fileName) {
        downloadFileByName(file.filePath, file.fileName);
      }
    });
  }
  // 下载通知文件
  if (row.planFiles?.length > 0) {
    row.planFiles.forEach((file) => {
      if (file.filePath && file.fileName) {
        downloadFileByName(file.filePath, file.fileName);
      }
    });
  }
}

// 获取通知列表数据
// const getData = () => {
//   loading.value = true;
//   // 构造请求参数
//   const params = {
//     orgIds: orgList.value?.map((item) => item.id) || [],
//     projectId,
//     sourceId: props.activeTab?.sourceId || null,
//   };

//   // 适配多方案：如果有选中的方案，全部传入
//   if (orgList.value[0]?.type === 'CONSTRUCTION_SECTION' && props.activePlan.length > 0) {
//     params.planIds = props.activePlan.map((item) => item.id); // 改为传planIds数组
//   } else {
//     delete params.planId; // 移除旧的单个planId
//   }

//   getNotice(params)
//     .then((res) => {
//       noticeData.value = res.data || [];
//     })
//     .catch(() => {
//       ElMessage.error('获取通知列表失败');
//       noticeData.value = [];
//     })
//     .finally(() => {
//       loading.value = false;
//     });
// };

// 监听组织列表变化
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    tableTitle.value = orgList.value.length === 1 ? titleMap[orgList.value[0]?.type] || '通知印发' : '通知id';
    // getData();
  },
  { deep: true }
);

// 监听方案列表变化，重新获取数据
// watch(
//   () => props.activePlan,
//   () => {
//     getData();
//   },
//   { deep: true }
// );

// 初始化
// onMounted(() => {
//   if (orgList.value.length === 1) {
//     tableTitle.value = titleMap[orgList.value[0]?.type] || '通知印发';
//   }
//   getData();
// });

// 暴露方法
// defineExpose({
//   getData,
// });
</script>

<style lang="scss" scoped>
.blcok {
  border-radius: 10px;
  background-color: #f9f9f9;
  overflow: hidden;
  padding: 10px;
}
:deep(.el-upload) {
  width: 100%;
}
:deep(.popover-content) {
  padding: 10px;
}
:deep(.popover-file-name) {
  color: rgb(64, 158, 255);
  line-height: 1.5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 5px 0;
}
</style>
