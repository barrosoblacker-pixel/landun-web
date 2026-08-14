<template>
  <div class="public-search-root">
    <!-- 公共头 -->
    <ProductionAppLayoutHeader @ready="false" />

    <div class="public-search-page">
      <!-- 面包屑导航 -->
      <div class="breadcrumb-box">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item class="cursor-pointer" @click="goBack">返回</el-breadcrumb-item>
          <el-breadcrumb-item>全局搜索</el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <div class="public-search-main">
        <!-- 搜索区域 -->
        <div class="search-container">
          <el-input
            @keyup.enter="handleEnter"
            :prefix-icon="Search"
            clearable
            class="search-input"
            v-model="keyWord"
            maxlength="50"
            placeholder="请输入关键字" />
        </div>
        <!-- 历史搜索 -->
        <div class="history-search" v-show="historySearchList.length !== 0">
          <div class="history-tags">
            历史搜索：
            <el-tag
              v-for="(item, index) in historySearchList"
              :key="index"
              class="history-tag"
              @click="handleHistoryClick(item)"
              type="info"
              effect="plain">
              {{ item }}
            </el-tag>
          </div>
          <div class="history-clear">
            <el-icon @click="clearHistory"><Delete></Delete></el-icon>
          </div>
        </div>

        <!-- <div class="public-search-scroll"> -->
        <!-- 筛选和排序 -->
        <div class="filter-container">
          <div class="filter-item">
            <span class="filter-label">结果排序：</span>
            <el-select v-model="sortBy" @change="queryVague" placeholder="请选择排序方式" class="filter-select">
              <el-option label="按日期倒序" value="DESC" />
              <el-option label="按日期正序" value="ASC" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">时间范围：</span>
            <el-select v-model="timeRange" @change="queryVague" placeholder="请选择时间范围" class="filter-select">
              <el-option label="时间不限" value="all" />
              <el-option label="一年内" value="ONE_YEAR" />
              <el-option label="一月内" value="ONE_MONTH" />
              <el-option label="一周内" value="ONE_WEEK" />
            </el-select>
          </div>
        </div>

        <!-- 模块/菜单标签页 -->
        <div class="category-tabs" v-show="categoryList.length !== 0">
          <div class="category-buttons">
            <div
              v-for="category in categoryList"
              :key="category.moduleCode"
              class="category-button"
              :class="{ active: category.selected }"
              @click="handleCategoryClick(category)">
              <span class="category-label">{{ category.moduleName }}</span>
              <span v-if="category.num" class="category-count">({{ category.num }})</span>
            </div>
          </div>
        </div>

        <!-- 复选框筛选 -->
        <div class="checkbox-filter" v-show="checkedList.length !== 0">
          <el-checkbox-group v-model="selectedFilters" @change="selectedFiltersChange">
            <el-checkbox v-for="item in checkedList" :key="item.moduleCode" :label="item.moduleName" :value="item.moduleCode" />
          </el-checkbox-group>
        </div>

        <!-- 搜索结果 -->
        <div class="search-results">
          <div class="results-header">
            <span class="results-count">相关结果：{{ totalResults }} 条</span>
          </div>

          <div class="results-list">
            <!-- 搜索结果列表 -->
            <div v-if="searchResults.length > 0">
              <div v-for="(item, index) in searchResults" :key="index" class="result-item" @click="handleResultClick(item)">
                <!-- 视频结果 -->
                <div v-if="item.isVideo" class="result-content video-result">
                  <div class="video-thumbnail">
                    <img :src="`${defile(item.url || '')}?x-oss-process=video/snapshot,t_0,f_jpg`" alt="视频地址" />
                    <div class="play-button">
                      <el-icon><VideoPlay /></el-icon>
                    </div>
                  </div>
                  <div class="result-info">
                    <div class="result-title" v-html="item.name"></div>
                    <div class="result-snippet" v-html="item.textContent"></div>
                    <div class="result-tags">
                      <el-tag size="small" type="primary">{{ item.moduleName }}</el-tag>
                      <span class="result-subtitle" v-show="item.projectName && item.orgCode">{{ `${item.projectName}-${item.orgCode}` }}</span>
                    </div>
                  </div>
                </div>

                <!-- 默认结果 -->
                <div v-else class="result-content">
                  <!-- 标题 -->
                  <div class="result-title" v-html="item.name"></div>
                  <!-- 正文 返回的是富文本 -->
                  <div class="result-snippet" v-show="!!item.textContent" v-html="item.textContent"></div>
                  <!-- 标签 -->
                  <div class="result-tags">
                    <!-- 一级模块/菜单名 -->
                    <el-tag size="small" type="primary">{{ item.moduleName }}</el-tag>
                    <!-- 项目名称-标段号 -->
                    <span class="result-subtitle" v-show="item.projectName && item.orgCode">{{ `${item.projectName}-${item.orgCode}` }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 空状态 -->
            <div v-else class="empty-container">
              <el-empty description="暂无搜索结果" :image-size="120" />
            </div>
          </div>
        </div>
        <!-- </div> -->
      </div>
      <!-- 视频播放 -->
      <PlayVideoComponent ref="PlayVideoComponentRef" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { Search, ArrowRight, VideoPlay, Delete } from '@element-plus/icons-vue';
import { ElMessage, ElLoading } from 'element-plus';
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading.mjs';
import { globalSearchQueryVague, globalSearchQueryHistory, globalSearchClearHistory, type ModuleConfig } from '@/data/publicSearch/publicSearchApi';

import ProductionAppLayoutHeader from '@/components/biz/ProductionAppLayoutHeader.vue';
import PlayVideoComponent from '@/components/biz/playVideoComponent.vue';
import { handlePreview } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';
import { MenuType } from '@/enums/menu';

import { useRoute, useRouter } from 'vue-router';
const route = useRoute();
const router = useRouter();

import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());

