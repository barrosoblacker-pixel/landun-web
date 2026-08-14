<template>
  <div class="publicInfo">
    <!-- 标题栏：左侧图标+标题，右侧箭头 -->
    <div class="publicInfo_header">
      <div class="publicInfo_header_left">
        <SvgIcon color="#136CDF" :size="18" icon="projectUpdates" />
        <span class="header-title">项目动态</span>
      </div>
    </div>

    <!-- 内容区：直接展示项目动态列表 -->
    <el-scrollbar height="340px">
      <div class="publicInfo_content" v-if="projectList.length">
        <div @click="fileRowClick(item)" v-for="(item, index) in projectList" :key="index" class="publicInfo_content_row">
          <div class="fileName">
            {{ item.name || '-' }}
          </div>
          <div class="date">{{ item.releaseDate?.split(' ')[0] || '-' }}</div>
        </div>
      </div>
      <div class="publicInfo_content" v-else>
        <el-empty :image-size="120" description="暂无数据" />
      </div>
    </el-scrollbar>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { ElScrollbar, ElEmpty } from 'element-plus';
// import { useUserStore } from '@/store/userStore';
// import { storeToRefs } from 'pinia';
import { searchDataInfoBySort } from '@/data/OperationManage/dataManage';
import SvgIcon from '@/components/base/SvgIcon.vue';

// const { userIdentity } = storeToRefs(useUserStore());

// 固定为项目动态的数据类型
const DATA_TYPE = 'INDEX_INDUSTRY';
// 项目动态列表
const projectList = ref([]);

// 获取项目动态数据
function getProjectInfo() {
  searchDataInfoBySort({ flag: 1, dataType: DATA_TYPE, countNum: 20 }).then((res) => {
    projectList.value = res.data || [];
  });
}

// 行点击逻辑（和之前一致，只保留项目动态的跳转）
function fileRowClick(item) {
  // 项目动态直接跳转到详情页
  const routerMap = {
    INDEX_INDUSTRY: 'industryNewsDetails',
  };
  const path = '/' + routerMap[DATA_TYPE];
  const url = new URL(path, window.location.origin);
  url.searchParams.append('curId', item?.id || null);
  window.open(url.href, DATA_TYPE);
}

// 初始化加载数据
onMounted(() => {
  getProjectInfo();
});
</script>
<style lang="scss" scoped>
.publicInfo {
  background: #fff;
  border-radius: 12px;
  // padding: 12px;
  transition:
    transform 0.3s,
    box-shadow 0.3s;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  }
  &_header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    // padding: 8px 0 12px 0;
    &_left {
      display: flex;
      align-items: center;
      gap: 8px;
      .header-icon {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        background: #e6f7ff;
        color: #1890ff;
        border-radius: 4px;
      }
      .header-title {
        // font-size: 16px;
        font-weight: 600;
        color: #333;
      }
      .count-tag {
        background: #ff4d4f;
        color: #fff;
        font-size: 12px;
        padding: 2px 6px;
        border-radius: 10px;
      }
    }
    .arrow-icon {
      color: #999;
      cursor: pointer;
      &:hover {
        color: #1890ff;
      }
    }
  }

  &_content {
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: rgba(237, 239, 241, 0.5);
      padding: 10px 12px;
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.2s;
      .fileName {
        flex: 1;
        max-width: calc(100% - 120px);
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        color: #333;
      }
      .date {
        flex-shrink: 0;
        width: 110px;
        text-align: right;
        color: #666;
        font-size: 14px;
      }
    }
    &_row:hover {
      background-color: rgba(240, 245, 255, 0.8);
      .fileName {
        color: #54acfc;
      }
    }
  }
}
</style>
