<template>
  <div class="h-full">
    <div class="bg-[#ffffff] rounded-4 w-full h-full relative overflow-hidden cursor-pointer" @click="showDialog">
      <div class="bg-[#F69F63] h-30% c-[#ffffff] flex justify-center items-center">记事本</div>
      <div class="flex justify-center items-center text-13 h-70%">{{ notepadCount }}</div>
    </div>
    <!-- 记事本-dialog -->
    <el-dialog
      class="jd-custom-dialogPaddingBot"
      footer-class="jd-custom-dialog-footer"
      body-class="jd-custom-dialogBody"
      style="padding: 0px"
      v-model="postVisible"
      :show-close="false"
      destroy-on-close
      :append-to-body="true"
      width="900"
      title=""
      @close="dialogClosed"
      :lock-scroll="false">
      <div class="morePublicInfo_content flex h-500px">
        <div class="w-270px border-r">
          <div class="h-50px text-center flex items-center justify-center font-bold text-18px">记事本</div>
          <inputSearch inputWidth="100%" class="search-input mb-2 p-2" hintText="请输入" @search-input="supervisionTreeFunc"></inputSearch>
          <div class="h-[360px] overflow-auto overflow-y-auto overflow-x-hidden">
            <el-empty v-if="notepadList.length === 0" description="暂无数据" />
            <transition-group name="slide-fade" tag="div" class="notepad-list">
              <div
                @click="notepadFunc(index, item)"
                class="h-60px p-2 cursor-pointer cssBorder"
                :class="{ selectCss: item.id === activeIndex }"
                v-for="(item, index) in notepadList"
                :key="item.createTime">
                <el-tooltip class="box-item" effect="dark" :content="item.titleTextValue || '-'" placement="top-start">
                  <p class="takingText" v-html="item.title || '-'"></p>
                </el-tooltip>

                <div class="flex justify-between items-center">
                  <p>{{ dayjs(item.createTime).format('YYYY-MM-DD HH:mm') }}</p>
                  <el-icon color="red" class="deleteIcon" @click.stop="deleteItem(index, item)"><Delete /></el-icon>
                </div>
              </div>
            </transition-group>
          </div>
          <div class="flex justify-end pr-4">
            <el-button size="small" circle @click="addNotepad" class="cursor-pointer" :loading="addLoading">
              <template #icon>
                <el-icon size="28" color="#409eff" class="cursor-pointer">
                  <CirclePlusFilled />
                </el-icon>
              </template>
            </el-button>
          </div>
        </div>
        <div>
          <div class="h-50px border-b w-[630px] flex justify-between items-center pr-20px">
            <div class="w-500px">
              <el-input
                @input="handleInput"
                v-if="notepadList.length !== 0"
                class="no-border"
                v-model="notepadObj.title"
                style="width: 500px"
                maxlength="100"
                placeholder="请输入标题" />
            </div>

            <div class="cursor-pointer" @click="dialogClosed">
              <el-icon><Close /></el-icon>
            </div>
          </div>
          <div class="h-420px" v-if="notepadList.length !== 0">
            <el-input
              @input="handleInput"
              v-if="notepadList.length !== 0"
              class="no-border"
              type="textarea"
              v-model="notepadObj.content"
              style="height: 420px"
              maxlength="3000"
              placeholder="1.请输入内容" />
            <div class="flex justify-between">
              <div class="flex pl-20px">
                <p>最后编辑：{{ dayjs(notepadObj.updateTime ?? notepadObj.createTime).format('YYYY-MM-DD HH:mm:ss') }}</p>
                ，
                <p>创建：{{ dayjs(notepadObj.createTime).format('YYYY-MM-DD HH:mm:ss') }}</p>
              </div>
              <div class="pr-20px">
                <transition name="fade">
                  <p v-if="saveStatus == 1" class="flex items-center">
                    <el-icon color="#67c23a"><SuccessFilled /></el-icon> <span class="pl-1">保存成功</span>
                  </p>
                  <p v-else-if="saveStatus == 0">保存中...</p>
                </transition>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { userNotepadAdd, userNotepadList, userNotepadDetail, userNotepadUpdate, userNotepadDel, queryNotepadCount } from '@/data/Home/NotepadLoading';
import inputSearch from '@/components/biz/inputSearch.vue';
import { ref, inject, onMounted, onUnmounted } from 'vue';
import dayjs from 'dayjs';
import { useRoute } from 'vue-router';
import { Close, Delete, CirclePlusFilled, SuccessFilled } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const route = useRoute();
const { userAccount } = storeToRefs(useUserStore());
const saveStatus = ref(null); // 保存状态0：保存中 1：保存成功
const addLoading = ref(false);
const notepadObj = ref({
  accountId: userAccount.value?.id,
  title: '',
  content: '',
});