// 定义类型接口
interface CategoryItem {
  moduleCode: string;
  moduleName: string;
  num: number;
  children?: CategoryItem[];
  selected: boolean;
  id: string;
}
interface SearchResultItem {
  url?: string;
  name: string;
  content?: string;
  moduleName: string;
  projectName: string;
  orgCode: string;
  id: string;
  jumpPath: string;
  orgName: string;
  dataType: string;
  isVideo: boolean;
  textContent: string;
}

// 返回上一页
const goBack = () => {
  router.back();
};

// 搜索关键词
const keyWord = ref('');
// 筛选和排序
const sortBy = ref('DESC');
const timeRange = ref('all');
// 加载状态
const loadingInstance = ref<LoadingInstance | null>(null);
// 处理搜索
const handleEnter = async () => {
  // 全局模糊搜索
  await queryVague();
  // 同步 搜索历史
  await queryHistory();
};

// 模块/菜单标签
const categoryList = ref<CategoryItem[]>([]);
//复选框 二级模块/菜单 结构与一级一样
const checkedList = ref<CategoryItem[]>([]);
// 选择的模块/菜单
const chooseCategroy = ref<string[]>([]);
// 处理模块/菜单点击
const handleCategoryClick = (category: CategoryItem) => {
  const chooses: string[] = [];
  const showCheckedList: CategoryItem[] = [];
  if (category.moduleCode == 'all') {
    // 点击 全部
    if (category.selected) {
      // do nothing
    } else {
      categoryList.value = categoryList.value.map((item) => {
        item.selected = item.moduleCode == 'all';
        if (item.moduleCode != 'all') {
          chooses.push(item.moduleCode);
        }
        return item;
      });

      checkedList.value = [];
      selectedFilters.value = [];
    }
  } else {
    // 点击 其他
    category.selected = !category.selected;
    // 全部取消时 默认选择全部
    let needDefultCheckAll = true;
    categoryList.value = categoryList.value.map((item) => {
      item.selected = item.moduleCode == 'all' ? false : item.selected;
      // 选中操作
      if (item.selected) {
        needDefultCheckAll = false;
        // 获取选中的模块/菜单code
        chooses.push(item.moduleCode);
        if (item.children?.length) {
          // 组合所有选中的二级模块/菜单code多选
          showCheckedList.push(...item.children);
          item.children.map((c) => {
            selectedFilters.value.push(c.moduleCode);
          });
        }
      }
      return item;
    });
    checkedList.value = showCheckedList;
    if (needDefultCheckAll) {
      categoryList.value[0].selected = true;
    }
  }
  chooseCategroy.value = chooses;

  // 搜索
  queryVague();
};
// 复选框筛选
const selectedFilters = ref<string[]>([]);
// 处理模块/菜单 二级 点击
const selectedFiltersChange = () => {
  queryVague();
};

