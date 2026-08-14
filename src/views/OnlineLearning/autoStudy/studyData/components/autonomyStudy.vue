<template>
  <div class="h-full w-full flex flex-col bg-[#F3F5FA]">
    <!-- 头部 -->
    <div class="bg-[#F0F0F0] h-[40px] px-[40px] flex items-center justify-between rounded-t-[20px]">
      <div class="flex w-30% justify-between">
        <div class="flex">
          <p>姓名：</p>
          <p>{{ studyDataDetail.name }} （{{ studyDataDetail.postName }}）</p>
        </div>
        <div class="flex">
          <p>已获得学时：</p>
          <p>{{ studyDataDetail.classHour }}</p>
        </div>
        <div class="flex">
          <p>今日学习时长：</p>
          <p>{{ formatDuration(studyDataDetail.timeConsuming) }}</p>
        </div>
      </div>
      <div class="flex justify-end">
        <div class="w-[20px] h-[20px] flex items-center justify-center cursor-pointer" @click="closeWindow"><closeIcon></closeIcon></div>
      </div>
    </div>
    <!--  px-8% -->
    <div class="flex-1 overflow-auto bg-[#ffffff] rounded-b-[20px] pt-[40px]">
      <div class="h-full flex flex-col">
        <!-- 基本信息头部 -->
        <div class="px-[1%]">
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
        <!-- 基本信息内容 -->
        <div class="flex gap-4 flex-1 min-h-0 pt-[20px]">
          <div class="w-[66%] h-[90%]">
            <!-- 判断是视频类型还是pdf类型的 -->
            <!--  OnlyOffice预览-->
            <div v-if="!VIDEO_EXTENSIONS.includes(fileUrl?.ext)" class="pl-20px w-full h-full" style="position: relative">
              <OnlyOfficeEditor ref="OnlyOfficeEditorRef" class="" />
              <!-- 倒计时，如果显示完成就不需要展示， pdf和ppt只有完成和未完成 没有百分比  记得重置时间重新赋值-->
              <div class="right-0 top-[50%] bg-[#2289F7] rounded-tl-[6px] px-[8px] rounded-bl-[6px]" v-if="showCountdown" style="position: absolute">
                <el-countdown value-style="color: #fff;" :value="countdownValue" format="mm:ss" @finish="handleCountdownFinish" />
              </div>
            </div>
            <!-- 视频内容 -->
            <div class="pl-[1%] w-full h-full" v-if="VIDEO_EXTENSIONS.includes(fileUrl?.ext)">
              <videoContent
                :currentTime="currentTime"
                @play="handleVideoPlay"
                @pause="handleVideoPauseOrEnd()"
                ref="videoContentRef"
                class="w-full h-full"
                :url="fileUrl?.filePath" />
            </div>
            <!-- <el-empty v-else class="w-full h-full" /> -->
          </div>
          <div class="w-[34%] flex flex-col gap-2 h-[90%] pr-[8%]">
            <!-- 上半部分 -->
            <div class="flex-1 bg-[#EFF0F1] rounded-[10px] px-[20px] min-h-0">
              <div class="flex justify-between py-[20px]">
                <div class="text-[#2289F7] text-[16px] font-bold">资料目录</div>
                <el-button type="primary" :disabled="studyDataDetail.testFlag != '1' || !isAllCompleted" @click="courseTest">课程测试</el-button>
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
                    <div v-if="!data.children">
                      <!-- 某字段不是完成状态且进度不满100%时显示 带% -->
                      <el-tag type="warning" v-if="data.fileType == '0' && data.completeType != true && data.videoProgress != 100"
                        >{{ data.videoProgress }}%</el-tag
                      >
                      <!-- 当 completeType 为 true 或者 videoProgress 达到 100% 时显示完成 -->
                      <el-tag type="success" v-if="data.completeType == true || data.videoProgress == 100">完成</el-tag>
                    </div>
                  </div>
                </template>
              </CustomTree>
              <div class="max-h-[80px] overflow-auto">{{ studyDataDetail.description }}</div>
            </div>
            <!-- 下半部分 -->
            <div class="flex-1 min-h-0 flex flex-col">
              <div class="flex-1 min-h-0 flex flex-col">
                <div class="py-2">其他课程</div>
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
    <!-- 课程测试 -->
    <SmallTestDrawer ref="smallTestDrawerRef" />
  </div>
</template>

