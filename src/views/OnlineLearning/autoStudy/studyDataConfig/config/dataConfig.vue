<template>
  <div class="dataConfig">
    <div class="dataConfig_left">
      <el-scrollbar height="74vh">
        <div class="title">
          资料目录
          <el-icon @click="showActionDialog({ type: null }, 'add')" v-if="dataStatus != 'PUBLISHED'" color="#4BA2F8" size="20"
            ><CirclePlus
          /></el-icon>
        </div>
        <!-- 树状结构 -->
        <CustomTree
          ref="treeRef"
          class="h-[calc(100%-80px)]"
          :data="dataDirectory"
          @node-click="handleNodeClick"
          :defaultExpandedKeys="[1]"
          :currentNodeKey="currentNodeKey">
          <template #default="{ data }">
            <div class="treeNode">
              <div class="treeNode_left">
                <div class="label">
                  <el-tooltip v-if="(data?.title || '')?.length > 15" :content="data.title" placement="top">
                    <el-text class="w-300px" truncated>
                      {{ data?.title }}
                    </el-text>
                  </el-tooltip>
                  <span v-else>{{ data.title }}</span>
                </div>
                <div class="action">
                  <el-tag v-if="data.type == 1" size="small" effect="dark" :type="data.status == 1 ? 'success' : 'warning'">{{
                    data.status == 1 ? '已上传' : '未上传'
                  }}</el-tag>
                  <el-icon v-if="data.type != 1 && dataStatus != 'PUBLISHED'" @click.stop="showActionDialog(data, 'add')" color="#4BA2F8" size="16"
                    ><CirclePlus
                  /></el-icon>
                </div>
              </div>
              <div class="treeNode_right">
                <!-- 编辑 -->
                <el-icon @click.stop="showActionDialog(data, 'edit')" v-if="dataStatus != 'PUBLISHED'" :size="16" color="#409eff">
                  <Edit />
                </el-icon>
                <!-- 删除章节删除时，子节点存在数据不允许删除 -->
                <el-icon
                  @click.stop="delNode(data)"
                  v-if="dataStatus != 'PUBLISHED' && ((data.type == 0 && (data.children?.length || []) == 0) || data.type == 1)"
                  :size="16"
                  color="#ff3c5a">
                  <Delete />
                </el-icon>
              </div>
            </div>
          </template>
        </CustomTree>
      </el-scrollbar>
    </div>
    <div class="dataConfig_right">
      <el-form
        v-if="curNode?.type == 1 || ((curNode?.children || []).length == 0 && curNode?.type == 0)"
        ref="formRef"
        :model="curNode"
        label-position="top"
        :rules="rules"
        label-width="100px"
        style="margin: 0 50px">
        <el-form-item label="上传文件" style="width: 100%" prop="files">
          <div class="flex document_upload w-full">
            <FileUpload
              :disabled="dataStatus == 'PUBLISHED'"
              :show-del="dataStatus != 'PUBLISHED'"
              v-model="curNode.files"
              @on-delete="uploadDelete"
              @on-success="uploadSuccess"
              :nameWidth="430"
              :limit="1"
              :file-type="['pdf', 'pptx', 'mp4', 'm4v', 'mov']">
              <template #default>
                <div class="w-full h-[60vh] p-4 rounded-[10px] flex flex-col justify-center" style="border: 1px solid #f1f2f3">
                  <div class="flex flex-col items-center">
                    <el-icon size="60" color="#8f9eb2" class="el-icon--upload"><upload-filled /></el-icon>
                    <p>
                      <span style="color: #1890ff">点击上传</span>
                      仅支持pdf/pptx/ppt/mp4/m4v格式
                    </p>
                  </div>
                </div>
              </template>
            </FileUpload>
          </div>
        </el-form-item>
      </el-form>
      <el-empty v-else description="暂无数据" style="margin-top: 50px" />
    </div>
    <dataNodeDialog @refreshData="getDataTree" ref="dataNodeDialogRef" />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { Delete, Edit, CirclePlus } from '@element-plus/icons-vue';