// 搜索结果
const totalResults = ref(0);
const searchResults = ref<SearchResultItem[]>([]);
// 全局模糊搜索
const queryVague = async () => {
  try {
    const params = {
      supervisionId: userIdentity.value?.supervisionId, //监管单位id
      projectId: userIdentity.value?.projectId, //项目id
      orgId: userIdentity.value?.orgId, //机构/标段id
      identityId: userIdentity.value?.id, //身份id
      keyword: keyWord.value, //关键字
      timeFrame: timeRange.value == 'all' ? '' : timeRange.value, //时间范围(ONE_YEAR,ONE_MONTH,ONE_WEEK)
      sortType: sortBy.value, //排序方式(ASC,DESC)
      parentMenu: chooseCategroy.value, //父级菜单
      childMenu: selectedFilters.value, //子集菜单
      roleQuery: {
        supervisionId: userIdentity.value?.supervisionId, //监管id
        projectId: userIdentity.value?.projectId, //项目id
        orgId: userIdentity.value?.orgId, //机构/标段id
        appId: '', //应用id
        roleId: userIdentity.value?.roleId, //角色id
        roleName: userIdentity.value?.roleName, //角色名称
        menuId: '', //菜单id
        menuCode: '', //菜单Code
        menuType: `${MenuType.APP},${MenuType.DIR},${MenuType.MENU}`, //菜单类型，逗号分隔
        isManage: userIdentity.value?.type == 'ADMIN' ? 1 : 0, //管理员设置（0否 1是，默认0），权限管理页面需传1，其他传0
        identity: userIdentity.value?.type, //身份类型
      }, //角色权限查询参数
    };
    loadingInstance.value = ElLoading.service({ text: '正在加载数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' });
    const res = (await globalSearchQueryVague(params)) as {
      code: number;
      data: {
        configs: Omit<CategoryItem, 'selected'>[];
        items: Array<Omit<SearchResultItem, 'isVideo' | 'textContent'>>;
      };
    };
    const { code, data } = res;
    if (code === 200) {
      if (categoryList.value.length == 0) {
        // 第一次查询 获取一级模块/菜单
        categoryList.value = data.configs.map((item: ModuleConfig) => {
          const convertToCategoryItem = (config: ModuleConfig): CategoryItem => ({
            moduleCode: config.moduleCode,
            moduleName: config.moduleName,
            num: config.num,
            id: config.id || '',
            selected: false,
            children: config.children?.map(convertToCategoryItem) || [],
          });
          return convertToCategoryItem(item);
        });
        categoryList.value.unshift({ moduleCode: 'all', moduleName: '全部', num: 0, selected: true, children: [], id: '' });
      } else {
        // 一级模块/菜单的 num 可能会有改变 但仅在再次搜索全部的时候 才同步数字
        if (selectedFilters.value.length == 0 && chooseCategroy.value.length == 0) {
          const configNumMap: Record<string, number> = {};
          data.configs.forEach((item) => {
            configNumMap[item.moduleCode] = item.num;
          });
          categoryList.value = categoryList.value.map((item) => {
            return {
              ...item,
              num: configNumMap[item.moduleCode] || 0,
            };
          });
        }
      }
      // 搜索结果数据处理
      searchResults.value = data.items.map((item: Omit<SearchResultItem, 'isVideo' | 'textContent'>) => {
        return {
          ...item,
          textContent: stripKeyWord(stripHtml(item.content || '')),
          isVideo: item.url && isVideo(item.url) ? true : false,
          name: stripKeyWord(item.name),
        };
      });
      totalResults.value = data.items && data.items.length > 0 ? data.items.length : 0;
    } else {
      console.error('查询失败', code);
    }
  } catch (error) {
    console.log(error);
  } finally {
    loadingInstance.value?.close();
  }
};
// 是否视频
const isVideo = (url: string) => {
  // 解密 注：现在返回的url是带域名的 如果后面转生产 域名会变需要考虑如何处理
  const deFileUrl = defile(url);
  const videoExtensions = ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm'];
  const urlLowerCase = deFileUrl.toLowerCase();
  return videoExtensions.some((ext) => urlLowerCase.endsWith(`.${ext}`));
};
// 富文本去除标签
const stripHtml = (html: string) => {
  const regex = /<[^>]*>/g;
  return html.replace(regex, '');
};
// 关键字高亮
const stripKeyWord = (textContent: string) => {
  if (textContent) {
    // 关键字字符替换
    let str = `<span class='c-[#ff4385]' >` + keyWord.value + '</span>';

    return textContent.replace(keyWord.value, str);
  } else {
    return '';
  }
};
const PlayVideoComponentRef = ref<{ showDialog: (url: string) => void } | null>(null);
// 处理结果点击 具体点击交互 返回数据中会有对应判断 具体可参考 蓝湖 - 产品文档 - 2.0全局搜索清单.xlsx
const handleResultClick = (item: SearchResultItem) => {
  if (item.dataType && item.dataType !== 'INDEX_VIDEO') {
    // 项目动态、法律法规、标准规范 打开新tab页 教育视频根据url自动走视频预览
    fileRowClick(item);
  } else if (item.url) {
    if (item.isVideo) {
      // 视频预览
      PlayVideoComponentRef.value?.showDialog(item.url);
    } else {
      // PDF、图片预览
      handlePreview(item.url);
    }
  } else if (item.jumpPath) {
    // 默认 - 打开新tab页
    const url = new URL(item.jumpPath, window.location.origin);
    window.open(url.href);
  }
};
// 文件类型对应路由映射
const routerMap = {
  INDEX_LAW: 'lawsAndRegulationsDetails',
  INDEX_INDUSTRY: 'industryNewsDetails',
  INDEX_STANDARD: 'standardSpecificationDetails',
};
function fileRowClick(item: SearchResultItem) {
  // 当前文章类型-窗口标识
  const activeTab = item.dataType as keyof typeof routerMap;
  const routePath = routerMap[activeTab];
  if (!routePath) {
    ElMessage.error('未知的数据类型，无法跳转');
    // console.error(item.dataType);
    return;
  }
  const path = '/' + routePath;
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('curId', item.id || '');
  window.open(url.href, activeTab);
}