<script setup>
import SmallTestDrawer from './SmallTestDrawer.vue';
import { getStudyDataDetailApi, getStudyDataListApi, coursesTimeApi, detailsIndividualApi } from '@/data/onlineLearningApi/studyDataApi.js';
import CustomTree from './CustomTree.vue';
import { defile } from '@/utils/jsencrypt';
import { ref, onMounted, computed, nextTick, onUnmounted } from 'vue';
import { router } from '@/router';
import { getDocTypeByExtension } from '@/components/biz/OnlyOfficeEditor/file';
import OnlyOfficeEditor from '@/components/biz/OnlyOfficeEditor/OnlyOfficeEditor.vue';
import closeIcon from '@/assets/icons/close.svg?component';
import videoContent from './videoContent.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const OnlyOfficeEditorRef = ref(null);
const customTreeRef = ref(null);
const countdownValue = ref(0);
// const fileUrl = {
// filePath:
//   'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8waBcNj8ZWocSKdqG2qq2S/l+JCsvFCNNvP/RxsqRaURLHytdOu06SbTnYWQNbMb8D71YG1LGwJyL1WmfvP16zJ7xlN5qWgQwqtiyP5Dbz/SkbWVrsUPm30KABpXKLt0SJPI23ab+5SHIbVZozTgRVU=',
// pdf
// filePath:
//   'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8w82kZi+NXbuXuOq3hTT+08CcYPauByo9TSvwSWQKBOIg8/LdQbebFaDME9XrrcSTO3qtBJAFuWi9QmNCQeeiIHKocK81MA50eG95JYvAAqBkcLzgfCbxObn+jCG/zF+r1xV8YHa7r+RSW0wytly0AZBiRH1PFVHkLzDwYtKznnA',
//"pptx"
// filePath:
//   'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH8z8LbULjHLzAPPGgn6TTv8Ctrbq4mVbegdfjmjZP+YIYCIjNhzhGQnMF/UcPO6WDOpgK/KM4HAqwTth79OxGBgoc2+Hi4N+qJ/ys5HVe5uEzowaAIpnrtu0+QwED9i9f/Vw57iZf/+sTsiekzJJufNWh+SAatekiKVimzj5SUx1P',
// };
/**
 * 将秒数转换为 "X小时Y分钟Z秒" 的格式
 * @param {number} totalSeconds - 输入的秒数 (可以是整数或小数)
 * @returns {string} 格式化后的字符串
 */
function formatDuration(totalSeconds) {
  // 处理负数或无效输入
  if (isNaN(totalSeconds) || totalSeconds < 0) {
    return '0秒';
  }

  // 向下取整，忽略毫秒部分（如果需要保留毫秒可另行处理）
  const seconds = Math.floor(totalSeconds);

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  let result = '';

  // 只有当数值大于0，或者它是唯一的时间单位时才添加
  if (hours > 0) {
    result += `${hours}小时`;
  }

  if (minutes > 0) {
    result += `${minutes}分钟`;
  }

  // 如果没有小时和分钟，或者秒数本身大于0，则显示秒
  // 这样能保证即使总时间是0，也会显示 "0秒"
  if (hours === 0 && minutes === 0 && secs === 0) {
    return '0秒';
  }

  if (secs > 0 || (hours === 0 && minutes === 0)) {
    result += `${secs}秒`;
  }

  return result;
}
const VIDEO_EXTENSIONS = ref(['mp4', 'MP4', 'mov', 'MOV', 'm4v', 'M4V']);
const fileUrl = ref({});
// 详情数据
const studyDataDetail = ref({
  bscLearningCourseDataVoList: [], //课程目录列表
});

