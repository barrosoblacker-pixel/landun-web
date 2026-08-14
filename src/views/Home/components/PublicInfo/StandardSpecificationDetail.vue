<template>
  <div class="standardSpecification">
    <!-- 标准规范 -->
    <div class="standardSpecification_header" style="position: relative">
      <AppLayoutHeader :customRouter="true" @iconCallback="logoClick" :showOther="false" headerTitle="" />
    </div>
    <div class="standardSpecification_bottom">
      <div class="contentBox">
        <div class="leftBox">
          <div class="leftBox_top">
            <el-input
              clearable
              @input="inputFn"
              class="!w-80 !h-8 !rounded-10 search-input"
              v-model="keyWord"
              style="width: 240px"
              placeholder="请输入"
              :prefix-icon="Search" />
          </div>
          <el-scrollbar height="82vh">
            <div class="leftBox_content" v-if="dataList.length">
              <div class="infoRow flex" @click="fileClick(item, index)" v-for="(item, index) in dataList" :key="index">
                <div class="infoRow_left">
                  <div :class="index < 2 || index == 2 ? labelClass[index] : 'label'">{{ index + 1 }}</div>
                  <div :class="{ value: true, active: index == activeIndex }" v-html="item?.name || '-'"></div>
                </div>
                <div class="infoRow_right">{{ item?.count }}</div>
              </div>
            </div>
            <div class="leftBox_content" v-else>
              <el-empty :image-size="120" description="暂无数据" />
            </div>
          </el-scrollbar>
        </div>
        <div v-if="curFileInfo.id" class="rightBox">
          <div class="rightBox_top">
            <div class="text-5 fw600" v-html="curFileInfo?.name || '-'"></div>
            <div class="color-[#b7b6b7]">
              <span class="mr-30px">浏览量：{{ curFileInfo?.count || 0 }}</span>
              <span>发布日期：{{ curFileInfo?.releaseDate?.split(' ')[0] || '-' }}</span>
            </div>
          </div>
          <el-scrollbar height="76vh">
            <div class="rightBox_content" v-html="curFileInfo?.content || '-'"></div>
            <div class="footerBox" v-if="curFileInfo.reproductionStatement">
              <div class="label">声明：</div>
              <div class="value">{{ curFileInfo.reproductionStatement || '-' }}</div>
            </div>
          </el-scrollbar>
        </div>
        <div class="rightBox" v-else>
          <el-empty :image-size="160" style="margin-top: 40px" description="暂无内容" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';
import { Search } from '@element-plus/icons-vue';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import { router } from '@/router';
import { searchDataInfoBySort, searchDataInfoDetailService } from '@/data/OperationManage/dataManage';
import { highlightKeywordInHtmlString } from './tool';

let labelClass = ['first', 'second', 'third'];
const activeIndex = ref(0);
const keyWord = ref('');
let curFileId = ref(null);
const dataList = ref([]);
const curFileInfo = ref({});
// 文件点击
function fileClick(item, index) {
  getFileDetail(item.id);
  activeIndex.value = index;
}
function getFileDetail(id) {
  if (id) {
    searchDataInfoDetailService(id, 'INDEX_STANDARD').then((res) => {
      curFileInfo.value = res.data || {};
      if (keyWord.value) {
        let str = `<span class='c-[#ff4385]' >` + keyWord.value + '</span>';
        curFileInfo.value.name = curFileInfo.value.name.replace(keyWord.value, str);
        curFileInfo.value.content = highlightKeywordInHtmlString(curFileInfo.value.content, keyWord.value);
      }
    });
  } else {
    curFileInfo.value = {};
  }
}
const inputFn = debounceFn(searchFile, 800);
function searchFile() {
  searchDataInfoBySort({ flag: 0, dataType: 'INDEX_STANDARD', name: keyWord.value }).then((res) => {
    let str = `<span class='c-[#ff4385]' >` + keyWord.value + '</span>';
    let arr = res.data || [];
    dataList.value = arr.map((item) => {
      if (keyWord.value) {
        item.name = item.name.replace(keyWord.value, str);
      }
      return { ...item };
    });
    //
    if (curFileId.value) {
      // 匹配文章id
      let index = dataList.value.findIndex((item) => item.id == curFileId.value);
      activeIndex.value = index || 0;
      curFileId.value = null;
    } else {
      activeIndex.value = 0;
    }
    getFileDetail(dataList.value[activeIndex.value]?.id);
  });
}
// logo点击
function logoClick() {
  let routeUrl = router.resolve({
    path: '/',
  });
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(routeUrl.href, 'LANDUN_SYSTEM');
  //   保存完成后关闭编制窗口
  window.close();
}
onMounted(() => {
  //定义当前窗口名称（标准规范）-且获取路径参数
  window.name = 'INDEX_STANDARD';
  const urlParams = new URLSearchParams(window.location.search);
  curFileId.value = urlParams.get('curId');
  searchFile(curFileId.value);
});
</script>
<style scoped lang="scss">
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.standardSpecification {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  &_bottom {
    display: flex;
    flex: 1;
    background-color: #fbfbfb;
    width: 100%;
    justify-content: center;
    padding: 20px;
    .contentBox {
      width: 88%;
      display: flex;
      gap: 100px;
      .leftBox {
        background-color: #ffffff;
        width: 24%;
        height: 100%;
        border-radius: 10px;
        padding: 14px;
        &_top {
          display: flex;
          justify-content: center;
          margin-bottom: 10px;
        }
        &_content {
          display: flex;
          flex-direction: column;
          gap: 15px;
          padding: 12px;
          .infoRow {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: #fbfbfb;
            padding: 15px;
            border-radius: 4px;
            cursor: pointer;
            &_left {
              display: flex;
              flex-wrap: wrap;
              width: 90%;
              gap: 10px;
              align-items: center;
              .label {
                width: 22px;
                height: 22px;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: #f2f2f2;
                border-radius: 4px;
              }
              .first {
                background-color: #ff5c5c;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .second {
                background-color: #ff6d46;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .third {
                background-color: #ffa06a;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .value {
                flex: 1;
              }
              .value:hover {
                color: #5594ff;
              }
              .active {
                color: #5594ff;
              }
            }
          }
        }
      }
      .rightBox {
        flex: 1;
        background-color: #ffffff;
        border-radius: 10px;
        padding: 14px 24px;
        display: flex;
        flex-direction: column;
        gap: 15px;
        &_top {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        &_content {
          flex: 1;
          line-height: 1.6;
          padding: 0 15px;
        }
        .footerBox {
          display: flex;
          margin-top: 10px;
          .value {
            flex: 1;
          }
          align-items: center;
          color: #b7b6b7;
        }
      }
    }
  }
}
</style>