const activeIndex = ref(0);

const notepadList = ref([]);

const isUserClick = ref(false); //判断是不是 如果是用户主动点击，先保存当前内容
const notepadFunc = (index, item) => {
  if (isUserClick.value) {
    submitNotepad(); // 调用提交方法
  }
  activeIndex.value = item.id;
  // 详情
  notepadDetailFunc(item.id);
};

const postVisible = ref(false);
// 更新首页快捷查询滚动状态
const updateScrollStatus = ref(null);
if (route.path === '/') {
  postVisible.value = false;
  // 更新首页快捷查询滚动状态
  updateScrollStatus.value = inject('updateScrollStatus');
}

//打开弹框
async function showDialog() {
  postVisible.value = true;
  if (updateScrollStatus.value) updateScrollStatus.value(false);
  await userNotepadListFunc();
  activeIndex.value = notepadList.value?.[0]?.id;
  // 详情
  await notepadDetailFunc(notepadList.value?.[0]?.id);
}

// 列表
const titleText = ref('');
const userNotepadListFunc = async ({ loadDetail = true } = {}) => {
  await userNotepadList({ accountId: userAccount.value?.id, title: titleText.value }).then((res) => {
    // notepadList.value = res.data;
    let str = `<span class='c-[#ff4385]' >` + titleText.value + '</span>';
    let arr = res.data || [];
    if (titleText.value) {
      notepadList.value = arr.map((item) => {
        if (titleText.value) {
          item.titleTextValue = item.title;
          item.title = item.title.replace(titleText.value, str);
        }
        return item;
      });
    } else {
      notepadList.value = arr.map((item) => {
        item.titleTextValue = item.title;
        return item;
      });
    }

    // 判断的是新增后调用的列表
    if (saveStatus.value == null) {
      activeIndex.value = notepadList.value?.[0]?.id;
    }
    if (loadDetail && notepadList.value.length > 0 && activeIndex.value !== 0) {
      const activeItem = notepadList.value.find((item) => item.id === activeIndex.value) || notepadList.value[0];
      activeIndex.value = activeItem.id;
      notepadDetailFunc(activeItem.id);
    }
  });
};
const notepadDetailFunc = async (id) => {
  if (!id) return;
  await userNotepadDetail(id).then((res) => {
    notepadObj.value.id = res.data.id;
    notepadObj.value.title = res.data.title;
    notepadObj.value.content = res.data.content;
    notepadObj.value.createTime = res.data.createTime;
    notepadObj.value.updateTime = res.data.updateTime;
  });
};

const supervisionTreeFunc = (val) => {
  titleText.value = val;
  userNotepadListFunc();
};

// 删除记事本条目（改进版）
const deleteItem = async (index, item) => {
  ElMessageBox.confirm('确定要删除这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    notepadList.value.splice(index, 1);
    await userNotepadDel(item.id).then(async (res) => {
      if (res.code === 200) {
        ElMessage({
          message: res.msg,
          type: 'success',
        });
      }
      await userNotepadListFunc();
    });
  });
};
const addTimer = ref(null); // 保存 addNotepad 中的定时器 ID
// 添加
const addNotepad = () => {
  let obj = {
    accountId: userAccount.value?.id,
    title: '请输入标题',
    content: '',
    updateTime: dayjs().valueOf(),
    createTime: dayjs().valueOf(),
  };

  // 调用接口
  addTimer.value = setTimeout(async () => {
    addLoading.value = true;
    const addRes = await userNotepadAdd(obj);
    addLoading.value = false;
    await userNotepadListFunc({ loadDetail: false });

    const addedId = addRes?.data?.id || addRes?.id;
    const activeItem = (addedId ? notepadList.value.find((item) => item.id === addedId) : null) || notepadList.value[0];
    if (activeItem?.id) {
      activeIndex.value = activeItem.id;
      await notepadDetailFunc(activeItem.id);
    }
  }, 300); // 与动画时长一致
};
// 修改
// 定义计时器变量
const inputTimer = ref(null);

