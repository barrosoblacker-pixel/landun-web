<template>
  <div class="educationVideoCard">
    <!-- 公共首页教育视频 -->
    <div class="educationVideoCard_top pt-5 mb-2">
      <div>教育视频</div>
      <div><el-button text type="primary" @click="showMoreDialog">更多</el-button></div>
    </div>
    <el-carousel :interval="5000" height="180px" direction="vertical" indicator-position="none" v-if="videoList.length">
      <el-carousel-item v-for="item in videoList" :key="item.id">
        <div class="educationVideoCard_content" style="position: relative">
          <div class="PlayBtn" @click="playVideo(item.fileUrl)" style="position: absolute; z-index: 200; left: 45%; top: 38%; cursor: pointer">
            <img :src="PlayBtn" alt="" />
          </div>
          <el-image class="img" :src="defile(item?.fileUrl || '') + '?x-oss-process=video/snapshot,t_1000,m_fast'" />
        </div>
      </el-carousel-item>
    </el-carousel>
    <div class="m-t[-20px]" v-else>
      <el-empty :image-size="90" description="暂无视频" />
    </div>
    <!-- 视频播放 -->
    <PlayVideoComponent ref="PlayVideoComponentRef" />
    <!-- 更多教育视频 -->
    <moreEducation ref="moreEducationRef" />
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import PlayBtn from '@/assets/images/VideoPlay.png';
import moreEducation from './PublicInfo/moreEducation.vue';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
import { searchHomeVideoListService } from '@/data/OperationManage/dataManage';
import { defile } from '@/utils/jsencrypt';
const PlayVideoComponentRef = ref(null);
const moreEducationRef = ref(null);
const videoList = ref([]);
// 视频播放
function playVideo(url) {
  PlayVideoComponentRef.value.showDialog(url);
}
// 获取教育视频
function getVideoList() {
  searchHomeVideoListService({ flag: 1, countNum: 20 }).then((res) => {
    videoList.value = res?.data || [];
  });
}
function showMoreDialog() {
  moreEducationRef.value.showDialog();
}
onMounted(() => {
  getVideoList();
});
</script>
<style scoped lang="scss">
.educationVideoCard {
  padding: 0 12px 12px 12px;
  display: flex;
  flex-direction: column;
  &_top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 40px;
    font-size: 14px;
  }
  &_content {
    flex: 1;
    .img {
      width: 100%;
      height: 170px;
      border-radius: 10px;
    }
  }
}
</style>
