<template>
  <div class="morePublicInfo">
    <!-- 更多公共信息-dialog -->
    <el-dialog
      style="padding: 0px"
      class="no-header-dialog"
      v-model="dialogVisible"
      destroy-on-close
      :append-to-body="false"
      width="800"
      @close="dialogClosed"
      :lock-scroll="false">
      <div class="morePublicInfo_content">
        <div class="closeIcon" @click="dialogClosed">
          <img src="@/assets/icons/closeIcon.svg?url" alt="" />
        </div>
        <div class="leftBox">
          <div @click="tabClick(item)" :class="{ leftBox_row: true, active: activeTab == item.value }" v-for="item in PUBLIC_TAB" :key="item">
            {{ item.label }}
          </div>
        </div>
        <div class="rightBox">
          <div class="rightBox_top">
            <el-input
              clearable
              @input="inputFn"
              class="!w-80 !h-8 !rounded-10 search-input"
              v-model="keyWord"
              style="width: 240px"
              placeholder="请输入"
              :prefix-icon="Search" />
          </div>
          <el-scrollbar height="45vh">
            <div class="rightBox_content" v-if="dataMap[activeTab]?.length">
              <div class="infoRow flex" v-for="(item, index) in dataMap[activeTab]" :key="index" @click="fileRowClick(item)">
                <div class="infoRow_left">
                  <div :class="index < 2 || index == 2 ? labelClass[index] : 'label'">{{ index + 1 }}</div>
                  <div class="value" v-html="item.name || '-'"></div>
                </div>
                <div class="infoRow_right">{{ item.count || 0 }}</div>
              </div>
            </div>
            <div class="rightBox_content" v-else>
              <el-empty :image-size="120" description="暂无数据" />
            </div>
          </el-scrollbar>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { handlePreview } from '@/utils/file';
import { Search } from '@element-plus/icons-vue';
import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import { PUBLIC_TAB } from '../constants';
import { searchDataInfoBySort, searchDataInfoDetailService } from '@/data/OperationManage/dataManage';
const dialogVisible = ref(false);
let labelClass = ['first', 'second', 'third'];
const keyWord = ref('');
// 关键字模糊查询
const inputFn = debounceFn(getPublicInfo, 800);
let activeTab = ref('INDEX_LAW');
// 更新首页快捷查询滚动状态
const updateScrollStatus = inject('updateScrollStatus');
function showDialog(tab) {
  dialogVisible.value = true;
  updateScrollStatus(false);
  activeTab.value = tab;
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
// 获取公共信息
function getPublicInfo() {
  searchDataInfoBySort({ flag: 0, dataType: activeTab.value, name: keyWord.value, countNum: 100 }).then((res) => {
    let str = `<span class='c-[#ff4385]' >` + keyWord.value + '</span>';
    let arr = res.data || [];
    dataMap.value[activeTab.value] = arr.map((item) => {
      if (keyWord.value) {
        item.name = item.name.replace(keyWord.value, str);
      }
      return item;
    });
  });
}
function tabClick(item) {
  keyWord.value = '';
  activeTab.value = item.value;
  getPublicInfo();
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
:deep(.el-overlay .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding: 0 !important;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.el-dialog__header) {
  display: none;
}
:deep(.el-overlay) {
  /* 半透明背景 */
  background: rgba(0, 0, 0, 0.5);

  /* 毛玻璃核心 - 背景模糊 */
  backdrop-filter: blur(10px); /* 可以调整数值以改变模糊程度 */
}
.morePublicInfo {
  &_content {
    display: flex;
    .closeIcon {
      position: absolute;
      right: 10px;
      top: 18px;
      cursor: pointer;
      img {
        width: 20px;
        height: 20px;
      }
    }
    .leftBox {
      width: 20%;
      display: flex;
      flex-direction: column;
      border-right: 1px solid #e2e6ec;
      padding: 15px;
      height: 480px;
      gap: 8px;
      &_row {
        padding: 6px 10px;
        cursor: pointer;
      }
      .active {
        background-color: #ebf3ff;
        color: #5594ff;
        border-radius: 6px;
      }
    }
    .rightBox {
      flex: 1;
      // padding: 10px;
      padding-right: 10px;
      &_top {
        padding-top: 15px;
        display: flex;
        justify-content: center;
        margin-bottom: 15px;
      }
      &_content {
        display: flex;

        flex-direction: column;
        gap: 10px;
        padding: 12px;
        .infoRow {
          display: flex;
          justify-content: space-between;
          align-items: center;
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
          }
        }
      }
    }
  }
}
</style>