const currentNodeKey = ref(''); //树节点的选中的展开的的id
const videoContentRef = ref(null);
const dataDirectoryId = ref(''); // 课程目录id
// 新增：记录上一次的文件类型是否为视频（用于判断切换场景）
// const lastIsVideo = ref(false);
const handleNodeClick = async (node) => {
  // // 1. 先判断是不是子节点（提前拦截非子节点）
  if (node.children) return;
  // 2. 记录当前选中的节点ID（用于取消时回滚）
  const originalSelectedKey = currentNodeKey.value;

  // 3. 初始化暂停信息和确认标识
  let needConfirm = false;
  // let pauseSuccess = true;

  // 4. 校验：当前是否是MP4格式且视频组件已加载
  if (VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext) && videoContentRef.value) {
    // 获取视频播放状态
    const isPlaying = videoContentRef.value.checkVideoPlayState();
    if (isPlaying === 'playing') {
      needConfirm = true;
    }
  }

  // 5. 需要确认暂停时，弹出弹框并等待用户操作
  if (needConfirm) {
    try {
      // 等待用户确认切换章节
      await ElMessageBox.confirm('是否切换章节？切换后将暂停当前视频并保存学习进度', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      });
      // 调用视频组件的播放/暂停切换方法
      videoContentRef.value.handlePause();
      // const pauseInfo = videoContentRef.value.getPlayInfo();
      // await handlePause(pauseInfo);
      // 关键：等待视频暂停+进度保存接口完全完成
      // 先获取视频暂停信息
      // const pauseInfo = videoContentRef.value.getPlayInfo();
      // // 调用异步的handlePause并等待完成
      // await handlePause(pauseInfo);
      //  await getStudyDataDetailFunc();
    } catch (error) {
      // 用户取消操作：回滚选中状态
      currentNodeKey.value = originalSelectedKey;
      if (customTreeRef.value) {
        customTreeRef.value.setCurrentKey(originalSelectedKey);
      }
      stopAutoSaveProgress();
      console.log(error);
      // 终止后续逻辑
      return;
    }
  }
  // 3. 节点切换核心逻辑
  try {
    // 记录切换前后的文件类型（仅用于判断是否需要刷新数据）
    const prevIsVideo = VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext);
    dataDirectoryId.value = node.id || '';
    fileUrl.value = node.coverImgFile || {};
    const currentIsVideo = VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext);

    // 4. 处理文件渲染逻辑（视频/PDF/PPT）
    if (!currentIsVideo) {
      stopAutoSaveProgress();
      showCountdown.value = !node.completeType;
      if (showCountdown.value) {
        countdownValue.value = Date.now() + 3 * 60 * 1000;
      }
      await nextTick();
      OnlyOfficeEditorRef.value?.initDocxConfig({
        model: 'view',
        fileType: fileUrl.value.ext,
        documentType: getDocTypeByExtension(fileUrl.value.ext),
        fileInfo: fileUrl.value,
        title: fileUrl.value?.fileName || '模板',
      });
    } else {
      showCountdown.value = false;
      await nextTick();
      currentTime.value = node.timeConsuming || 0;
    }

    // 5. 更新节点选中状态
    currentNodeKey.value = node.id;
    customTreeRef.value?.setCurrentKey(node.id);

    // ✅ 核心修改：在这里处理数据刷新（视频切非视频时）
    // 场景1：从视频切换到PDF/PPT → 刷新完整数据
    // 场景2：视频内切换章节 → 保持原有逻辑（无需额外处理）
    if (prevIsVideo && !currentIsVideo) {
      await getStudyDataDetailFunc();
    }
  } catch (error) {
    console.error('节点切换失败：', error);
    currentNodeKey.value = originalSelectedKey;
    customTreeRef.value?.setCurrentKey(originalSelectedKey);
    stopAutoSaveProgress();
    ElMessage.error('章节切换失败，请重试');
  }
  // 6. 暂停操作完成后，执行节点切换核心逻辑
  // try {
  //   // 更新节点ID和文件信息
  //   dataDirectoryId.value = node.id || '';
  //   fileUrl.value = node.coverImgFile || {};
  //   // 7. 处理非视频文件的倒计时和OnlyOffice初始化
  //   if (!VIDEO_EXTENSIONS.value.includes(fileUrl.value.ext)) {
  //     // 不是视频 → 停止定时
  //     stopAutoSaveProgress();
  //     // 重置倒计时（未完成状态才显示）
  //     if (!node.completeType) {
  //       showCountdown.value = true;
  //       countdownValue.value = Date.now() + 3 * 60 * 1000;
  //     } else {
  //       showCountdown.value = false;
  //     }

  //     // 等待DOM更新后初始化OnlyOffice
  //     await nextTick();
  //     if (OnlyOfficeEditorRef.value && fileUrl.value.ext) {
  //       OnlyOfficeEditorRef.value.initDocxConfig({
  //         model: 'view',
  //         fileType: fileUrl.value.ext,
  //         documentType: getDocTypeByExtension(fileUrl.value.ext),
  //         fileInfo: fileUrl.value,
  //         title: fileUrl.value?.fileName || '模板',
  //       });
  //     }
  //   } else {
  //     // 视频文件：重置倒计时隐藏
  //     showCountdown.value = false;
  //     // 更新视频播放起始时间
  //     currentTime.value = node.timeConsuming || 0;
  //   }

  //   // 8. 最后更新选中节点（确保UI和数据同步）
  //   currentNodeKey.value = node.id;
  //   if (customTreeRef.value) {
  //     customTreeRef.value.setCurrentKey(node.id);
  //   }
  // } catch (error) {
  //   console.error('节点切换失败：', error);
  //   // 切换失败时回滚
  //   currentNodeKey.value = originalSelectedKey;
  //   if (customTreeRef.value) {
  //     customTreeRef.value.setCurrentKey(originalSelectedKey);
  //   }
  //   stopAutoSaveProgress();
  //   ElMessage.error('章节切换失败，请重试');
  // }
};