import {
  delStudyDataDirectoryApi,
  getStudyDataDirectoryApi,
  editStudyDataDirectoryApi,
  delStudyDataDirectoryFileApi,
} from '@/data/onlineLearningApi/studyDataConfigApi';
import dataNodeDialog from './dataNodeDialog.vue';
import CustomTree from '../../studyData/components/CustomTree.vue';
// import SvgIcon from '@/components/base/SvgIcon.vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { defile } from '@/utils/jsencrypt';
const props = defineProps({
  dataId: {
    type: String,
    default: '',
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
const emit = defineEmits(['updateActiveStep']);
const currentNodeKey = ref(null);
const rules = {
  files: [{ required: true, message: '请上传', trigger: 'blur' }],
};
const dataDirectory = ref([]);
// 获取资料树
function getDataTree(delNode) {
  getStudyDataDirectoryApi({ courseId: props.dataId }).then((res) => {
    dataDirectory.value = res?.data || [];
    //删除的非当前节点，选中为当前选中否则默认取数据第一个
    if (!delNode && curNode.value?.id) {
      currentNodeKey.value = curNode.value?.id || null;
    } else {
      //当前无选中节点默认第一个
      if (dataDirectory.value?.length > 0) {
        //若第一个节点有子节点则默认选中第一个子节点
        let isChildren = dataDirectory.value[0]?.children && dataDirectory.value[0]?.children[0]?.id;
        currentNodeKey.value = isChildren ? dataDirectory.value[0]?.children[0]?.id : dataDirectory.value[0]?.id || null;
        curNode.value = isChildren ? dataDirectory.value[0]?.children[0] : dataDirectory.value[0] || {};
        curNode.value.files = curNode.value?.coverImgFile ? [curNode.value?.coverImgFile] : [];
      } else {
        currentNodeKey.value = null;
        curNode.value = { files: [] };
      }
    }
  });
}
let curNode = ref({});
const handleNodeClick = (node) => {
  curNode.value = { ...node };
  // 查询当前上传文件
  curNode.value.files = curNode.value?.coverImgFile ? [curNode.value?.coverImgFile] : [];
  // if (node.type == 1) {

  // }
};
const dataNodeDialogRef = ref(null);
function showActionDialog(node, type) {
  //第一级节点存在文件不可新增子级
  if (node.type == 0 && node.coverImgFile) {
    ElMessage.warning('请先删除当前目录下的文件再创建！');
    return;
  }
  dataNodeDialogRef.value.showDialog(node, type, props.dataId);
}
//初始化配置信息
function initConfigData() {
  getDataTree();
}
//删除节点
function delNode(node) {
  ElMessageBox.confirm('是否确认删除？', '提示', { type: 'warning' }).then(async () => {
    await delStudyDataDirectoryApi(node.id).then(() => {
      ElMessage.success('操作成功!');
      getDataTree(node?.id == curNode.value.id);
    });
  });
}
//节点文件上传成功
function uploadSuccess(file) {
  let fileType = (defile(file.filePath).match(/\.([^.]*)$/)?.[1] || '').toLowerCase();
  editStudyDataDirectoryApi({
    id: curNode.value.id,
    coverImg: file?.id,
    fileType: ['mp4', 'm4v'].includes(fileType) ? 0 : 1,
    type: curNode.value.type,
  }).then(() => {
    getDataTree();
    ElMessage.success('操作成功！');
  });
}
//删除节点附件
function uploadDelete() {
  delStudyDataDirectoryFileApi(curNode.value.id).then(() => {
    getDataTree();
    ElMessage.success('删除成功！');
  });
}
//提交数据
function submitData() {
  emit('updateActiveStep');
}
defineExpose({
  submitData,
});
onMounted(() => {
  initConfigData();
});
</script>
<style scoped lang="scss">
:deep(.el-tree-node:focus > .el-tree-node__content > .custom-tree-node > span) {
  color: #2289f7;
}
.treeNode {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  &_left {
    display: flex;
    align-items: center;
    gap: 10px;
    .action {
      display: flex;
      align-items: center;
    }
  }
  &_right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
}
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  //   justify-content: space-between;
  gap: 10px;
  font-size: 14px;
  padding-right: 8px;
  //   .label {
  //     flex: 1;
  //   }
  //   .action {
  //     width: 100px;
  //   }
}
.dataConfig {
  display: flex;
  gap: 15px;
  flex-shrink: 0;
  &_left {
    width: 34%;
    padding: 16px;
    background-color: #f1f2f3;
    border-radius: 10px;
    flex-shrink: 0;
    // height: 100px;
    .title {
      margin-bottom: 10px;
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
  &_right {
    flex: 1;
    flex-shrink: 0;
  }
}
</style>
