<template>
  <div class="h-full w-full flex flex-col bg-[#F3F5FA]" v-loading="loading">
    <!--  px-8% -->
    <div class="flex-1 overflow-auto bg-[#ffffff] rounded-b-[20px]">
      <div class="h-full flex flex-col">
        <!-- 基本信息头部 -->
        <div class="px-[1%] flex justify-between items-center">
          <div>
            <p class="text-[20px] font-bold">
              {{ studyDataDetail.bscLearningCourse?.name }}
            </p>
            <div class="flex text-[12px] text-[#8F8F8F] my-[4px] gap-10">
              <div>
                <span>发布人：{{ studyDataDetail.bscLearningCourse?.updateBy?.name }}</span>
              </div>
              <div>
                <span>发布时间：{{ studyDataDetail.bscLearningCourse?.updateTime }} </span>
              </div>
            </div>
          </div>
          <div>
            <el-tooltip class="box-item" effect="dark" content="在资料配置页面下自动创建一条" placement="top">
              <el-button :loading="loadingButten" type="primary" @click="handleQuoteClick">
                <div class="mr-8px">引用</div>
                <!-- <el-icon><QuestionFilled /></el-icon> -->
              </el-button>
            </el-tooltip>
          </div>
        </div>
        <!-- 基本信息内容 -->
        <div class="flex gap-4 flex-1 min-h-0 pt-[20px]">
          <div class="w-[66%] h-[90%]">
            <!-- 判断是视频类型还是pdf类型的 -->
            <!--  OnlyOffice预览-->
            <div v-if="!VIDEO_EXTENSIONS.includes(fileUrl?.ext)" class="pl-20px w-full h-full" style="position: relative">
              <OnlyOfficeEditor ref="OnlyOfficeEditorRef" />
            </div>
            <!-- 视频内容 -->
            <div class="pl-[1%] w-full h-full" v-if="VIDEO_EXTENSIONS.includes(fileUrl?.ext)">
              <videoContent ref="videoContentRef" class="w-full h-full" :url="fileUrl?.filePath" />
            </div>
            <!-- <el-empty v-else class="w-full h-full" /> -->
          </div>
          <div class="w-[34%] flex flex-col gap-2 h-[90%] pr-[8%]">
            <!-- 上半部分 -->
            <div class="flex-1 bg-[#EFF0F1] rounded-[10px] px-[20px] min-h-0">
              <div class="flex justify-between py-[20px]">
                <div class="text-[#2289F7] text-[16px] font-bold">资料目录</div>
              </div>
              <!-- 树状结构 -->
              <CustomTree
                ref="customTreeRef"
                class="h-[calc(100%-160px)]"
                :data="studyDataDetail.bscLearningCourseDataVoList"
                @node-click="handleNodeClick"
                :defaultExpandedKeys="[studyDataDetail.chapterId ?? studyDataDetail.bscLearningCourseDataVoList[0]?.children?.[0]?.id]"
                v-model:currentNodeKey="currentNodeKey">
                <template #default="{ data }">
                  <div class="custom-tree-node">
                    <el-tooltip effect="dark" :content="data.title" placement="top-start" :disabled="data.title.length <= 15">
                      <span class="tree-node-text">{{ data.title }}</span>
                    </el-tooltip>
                  </div>
                </template>
              </CustomTree>
              <div class="max-h-[80px] overflow-auto">{{ studyDataDetail.description }}</div>
            </div>
            <!-- 下半部分 -->
            <div class="flex-1 min-h-0 flex flex-col">
              <div class="flex-1 min-h-0 flex flex-col">
                <div class="py-2">其他资料</div>
                <div class="flex-1 min-h-0 flex flex-wrap gap-2 overflow-auto cursor-pointer">
                  <div
                    @click="handleClick(item)"
                    class="w-[calc(50%-8px)] overflow-hidden bg-white rounded-lg shadow-sm"
                    v-for="(item, index) in othersCourseList"
                    :key="index">
                    <div>
                      <img :src="defile(item.files?.[0]?.filePath)" alt="冬季安全资料封面" class="w-full h-[120px]" />
                    </div>
                    <el-tooltip effect="dark" :content="item.name" placement="top">
                      <div
                        class="py-2 text-gray-700 text-sm overflow-hidden cursor-pointer"
                        style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; max-height: 3.6em">
                        {{ item.name }}
                      </div>
                    </el-tooltip>
                  </div>
                  <el-empty style="margin: 0 auto" v-if="othersCourseList.length == 0" description="暂无数据" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// import { QuestionFilled } from '@element-plus/icons-vue';