// 历史搜索列表
const historySearchList = ref<string[]>([]);
// 处理历史搜索点击
const handleHistoryClick = (keyword: string) => {
  keyWord.value = keyword;
  if (keyWord.value === '') {
    ElMessage.error('请输入关键字');
    return;
  }
  queryVague();
};
// 搜索历史
const queryHistory = async () => {
  try {
    const params = {
      identityId: userIdentity.value?.id || '',
    };
    if (!params.identityId) {
      // 没有身份时 不查历史
      return;
    }
    const { code, data } = await globalSearchQueryHistory(params);
    // const { code, data } = res as { code: number; data: Array<{ keyword: string }> };
    if (code === 200 && data) {
      historySearchList.value = data.map((item: { keyword: string }) => {
        return truncateString(item.keyword);
      });
    } else {
      console.error('查询失败', code);
    }
  } catch (error) {
    console.log(error);
  }
};
// 长度超过 则截取加省略号
function truncateString(str: string) {
  if (typeof str !== 'string') return str;
  // 如果长度大于
  if (str.length > 10) {
    return `${str.slice(0, 9)}...`;
  }
  // 否则 返回原字符串
  return str;
}
// 删除搜索历史
const clearHistory = async () => {
  try {
    const params = {
      identityId: userIdentity.value?.id || '',
    };
    if (!params.identityId) {
      // 没有身份时 不删除
      return;
    }
    const { code } = await globalSearchClearHistory(params);
    if (code === 200) {
      ElMessage.success('删除成功！');
      historySearchList.value = [];
    } else {
      console.error('查询失败', code);
    }
  } catch (error) {
    console.log(error);
  }
};

onMounted(() => {
  // 此页面 公共header 不需要再展示 HeaderSearch 组件
  if (route.query.keyWord) {
    keyWord.value = route.query.keyWord as string;
  }
  // 搜索历史
  queryHistory();
  // 执行搜索
  queryVague();
});
</script>