// 关闭窗口并且跳到原来的页面
function closeWindow() {
  // historyWork.value = [];
  // basicInfo.value = {};
  let routeUrl = router.resolve({
    path: fromPath.value,
  });
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(routeUrl.href, 'AUTO_STUDY');
  window.close();
}
const fromPath = ref('');
// 新增：控制倒计时容器显示/隐藏的响应式变量，默认显示
const showCountdown = ref(false);

// 新增：倒计时结束的处理函数
const handleCountdownFinish = () => {
  showCountdown.value = false; // 隐藏倒计时容器
  coursesTimeObj.value.timeConsuming = 3 * 60;
  coursesTimeObj.value.videoDuration = 3 * 60;
  coursesTimeFunc();
  // pdf和ppt格式的文件，倒计时结束后在调用coursesTime接口获取耗时接口
  // 2. 手动更新节点完成状态（关键：不刷新列表，只改当前节点）
  updateCurrentNodeStatus();
};
// 新增：手动更新当前节点的完成状态（不刷新整个列表）
const updateCurrentNodeStatus = async () => {
  if (!currentNodeKey.value) return;

  // 通过直接修改 studyDataDetail 数据源触发响应式更新
  updateNodeInDataList(currentNodeKey.value, {
    completeType: true,
    videoProgress: 100,
  });

  // 刷新后端的 testFlag，避免重载 OnlyOffice
  await refreshTestFlag();
};
// 其他课程点击事件
const handleClick = (item) => {
  // 可以在这里添加跳转逻辑，例如：
  // showCountdown.value = true; // 重置倒计时显示
  // countdownValue.value = Date.now() + 3 * 60 * 1000;
  let path = '/autonomyStudy';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('learningCourseId', item?.id || null);
  url.searchParams.append('recordHours', item?.recordHours);
  // url.searchParams.append('fromPath', '/onlineLearning/autoStudy');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'AUTO_STUDY');
};
const currentTime = ref(0);
// 获取课程详情数据
const getStudyDataDetailFunc = async () => {
  if (!learningCourseId.value) {
    return;
  }
  const res = await getStudyDataDetailApi({
    learningCourseId: learningCourseId.value,
    recordHours: recordHours.value,
    identityId: userIdentity.value?.id || '', //用户身份id
  });
  studyDataDetail.value = res.data.data || {};
  if (dataDirectoryId.value) {
    currentNodeKey.value = dataDirectoryId.value || '';
    // dataDirectoryId.value = studyDataDetail.value || '';
    nextTick(() => {
      fileUrl.value = customTreeRef.value.getCurrentNodeData(currentNodeKey.value).coverImgFile;
      currentTime.value = customTreeRef.value.getCurrentNodeData(currentNodeKey.value).timeConsuming;
      // 判断没有完成时候显示倒计时
      if (!customTreeRef.value.getCurrentNodeData(currentNodeKey.value).completeType) {
        showCountdown.value = true; // 重置倒计时显示
        countdownValue.value = Date.now() + 3 * 60 * 1000;
      }
    });
  } else {
    let treeData = studyDataDetail.value.bscLearningCourseDataVoList || [];
    // 无子级节点，且存在文件，默认显示当前目录
    let isParentFile = (treeData[0]?.children || []).length == 0 && treeData[0]?.coverImgFile;
    let defaultNode = isParentFile ? treeData[0] : treeData[0]?.children?.[0];
    currentNodeKey.value = defaultNode?.id || '';
    dataDirectoryId.value = defaultNode?.id || '';
    fileUrl.value = defaultNode?.coverImgFile || '';
    // currentNodeKey.value = studyDataDetail.value.bscLearningCourseDataVoList[0]?.children?.[0]?.id || '';
    // dataDirectoryId.value = studyDataDetail.value.bscLearningCourseDataVoList[0]?.children?.[0]?.id || '';
    // fileUrl.value = studyDataDetail.value.bscLearningCourseDataVoList[0]?.children?.[0]?.coverImgFile || '';
    if (!defaultNode.completeType) {
      showCountdown.value = true; // 重置倒计时显示
      countdownValue.value = Date.now() + 3 * 60 * 1000;
    }
    nextTick(() => {
      currentTime.value = customTreeRef.value.getCurrentNodeData(currentNodeKey.value).timeConsuming;
    });
  }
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
    orgIds: [studyDataDetail.value.orgId],
    type: false, //根据上个页面的带我学习来判断是否是其他课程
    pageNumber: 1,
    pageSize: 9999999,
    courseIdNo: studyDataDetail.value.bscLearningCourse.id,
  });
  othersCourseList.value = res.data.data.rows || [];
};

