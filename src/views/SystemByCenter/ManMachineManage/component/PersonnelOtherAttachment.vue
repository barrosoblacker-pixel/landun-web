<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 附件信息 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" @click="dialogVisible = true">附件上传</el-button>
    </div>
    <el-table v-loading="briefingTableLoading" :data="briefingTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="文件名称" prop="fileName">
        <template #default="{ row }">
          <div class="text-[#3F97F8] cursor-pointer" @click="handlePreview(row.files?.[0]?.filePath)">
            {{ row.files?.[0]?.fileName }}
          </div>
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交人" prop="createBy">
        <template #default="{ row }">
          {{ row.createBy?.name }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="提交时间" prop="createTime" width="260" />

      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width ">
        <template #default="{ row }">
          <el-button
            link
            el-button
            type="danger"
            v-if="textType == 'archives'"
            v-permission="'system:peopleFile_delete'"
            @click="constructionDeleteFunc(row)"
            >删除</el-button
          >
          <el-button v-else link el-button type="danger" :disabled="textType == 'details'" @click="constructionDeleteFunc(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="getPersonnelOtherAttachmentListFunc"
      v-show="total > 0"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total">
    </BasePagination>

    <DefaultDialog :lock-scroll="false" title="上传" v-model="dialogVisible" destroy-on-close append-to-body width="600px" @close="dialogClosed">
      <div v-loading="submitLoading">
        <el-form ref="attachmentFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="附件" prop="fileList">
                <div style="line-height: 1.2">
                  <FileUpload
                    :customModule="'PEOPLE_OTHERS:SHOW'"
                    :showDownload="false"
                    :nameWidth="460"
                    :org-id="orgId"
                    :project-id="projectId || ''"
                    :multiple="true"
                    :show-tips="true"
                    :file-type="['jpg', 'jpeg', 'png', 'pdf', 'tif', 'gif', 'cdr', 'psd']"
                    v-model="formInfo.fileList">
                    <template #default>
                      <div class="w-[570px] flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md mt-2">
                        <el-icon color="#dce3ec" size="50" class="el-icon--upload"><upload-filled /></el-icon>
                        <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                      </div>
                    </template>
                  </FileUpload>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue';
import { defile } from '@/utils/jsencrypt';
import { useAppStore } from '@/store/app';
import { pdfViewByType } from '@/utils/utils';
import BasePagination from '@/components/base/BasePagination.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import {
  getPersonnelOtherAttachmentAdd,
  getPersonnelOtherAttachmentList,
  getPersonnelOtherAttachmentDelete,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import { queryFileList, deleteOtherFile } from '@/data/ManMachineManage/personnelFile';
import { UploadFilled } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { updateIsShowViewer, updateUrlList } = useAppStore();
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const briefingTableLoading = ref(false);
const briefingTable = ref([]);
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const textType = inject('textType');
const rules = {
  fileList: [{ required: true, message: '请上传文件', trigger: 'blur' }],
};
const personnelId = computed(() => props.fatherPersonnelId);
const dialogClosed = () => {
  formInfo.value.fileList = [];
};
const dialogVisible = ref(false);
const formInfo = ref({
  fileList: [],
});
const submitLoading = ref(false);
const attachmentFormRef = ref(null);
const submitForm = () => {
  attachmentFormRef.value?.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true;
      try {
        const res = await getPersonnelOtherAttachmentAdd({
          projectId: projectId,
          orgId: orgId,
          personId: personnelId.value,
          fileIds: formInfo.value.fileList.map((item) => item.id),
          type: 'OTHER',
        });
        if (res.code === 200) {
          ElMessage.success(res.msg);
          dialogVisible.value = false;
          dialogClosed();
          getPersonnelOtherAttachmentListFunc();
        }
      } catch (error) {
        console.error('人员附件上传失败', error);
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

const getPersonnelOtherAttachmentListFunc = () => {
  briefingTableLoading.value = true;
  getPersonnelOtherAttachmentList({
    ...exportParams.value,
    personId: personnelId.value,
    historical: 0,
    type: 'OTHER',
  }).then((res) => {
    if (res.code === 200) {
      briefingTableLoading.value = false;
      briefingTable.value = res.data.rows;
      total.value = res.data.total;
    }
  });
};
// 预览文件
const handlePreview = (url) => {
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
const constructionDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    briefingTableLoading.value = true;
    if (textType.value == 'archives') {
      await deleteOtherFile({ recordNo: row.recordNo, fileId: row.files[0].id }).then((res) => {
        ElMessage.success(res.msg);
        queryFileListFunc();
      });
    } else {
      await getPersonnelOtherAttachmentDelete(row.id).then((res) => {
        ElMessage.success(res.msg);
        getPersonnelOtherAttachmentListFunc();
      });
    }
  });
};
const queryFileListFunc = () => {
  briefingTableLoading.value = true;
  queryFileList({ idNo: personnelId.value }).then((res) => {
    briefingTableLoading.value = false;
    briefingTable.value = res.data;
    total.value = 0;
  });
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryFileListFunc();
  } else {
    getPersonnelOtherAttachmentListFunc();
  }
});
</script>

<style lang="scss" scoped></style>