<style lang="scss" scoped>
.public-search-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.public-search-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 20px 20px 10px 20px;
  background-color: #f5f6fb;

  .breadcrumb-box {
    flex-shrink: 0;
    // margin-bottom: 20px;
    padding: 0 10px;

    :deep(.el-breadcrumb__item) {
      .el-breadcrumb__inner {
        color: #606266;
        font-size: 14px;

        &:hover {
          color: #409eff;
        }
      }
    }
  }

  .public-search-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    padding: 0 10vw;

    .search-container {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      margin-bottom: 16px;

      .search-input {
        width: 500px;
        height: 48px;

        :deep(.el-input__wrapper) {
          border-radius: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
      }
    }

    .history-search {
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      margin-bottom: 16px;
      padding: 0 10px;
      font-size: 14px;
      color: #909399;

      .history-tags {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;

        .history-tag {
          cursor: pointer;
          transition: all 0.3s;
          border: none !important;
          background-color: transparent !important;
          color: #606266 !important;
          padding: 0;
          height: auto;
          font-size: 14px;

          &:hover {
            color: #409eff !important;
          }
        }
      }

      .history-clear {
        display: flex;
        align-items: center;
        margin-left: 40px;
        cursor: pointer;
        color: #c0c4cc;
        font-size: 16px;
        transition: color 0.3s;

        &:hover {
          color: #f56c6c;
        }
      }
    }

    .filter-container {
      flex-shrink: 0;
      display: flex;
      gap: 20px;
      // margin-bottom: 0px;
      padding: 0 10px;

      .filter-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .filter-label {
          font-size: 14px;
          color: #606266;
          white-space: nowrap;
        }

        .filter-select {
          width: 150px;
        }
      }
    }

    .category-tabs {
      flex-shrink: 0;
      margin-bottom: 10px;
      background-color: white;
      border-radius: 8px;
      padding: 10px 20px;

      .category-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 12px;

        .category-button {
          width: 105px;
          padding: 2px 0;
          border: 1px solid #dcdfe6;
          border-radius: 5px;
          background-color: #f5f7fa;
          cursor: pointer;
          transition: all 0.3s;
          font-size: 14px;
          color: #606266;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 4px;
          position: relative;

          &:hover {
            border-color: #409eff;
            color: #409eff;
          }

          &.active {
            background-color: #409eff;
            border-color: #409eff;
            color: #fff;

            .category-count {
              color: #fff;
            }
          }

          .category-label {
            white-space: nowrap;
          }

          .category-count {
            color: #ff4385;
            font-size: 12px;
            opacity: 0.8;
          }
        }
      }
    }

    .checkbox-filter {
      flex-shrink: 0;
      margin-bottom: 10px;
      padding: 8px 20px;
      background-color: white;
      border-radius: 8px;

      :deep(.el-checkbox-group) {
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
      }

      :deep(.el-checkbox) {
        margin-right: 0;
      }
    }

    .search-results {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      background-color: white;
      border-radius: 8px;

      .results-header {
        flex-shrink: 0;
        padding: 8px 20px;
        border-bottom: 1px solid #ebeef5;
        background-color: #fafafa;

        .results-count {
          font-size: 14px;
          color: #606266;
          font-weight: 500;
        }
      }

      .results-list {
        flex: 1;
        overflow-y: auto;
        scrollbar-width: none; /* Firefox */
        -ms-overflow-style: none; /* IE and Edge */
        &::-webkit-scrollbar {
          display: none; /* Chrome, Safari and Opera */
        }

        .loading-container {
          padding: 20px;
        }

        .empty-container {
          padding: 20px;
        }

        .result-item {
          padding: 14px 20px;
          border-bottom: 1px solid #f0f0f0;
          cursor: pointer;
          transition: background-color 0.3s;

          &:hover {
            background-color: #f5f7fa;
          }

          &:last-child {
            border-bottom: none;
          }

          .result-content {
            .result-title {
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              margin-bottom: 8px;
              line-height: 1.4;
              word-break: break-all;
            }

            .result-subtitle {
              font-size: 14px;
              color: #909399;
              margin-bottom: 8px;
            }

            .result-snippet {
              font-size: 14px;
              color: #606266;
              line-height: 1.6;
              margin-bottom: 12px;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              line-clamp: 2;
              overflow: hidden;
            }

            .result-tags {
              display: flex;
              gap: 8px;
              flex-wrap: wrap;
            }
          }

          .video-result {
            display: flex;
            gap: 15px;

            .video-thumbnail {
              position: relative;
              width: 120px;
              height: 80px;
              border-radius: 6px;
              overflow: hidden;
              flex-shrink: 0;

              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
              }

              .play-button {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 40px;
                height: 40px;
                background-color: rgba(0, 0, 0, 0.6);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 18px;
              }
            }

            .result-info {
              flex: 1;
              min-width: 0;
            }
          }
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .public-search-page {
    padding: 10px;

    .public-search-main {
      padding: 2vw 5vw 0;

      .search-container .search-input {
        width: 100%;
        max-width: 400px;
      }

      .filter-container {
        flex-direction: column;
        gap: 10px;
      }

      .category-tabs {
        .category-buttons {
          gap: 8px;

          .category-button {
            padding: 6px 12px;
            font-size: 12px;
          }
        }
      }

      .checkbox-filter :deep(.el-checkbox-group) {
        gap: 10px;
      }

      .result-item .video-result {
        flex-direction: column;

        .video-thumbnail {
          width: 100%;
          height: 120px;
        }
      }
    }
  }
}
</style>