const learningCourseId = ref(''); //课程id
const recordHours = ref(''); //是否记录学时
// 判断所有章节/文件目录是否已全部学习完成
const isAllCompleted = computed(() => {
  const list = studyDataDetail.value?.bscLearningCourseDataVoList || [];
  if (list.length === 0) return false;

  const checkNodes = (nodes) => {
    for (const node of nodes) {
      if (node.children && node.children.length > 0) {
        if (!checkNodes(node.children)) {
          return false;
        }
      } else {
        // 叶子节点，检查是否完成：completeType 为 true 或者 videoProgress 为 100
        if (node.completeType != true && node.videoProgress != 100) {
          return false;
        }
      }
    }
    return true;
  };

  return checkNodes(list);
});

// 更新 studyDataDetail 中指定节点的属性，确保触发 Vue 3 响应式更新
const updateNodeInDataList = (id, updates) => {
  const findAndModify = (nodes) => {
    for (const node of nodes) {
      if (node.id === id) {
        Object.assign(node, updates);
        return true;
      }
      if (node.children && node.children.length > 0) {
        if (findAndModify(node.children)) {
          return true;
        }
      }
    }
    return false;
  };
  findAndModify(studyDataDetail.value.bscLearningCourseDataVoList || []);
  // 强制重新赋值数组引用，确保 Vue 能检测到深层子节点属性的变化并触发 computed 重新计算
  studyDataDetail.value.bscLearningCourseDataVoList = [...(studyDataDetail.value.bscLearningCourseDataVoList || [])];
};

// 刷新后端的 testFlag 状态以解除测试按钮禁用，同时避免 OnlyOffice 重新加载
const refreshTestFlag = async () => {
  try {
    const res = await getStudyDataDetailApi({
      learningCourseId: learningCourseId.value,
      recordHours: recordHours.value,
      identityId: userIdentity.value?.id || '', //用户身份id
    });
    if (res.data && res.data.data) {
      studyDataDetail.value.testFlag = res.data.data.testFlag;
    }
  } catch (error) {
    console.error('刷新 testFlag 失败:', error);
  }
};