import { getStudyDataDetailApi, getStudyDataListApi, quoteStudyDataApi } from '@/data/onlineLearningApi/studyDataApi.js';
import CustomTree from './CustomTree.vue';
import { defile } from '@/utils/jsencrypt';
import { ref, onMounted, computed, nextTick, watch } from 'vue';
import { getDocTypeByExtension } from '@/components/biz/OnlyOfficeEditor/file';
import OnlyOfficeEditor from '@/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue';
import videoContent from './videoContent.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { sectionId } = storeToRefs(useSectionStore());
const OnlyOfficeEditorRef = ref(null);
const customTreeRef = ref(null);
const loading = ref(false);
const props = defineProps({
  dataDetailitem: {
    type: Object,
    default: () => {},
  },
});
const loadingButten = ref(false);
const emit = defineEmits(['update:dataDetailitem']);
const dataDetailitem = computed(() => props.dataDetailitem);
const VIDEO_EXTENSIONS = ref(['mp4', 'MP4', 'mov', 'MOV', 'm4v', 'M4V']);
const fileUrl = ref({});
// 详情数据
const studyDataDetail = ref({
  bscLearningCourseDataVoList: [], //课程目录列表
});

const currentNodeKey = ref(''); //树节点的选中的展开的的id
const videoContentRef = ref(null);
const dataDirectoryId = ref(''); // 课程目录id
const handleNodeClick = async (node) => {
  // 1. 先判断是不是子节点（提前拦截非子节点）
  // if (node.type != '1') return;
  if (node.children) return;
  // 更新节点ID和文件信息
  dataDirectoryId.value = node.id || '';
  fileUrl.value = node.coverImgFile || {};

  // 7. 处理非视频文件的倒计时和OnlyOffice初始化
  if (!VIDEO_EXTENSIONS.value.includes(fileUrl.value.ext)) {
    // 等待DOM更新后初始化OnlyOffice
    await nextTick();
    if (OnlyOfficeEditorRef.value && fileUrl.value.ext) {
      OnlyOfficeEditorRef.value.initDocxConfig({
        model: 'view',
        fileType: fileUrl.value.ext,
        documentType: getDocTypeByExtension(fileUrl.value.ext),
        fileInfo: fileUrl.value,
        title: fileUrl.value?.fileName || '模板',
      });
    }
  }
  // 8. 最后更新选中节点（确保UI和数据同步）
  currentNodeKey.value = node.id;
  if (customTreeRef.value) {
    customTreeRef.value.setCurrentKey(node.id);
  }
};
// 引用按钮点击事件
const handleQuoteClick = async () => {
  loadingButten.value = true;
  // 引用逻辑
  const res = await quoteStudyDataApi({
    courseId: dataDetailitem.value.id,
    orgId: sectionId.value || '',
  }).finally(() => {
    loadingButten.value = false;
  });
  ElMessage.success(res.data.msg);
};
// 其他课程点击事件
const handleClick = (item) => {
  emit('update:dataDetailitem', item);
};
// 获取课程详情数据
const getStudyDataDetailFunc = async () => {
  if (!dataDetailitem.value.id) {
    return;
  }
  loading.value = true;
  const res = await getStudyDataDetailApi({
    learningCourseId: dataDetailitem.value.id,
    recordHours: dataDetailitem.value.recordHours,
    identityId: userIdentity.value?.id || '', //用户身份id
  });
  loading.value = false;
  studyDataDetail.value = res.data.data || {};
  let treeData = studyDataDetail.value.bscLearningCourseDataVoList || [];
  // 无子级节点，且存在文件，默认显示当前目录
  let isParentFile = (treeData[0]?.children || []).length == 0 && treeData[0]?.coverImgFile;
  let defaultNode = isParentFile ? treeData[0] : treeData[0]?.children?.[0];
  currentNodeKey.value = defaultNode?.id || '';
  dataDirectoryId.value = defaultNode?.id || '';

  fileUrl.value = defaultNode?.coverImgFile || '';
  if (!VIDEO_EXTENSIONS.value.includes(fileUrl.value.ext)) {
    OnlyOfficeEditorRef.value?.initDocxConfig({
      model: 'view',
      fileType: fileUrl.value.ext,
      documentType: getDocTypeByExtension(fileUrl.value.ext),
      fileInfo: fileUrl.value,
      title: fileUrl.value.fileName || '模板',
    });
  }
  getOtherCourseList();
};
// 获取其他课程列表
const othersCourseList = ref([]);
const getOtherCourseList = async () => {
  // 获取其他课程列表的接口调用
  const res = await getStudyDataListApi({
    // orgIds: [studyDataDetail.value.orgId],
    type: false, //根据上个页面的带我学习来判断是否是其他课程
    pageNumber: 1,
    publicFlag: '1',
    pageSize: 9999999,
    courseIdNo: studyDataDetail.value.bscLearningCourse.id,
  });
  othersCourseList.value = res.data.data.rows || [];
};

onMounted(() => {
  getStudyDataDetailFunc();
});
watch(
  dataDetailitem,
  (newVal, oldVal) => {
    // 避免初始加载和空值触发
    if (newVal && newVal.id && newVal.id !== oldVal?.id) {
      getStudyDataDetailFunc();
    }
  },
  { deep: true, immediate: false }
);
</script>

<style lang="scss" scoped>
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  width: 100%; /* 确保容器宽度100% */
}

/* 树节点文字省略号样式 */
.tree-node-text {
  display: inline-block;
  width: 90%;
  white-space: nowrap; /* 禁止换行 */
  overflow: hidden; /* 超出隐藏 */
  text-overflow: ellipsis; /* 超出显示省略号 */
  max-width: 100%; /* 最大宽度100% */
}
</style>
