<template>
  <div class="publicInfo">
    <!-- 公共信息 -->
    <div class="publicInfo_top pt-5!">
      <div class="publicInfo_top_left">
        <div @click="tabClick(item)" :class="{ tabItem: true, active: item.value == activeTab }" v-for="item in tabList" :key="item">
          {{ item.label }}
        </div>
      </div>
      <div><el-button text type="primary" @click="showMoreDialog">更多</el-button></div>
    </div>
    <el-scrollbar height="340px">
      <div class="publicInfo_content" v-if="dataMap[activeTab]?.length">
        <div @click="fileRowClick(item)" v-for="(item, index) in dataMap[activeTab]" :key="index" class="publicInfo_content_row">
          <div class="fileName">
            {{ item.name || '-' }}
          </div>
          <div class="date">{{ item.releaseDate?.split(' ')[0] || '-' }}</div>
        </div>
      </div>
      <div class="publicInfo_content" v-else><el-empty :image-size="120" description="暂无数据" /></div>
    </el-scrollbar>
    <!-- 更多公共信息-项目动态等 -->
    <morePublicInfo ref="morePublicInfoRef" />
  </div>
</template>
<script setup>
import { ref } from 'vue';
import morePublicInfo from './morePublicInfo.vue';
import { PUBLIC_TAB } from '../constants';
import { storeToRefs } from 'pinia';
import { handlePreview } from '@/utils/file';
import { useUserStore } from '@/store/userStore';
import { searchDataInfoBySort, searchDataInfoDetailService } from '@/data/OperationManage/dataManage';
// import { router } from '@/router';
const { userIdentity } = storeToRefs(useUserStore());
const morePublicInfoRef = ref(null);
// 查看更多--公共信息
function showMoreDialog() {
  morePublicInfoRef.value.showDialog(activeTab.value);
}
const activeTab = ref('INDEX_LAW');
// tab-click
function tabClick(item) {
  activeTab.value = item.value;
  getPublicInfo();
}
// 数据列表映射
let dataMap = ref({
  INDEX_LAW: [],
  INDEX_INDUSTRY: [],
  INDEX_STANDARD: [],
});
let routerMap = {
  INDEX_LAW: 'lawsAndRegulationsDetails',
  INDEX_INDUSTRY: 'industryNewsDetails',
  INDEX_STANDARD: 'standardSpecificationDetails',
};
const tabList = ref([]);
// 获取公共信息
function getPublicInfo() {
  createTabList();
  searchDataInfoBySort({ flag: 1, dataType: activeTab.value, countNum: 20 }).then((res) => {
    dataMap.value[activeTab.value] = res.data || [];
  });
}
getPublicInfo();

function createTabList() {
  if (userIdentity?.value?.id) {
    tabList.value = PUBLIC_TAB;
  } else {
    tabList.value = PUBLIC_TAB.filter((item) => item.value != 'INDEX_STANDARD');
  }
}
function fileRowClick(item) {
  if (activeTab.value == 'INDEX_STANDARD') {
    if (item?.file && item?.file[0]?.filePath) {
      searchDataInfoDetailService(item?.id, 'INDEX_STANDARD').then(() => {
        handlePreview(item.file[0]?.filePath);
      });
    }
  } else {
    let path = '/' + routerMap[activeTab.value];
    // 创建一个新的URL对象，指定目标路由
    const url = new URL(path, window.location.origin);
    // 携带窗口参数
    url.searchParams.append('curId', item?.id || null);
    // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
    window.open(url.href, activeTab.value);
  }
}
</script>
<style lang="scss" scoped>
.publicInfo {
  padding: 0 12px 12px 12px;
  &_top {
    display: flex;
    justify-content: space-between;
    padding: 10px;
    align-items: center;
    cursor: pointer;
    &_left {
      display: flex;
      gap: 10px;
      color: #7d7d7d;
      font-weight: 500;
      .tabItem {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 4px 8px;
        box-sizing: border-box;
      }
      .active {
        color: #373737;
        background-color: #e5e5e7;
        border-radius: 6px;
      }
    }
  }
  // 内容区
  &_content {
    display: flex;
    flex-direction: column;
    gap: 10px;
    box-sizing: border-box;
    &_row {
      background-color: rgba(237, 239, 241, 0.5);
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      .fileName {
        max-width: 300px; /* 设置一个具体的宽度 */
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
    &_row:hover {
      .fileName {
        max-width: 300px; /* 设置一个具体的宽度 */
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        color: #54acfc;
      }
    }
  }
}
</style>