// 个人课程耗时。//当视频状态是以完成的时候不需要调用这个接口 completeType==true
const coursesTimeObj = computed(() => ({
  learningCourseId: learningCourseId.value, //资料配置id
  recordHours: recordHours.value, //判断是否记录学时
  identityId: userIdentity.value?.id || '', //用户身份id
  projectId: userIdentity.value.projectId || '', //项目id
  orgId: userIdentity.value.orgId || '', //机构id
  questionLibraryId: dataDirectoryId.value || '', //章节下标题主键id
  timeConsuming: 0, //课程耗时
  videoDuration: 0, //视频时长
}));
const coursesTimeFunc = async () => {
  // 1. 获取当前选中节点的完整数据
  let currentNode = null;
  if (customTreeRef.value && currentNodeKey.value) {
    currentNode = customTreeRef.value.getCurrentNodeData(currentNodeKey.value);
  }

  // 2. 关键判断：如果节点已完成，直接返回不调用接口
  if (currentNode && (currentNode.completeType == true || currentNode.videoProgress == 100)) {
    // console.log('当前课程已完成，无需调用coursesTimeApi接口');
    return;
  }
  try {
    const res = await coursesTimeApi({
      ...coursesTimeObj.value,
    });
    // 获取当前节点数据，使用响应式更新方法更新数据源
    if (currentNode) {
      if (currentNode.fileType == 0) {
        const updatedProgress = res.data.data || 0;
        updateNodeInDataList(currentNodeKey.value, {
          videoProgress: updatedProgress,
          videoDuration: coursesTimeObj.value.timeConsuming || 0,
          // 如果进度达到了 100%，同步将 completeType 设为 true
          ...(updatedProgress == 100 ? { completeType: true } : {}),
        });

        // 如果进度达到了 100%，刷新后端的 testFlag
        if (updatedProgress == 100) {
          await refreshTestFlag();
        }
      }
    }
  } catch (error) {
    ElMessage.error('上报课程耗时失败：' + error.message);
  }
  // ✅ 核心修改：仅在「视频场景」且无定时器时，才刷新数据
  // PDF/PPT场景会自动跳过这个逻辑，避免刷新导致页码丢失 从视频切换到pdf不会进这个判断
  // if (!progressTimer.value && VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext)) {
  // if ((!progressTimer.value && isCurrentVideo) || (!isCurrentVideo && lastIsVideo.value)) {
  //   // 从视频切换到pdf不会进这个判断
  //   await getStudyDataDetailFunc();
  // } else {
  //   const res = await detailsIndividualApi({
  //     learningCourseId: learningCourseId.value,
  //     recordHours: recordHours.value,
  //     identityId: userIdentity.value?.id || '', //用户身份id
  //   });
  //   const data = res.data.data || {};
  //   studyDataDetail.value.postName = data.postName || '';
  //   studyDataDetail.value.classHour = data.classHour || 0;
  //   studyDataDetail.value.timeConsuming = data.timeConsuming || 0;
  // }
  const res = await detailsIndividualApi({
    learningCourseId: learningCourseId.value,
    recordHours: recordHours.value,
    identityId: userIdentity.value?.id || '', //用户身份id
  });
  const data = res.data.data || {};
  studyDataDetail.value.postName = data.postName || '';
  studyDataDetail.value.classHour = data.classHour || 0;
  studyDataDetail.value.timeConsuming = data.timeConsuming || 0;

  // if (!progressTimer.value) {
  //   await getStudyDataDetailFunc();
  // }
};
const handlePause = async (pauseInfo) => {
  try {
    coursesTimeObj.value.timeConsuming = pauseInfo.currentTime;
    coursesTimeObj.value.videoDuration = pauseInfo.duration;
    // 等待接口调用完成
    await coursesTimeFunc();
    return Promise.resolve();
  } catch (error) {
    ElMessage.error('暂停失败：' + error.message);
    return Promise.reject(error);
  }
};
const progressTimer = ref(null); // 定时器

// 启动 3 秒定时上报（只在视频播放时调用）
function startAutoSaveProgress() {
  // 不是视频直接不启动
  if (!VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext)) return;

  // 先清旧定时器
  if (progressTimer.value) clearInterval(progressTimer.value);

  progressTimer.value = setInterval(() => {
    if (videoContentRef.value) {
      const info = videoContentRef.value.getPlayInfo();
      handlePause(info); // 每3秒调用一次
    }
  }, 3000);
}

// 停止定时上报
function stopAutoSaveProgress() {
  if (progressTimer.value) {
    clearInterval(progressTimer.value);
    progressTimer.value = null;
  }
}
// 视频开始播放时 → 启动定时
const handleVideoPlay = () => {
  if (VIDEO_EXTENSIONS.value.includes(fileUrl.value?.ext)) {
    startAutoSaveProgress();
  }
};
// 视频暂停/结束 → 停止定时
const handleVideoPauseOrEnd = async () => {
  stopAutoSaveProgress();
  const pauseInfo = videoContentRef.value.getPlayInfo();
  // 调用异步的handlePause并等待完成
  await handlePause(pauseInfo);
};

// 课程测试 考试 页面
const smallTestDrawerRef = ref(null);
const courseTest = () => {
  smallTestDrawerRef.value?.openDrawer(studyDataDetail.value.bscLearningCourse);
};
// 组件卸载清理
onUnmounted(() => {
  stopAutoSaveProgress();
});
onMounted(() => {
  // 窗口标识
  window.name = 'AUTO_STUDY';
  const urlParams = new URLSearchParams(window.location.search);
  learningCourseId.value = urlParams.get('learningCourseId');
  recordHours.value = urlParams.get('recordHours');
  getStudyDataDetailFunc();
});
</script>

<style lang="scss" scoped>
// :deep(.el-tree-node:focus > .el-tree-node__content > .custom-tree-node > span) {
//   color: #2289f7;
// }
.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  width: 94%; /* 确保容器宽度100% */
}
.tree-node-text {
  display: inline-block;
  width: 100%;
  white-space: nowrap; /* 禁止换行 */
  overflow: hidden; /* 超出隐藏 */
  text-overflow: ellipsis; /* 超出显示省略号 */
  max-width: 100%; /* 最大宽度100% */
}
</style>
