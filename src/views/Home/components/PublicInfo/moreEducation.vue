<template>
  <div class="moreEducation">
    <!-- 更多教育视频-dialog -->
    <el-dialog
      modal-class="diaMask"
      style="padding: 0px"
      v-model="dialogVisible"
      destroy-on-close
      :append-to-body="false"
      width="800"
      @close="dialogClosed"
      :lock-scroll="false">
      <div class="moreEducation_content">
        <div class="closeIcon" @click="dialogClosed">
          <img src="@/assets/icons/closeIcon.svg?url" alt="" />
        </div>
        <div class="dialogTitle">教育视频</div>
        <div class="searchBox">
          <el-input
            clearable
            @input="inputFn"
            class="!w-80 !h-8 !rounded-10 search-input"
            v-model="keyWord"
            style="width: 240px"
            placeholder="请输入"
            :prefix-icon="Search" />
        </div>
        <el-scrollbar height="445px">
          <div class="videoList" v-if="videoList.length">
            <div class="videoCard" v-for="(item, index) in videoList" :key="index">
              <div class="videoCard_video" style="position: relative">
                <div class="PlayBtn" @click="playVideo(item?.fileUrl)">
                  <img :src="PlayBtn" alt="" />
                </div>
                <el-image class="img" :src="defile(item?.fileUrl || '') + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
              </div>
              <div class="videoCard_desc" v-html="item.name"></div>
              <div class="videoCard_bottom">
                <div class="date">{{ item.createTime }}</div>
                <el-tooltip
                  v-if="item.reproductionStatement"
                  class="box-item"
                  effect="dark"
                  :content="item.reproductionStatement"
                  placement="top-start">
                  <div class="statement">声明</div>
                </el-tooltip>
              </div>
            </div>
          </div>
          <div class="emptyBox" v-else>
            <el-empty :image-size="160" description="暂无数据" />
          </div>
        </el-scrollbar>
      </div>
      <div style="display: flex; justify-content: center; align-items: center; margin-top: 15px" class="footerBtn">
        <el-button plain type="primary" @click="checkAllVideos">查看全部</el-button>
      </div>
    </el-dialog>
    <!-- 播放视频 -->
    <PlayVideoComponent ref="PlayVideoComponentRef" />
  </div>
</template>
<script setup>
import { inject, ref } from 'vue';
import { Search } from '@element-plus/icons-vue';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
import PlayBtn from '@/assets/images/VideoPlay.png';

import { searchHomeVideoListService } from '@/data/OperationManage/dataManage';
import { defile } from '@/utils/jsencrypt';
const PlayVideoComponentRef = ref(null);
const dialogVisible = ref(false);
const keyWord = ref('');
// 关键字模糊查询
const inputFn = debounceFn(getEducationVideos, 800);
function showDialog() {
  dialogVisible.value = true;
  updateScrollStatus(false);
  getEducationVideos();
}
// 更新首页快捷查询滚动状态
const updateScrollStatus = inject('updateScrollStatus');
const videoList = ref([]);
// 获取教育视频-前一百条
function getEducationVideos() {
  searchHomeVideoListService({ flag: 1, name: keyWord.value, countNum: 100 }).then((res) => {
    let str = `<span class='c-[#ff4385]' >` + keyWord.value + '</span>';
    let arr = res.data || [];
    videoList.value = arr.map((item) => {
      if (keyWord.value) {
        item.name = item.name.replace(keyWord.value, str);
      }
      return item;
    });
  });
}
function playVideo(url) {
  PlayVideoComponentRef.value.showDialog(url);
}
// 查看全部教育视频
function checkAllVideos() {
  let path = '/homeEducationVideos';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 打开教育视频窗口
  window.open(url.href, 'EDUCATION_VIDEO');
}
// 弹窗关闭
function dialogClosed() {
  updateScrollStatus(true);
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>

<style scoped lang="scss">
:deep(.el-overlay) {
  /* 半透明背景 */
  background: rgba(0, 0, 0, 0.5);

  /* 毛玻璃核心 - 背景模糊 */
  backdrop-filter: blur(10px); /* 可以调整数值以改变模糊程度 */
}
:deep(.el-dialog__header) {
  display: none;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.moreEducation {
  &_content {
    .closeIcon {
      position: absolute;
      right: 10px;
      top: 10px;
      cursor: pointer;
      img {
        width: 20px;
        height: 20px;
      }
    }
    .dialogTitle {
      // height: 30px;
      display: flex;
      align-items: center;
      font-size: 16px;
      position: absolute;
      top: 15px;
    }
    .searchBox {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 6px;
      margin-bottom: 10px;
    }
    .emptyBox {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .videoList {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      padding: 0 12px;
      .videoCard {
        background-color: #f3f5f6;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 5px;
        // padding: 10px;
        border-radius: 4px;
        width: 23.5%;
        .PlayBtn {
          position: absolute;
          z-index: 200;
          left: 40%;
          top: 33%;
          cursor: pointer;
          img {
            width: 30px;
            height: 30px;
          }
        }
        .img {
          width: 100%;
          height: 100px;
          border-radius: 4px 4px 0 0;
        }
        &_desc {
          padding: 0 10px;
          white-space: nowrap; /* 禁止换行 */
          overflow: hidden; /* 隐藏溢出内容 */
          text-overflow: ellipsis; /* 超出部分用 ... 表示 */
        }
        &_bottom {
          padding: 0 10px;
          padding-bottom: 10px;
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          .date {
            color: #a4a5c0;
          }
          .statement {
            color: #2d98ff;
            cursor: pointer;
          }
        }
      }
    }
    .footerBtn {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