// 处理输入事件
const handleInput = () => {
  isUserClick.value = true;
  // 清除之前的计时器
  if (inputTimer.value) {
    clearTimeout(inputTimer.value);
  }

  // 设置新的计时器，3秒后执行提交操作
  inputTimer.value = setTimeout(() => {
    submitNotepad(); // 调用提交方法
  }, 3000); // 3000毫秒 = 3秒
};
const saveStatusTimer = ref(null);
// 提交记事本内容
const submitNotepad = () => {
  if (!notepadObj.value?.id) return;
  saveStatus.value = 0;
  const params = { ...notepadObj.value };
  // 这里添加实际的提交逻辑
  userNotepadUpdate(params).then(() => {
    saveStatus.value = 1;
    isUserClick.value = false;
    const currentItem = notepadList.value.find((item) => item.id === params.id);
    if (currentItem) {
      currentItem.title = params.title;
      currentItem.titleTextValue = params.title;
      currentItem.content = params.content;
      currentItem.updateTime = dayjs().valueOf();
    }
    saveStatusTimer.value = setTimeout(() => {
      saveStatus.value = null;
    }, 2000);
  });
  // 如果需要在提交后重置计时器
  if (inputTimer.value) {
    clearTimeout(inputTimer.value);
    inputTimer.value = null;
  }
};

// 弹窗关闭
function dialogClosed() {
  if (updateScrollStatus.value) updateScrollStatus.value(true);
  // 重置计时器
  if (inputTimer.value) {
    clearTimeout(inputTimer.value);
    inputTimer.value = null;
  }
  notepadCountFunc();
  postVisible.value = false;
  titleText.value = '';
}
const notepadCount = ref(0);
const notepadCountFunc = () => {
  if (userAccount.value?.id) {
    queryNotepadCount(userAccount.value?.id).then((res) => {
      notepadCount.value = res.data;
    });
  }
};
onMounted(async () => {
  // 监听关闭事件
  notepadCountFunc();
  // postVisible.value = false;
});
onUnmounted(() => {
  if (saveStatusTimer.value) {
    clearTimeout(saveStatusTimer.value);
    saveStatusTimer.value = null;
  }
  if (addTimer.value) {
    clearTimeout(addTimer.value);
    addTimer.value = null;
  }
});

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.el-dialog__header) {
  display: none;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.el-overlay) {
  /* 半透明背景 */
  background: rgba(0, 0, 0, 0.5);

  /* 毛玻璃核心 - 背景模糊 */
  backdrop-filter: blur(10px); /* 可以调整数值以改变模糊程度 */
}

// 去除输入框的边框
:deep(.no-border .el-input__wrapper) {
  box-shadow: none !important;
  // border-bottom: 1px solid black;
  border-radius: 0;
}
:deep(.el-input.is-disabled .el-input__wrapper) {
  background-color: transparent;
}
:deep(.no-border .el-textarea__inner) {
  background-color: transparent;
  min-height: 100% !important;
  box-shadow: none !important;
  resize: none;
}
.morePublicInfo_content {
  width: 100%;
  box-sizing: border-box;
}
.cssBorder {
  width: 100%;

  border-left: 5px solid transparent;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease; // 添加过渡效果
  position: relative; // 新增，用于定位动画
}
.selectCss {
  background-color: #f8f8f8;
  border-left-color: #409eff; /* 选中时改变边框颜色 */
  > p:first-child {
    color: #409eff;
  }
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}
.cssBorder:hover {
  > p:first-child {
    color: #409eff;
  }

  .deleteIcon {
    transform: scale(1); //显示
  }
}
.deleteIcon {
  transform: scale(0); //隐藏
  transition: 0.2s ease-out;
}

/* 改进版：完整的删除动画效果 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}
/* 进入动画：从右向左滑动进入 */
.slide-fade-enter-from {
  transform: translateX(100%); /* 初始位置在右侧100% */
  opacity: 0;
}
.slide-fade-enter-to {
  transform: translateX(0); /* 最终位置在正常位置 */
  opacity: 1;
}
/* 离开动画：从左向右滑动离开（与原效果一致） */
.slide-fade-leave-from {
  transform: translateX(0);
  opacity: 1;
}
.slide-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

/* 防止删除时其他元素跳动 */
.slide-fade-move {
  transition: transform 0.3s ease;
}
.notepad-list {
  min-width: 100%;
  display: flex;
  flex-direction: column;
}

/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 1s ease-in-out;
}
.fade-enter-from {
  opacity: 0;
}
.fade-enter-to {
  opacity: 1;
}
.fade-leave-from {
  opacity: 1;
}
.fade-leave-to {
  opacity: 0;
}
.takingText {
  white-space: nowrap; /* 强制文本在一行内显示 */
  overflow: hidden; /* 超出容器的部分隐藏 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */
  max-width: 100%; /* 最大宽度为容器宽度 */
}
</style>
