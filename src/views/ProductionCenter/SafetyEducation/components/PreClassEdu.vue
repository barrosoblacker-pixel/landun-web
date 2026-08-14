<template>
  <div class="pre-class-edu-page" v-infinite-scroll="load" :infinite-scroll-disabled="scrollFlag || noMore">
    <!-- 班组教育 -->
    <!-- 统计区域 -->
    <VideoStatics ref="VideoStaticsRef" />
    <SearchForm title="班组教育动态" :formConfig="filterConfig" :custom-key="'keywords'" @search="handleSearch" placeholder="施工队伍/班组">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain @click="showEduVideoDialog(null, 'add')" v-show="sectionInfo.isOwnSection">新增</el-button>
        </div>
        <!-- <div>
          <el-button type="primary" plain @click="showEduVideoDialog(null, 'system:preEduAction')" v-show="sectionInfo.isOwnSection">新增</el-button>
        </div> -->
      </template>
    </SearchForm>
    <div class="pre-class-edu-list" v-if="tableList?.length">
      <!-- 视频区 -->
      <div id="masonry" class="masonry">
        <div class="grid-sizer"></div>
        <div class="gutter-sizer"></div>
        <div v-for="(item, index) in tableList" :key="index" class="grid-item">
          <div class="more">
            <el-dropdown trigger="click">
              <img src="@/assets/icons//more.svg?url" alt="" />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button
                      v-show="sectionInfo.isOwnSection"
                      link
                      v-permission="'system:preEduAction'"
                      type="primary"
                      @click="showEduVideoDialog(item, 'edit')"
                      >编辑</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link @click="showEduVideoDialog(item, 'detail')" type="primary">详情</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      v-show="sectionInfo.isOwnSection"
                      link
                      el-button
                      v-permission="'system:preEduDel'"
                      type="danger"
                      @click="deleteDangerFunc(item)"
                      >删除</el-button
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>

          <div class="imgBox cursor-pointer" @click="showEduVideoDialog(item, 'detail')">
            <!-- 图片/视频 -->
            <img v-for="(p, index2) in item?.files || []" :key="`file-${index2}`" :src="getFileCover(p)" />

            <!-- 音频 -->
            <img style="width: 3vw; margin: 0 auto" v-for="(p, index2) in item?.audioFiles || []" :key="`audio-${index2}`" :src="getFileCover(p)" />
          </div>
          <div class="textBox">
            <div class="author">
              <div>{{ item.educationDate || '-' }}</div>
              <div>{{ item.teamName || '-' }}({{ item.groupName || '-' }})</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="pre-class-edu-empty">
      <el-empty description="暂无数据" />
    </div>
    <eduDialog ref="eduDialogRef" @refreshData="getDataList" />
  </div>
</template>
<script setup>
import audioIcon from '@/assets/icons/audioIcon.svg?url';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ref, watch, inject, computed, nextTick } from 'vue';
import VideoStatics from './VideoStatics.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { getPreClassEduService, delPreClassEduService } from '@/data/safetyEducation/index';
import eduDialog from './eduDialog.vue';
import { defile } from '@/utils/jsencrypt';
import Masonry from 'masonry-layout';
// import imagesLoaded from 'imagesLoaded';
const VideoStaticsRef = ref(null);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { orgList } = storeToRefs(useSectionStore());
const loading = ref(false);
const filterConfig = ref([
  {
    label: '施工班组',
    key: 'groupIdList',
    type: 'cascader',
    props: {
      props: {
        label: 'crewName',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
      },
      options: computed(() => teamOpts.value),
    },
  },
  { label: '教育时间', key: 'educationDate', type: 'date', props: { placeholder: '请选择', valueFormat: 'YYYY-MM-DD' } },
]);

const teamOpts = ref([]);
// 获取施工队伍
function getTeamOpts() {
  let id = orgList.value.length == 1 ? orgList.value[0]?.id : null;
  if (id) {
    getWorkCrewList({ orgId: id }).then((res) => {
      teamOpts.value = (res.data || []).map((item) => {
        return { ...item, disabled: !(item?.children && item?.children.length > 0) };
      });
    });
  } else {
    teamOpts.value = [];
  }
}
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  tableList.value = [];
  searchParams.value = { ...params };
  getDataList();
};
const eduDialogRef = ref(null);
// 教育-dialog
function showEduVideoDialog(row, type) {
  eduDialogRef.value.showDialog(row || null, type);
}
// 加载更多
const load = () => {
  scrollFlag.value = true;
  paginationParams.value.pageNumber = ++scrollCount.value;
  getDataList();
};
// 无限滚动是否查询开关
const scrollFlag = ref(false);
// 无限滚动是否查询开关
const scrollCount = ref(0);
// 无限滚动是否继续请求开关
const noMore = ref(false);

// 判断是否是视频
function isVideo(path) {
  if (!path) return false;
  const ext = defile(path).match(/\.([^.]*)$/)?.[1];
  return ext === 'mp4';
}

// 判断是否为音频
function isAudio(path) {
  const ext = defile(path).match(/\.([^.]*)$/)?.[1];
  return ext === 'mp3';
}

// 文件封面
function getFileCover(file) {
  if (!file?.filePath) return '';

  // 音频
  if (isAudio(file.filePath)) {
    return audioIcon;
  }

  // 视频
  if (isVideo(file.filePath)) {
    return defile(file.filePath) + '?x-oss-process=video/snapshot,t_1000,m_fast';
  }

  // 图片
  return defile(file.filePath);
}
// 列表
const getDataList = () => {
  loading.value = true;
  searchParams.value.orgIds = orgList.value.map((item) => item.id);
  getPreClassEduService({ ...searchParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = [...tableList.value, ...(res?.rows || [])];
      tableList.value = keepLastById(tableList.value);
      // // 存储的为全部数据，新增刷新数据提至最前列，按createTime倒叙
      tableList.value.sort((a, b) => {
        // 将 createTime 转换为 Date 对象进行比较
        return new Date(b.createTime) - new Date(a.createTime);
      });
      total.value = res.total;
      if (!res?.rows?.length || res?.rows?.length < paginationParams.value.pageSize || tableList.value?.length >= res?.total) {
        noMore.value = true;
      }
      if (tableList.value.length > 0) {
        nextTick(() => {
          // masonry.value.destroy();
          initMasonry();
          masonry.value?.reloadItems();
          masonry.value.layout();
        });
      }
    })
    .catch(() => {
      noMore.value = true;
    })
    .finally(() => {
      scrollFlag.value = false;
      loading.value = false;
      // if (masonry) {
      //   masonry?.reloadItems();
      //   masonry?.layout();
      // }
    });
};
function keepLastById(array) {
  const map = new Map();
  array.forEach((item) => {
    map.set(item.id, item); // 后面的会自动覆盖前面的
  });
  return Array.from(map.values());
}

const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await delPreClassEduService(row.id).then(() => {
      loading.value = true;
      tableList.value = tableList.value.filter((i) => i.id != row.id);
      ElMessage.success('操作成功!');
      // getDataList();
    });
  });
};

watch(
  () => orgList.value,
  () => {
    tableList.value = [];
    sectionInfo.value = getCurOrgAndProjectId(2);
    getTeamOpts();
    VideoStaticsRef.value.initComponentData();
    getDataList();
  },
  { deep: true }
);
let masonry = ref(null);

function initMasonry() {
  if (masonry.value) {
    masonry.value.destroy();
  }
  if (tableList.value.length) {
    masonry.value = new Masonry('.masonry', {
      columnWidth: '.grid-sizer', // 列宽度，未设置时将第一个项的宽度作为列宽度，也支持设置固定宽度
      gutter: '.gutter-sizer', // 添加项元素间的横向间隔，也支持设置固定宽度
      itemSelector: '.grid-item', // 指定将在布局中作为项的子元素
      percentPosition: true, // 将项的位置设为百分比优于设为像素值
      transitionDuration: '0.2s', // 过渡效果持续时间
      stagger: 30, // 项转换位置时为其提供交错效果，用以毫秒为单位的数字
    });
  }
}

function initTabData() {
  // getDataList();
  VideoStaticsRef.value.initComponentData();
  getTeamOpts();
  initMasonry();
}

defineExpose({
  initTabData,
});
</script>
<style scoped lang="scss">
.pre-class-edu-page {
  width: 100%;
  height: 100%;
  min-height: 0;
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  overflow-y: auto;
}

.pre-class-edu-list {
  flex: 1;
  min-height: 0;
}

.pre-class-edu-empty {
  flex: 1;
  min-height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.masonry {
  width: 100%;
  height: 100%;
  position: relative;
  .grid-sizer {
    width: calc(20% - 12px);
  }
  .gutter-sizer {
    width: 8px;
  }
  .grid-item {
    position: relative;
    width: calc(20% - 12px);
    margin-bottom: 8px;
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    font-size: 20px;
    background-color: #f2f2f2;
    .textBox {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px;
      .author {
        font-size: 12px;
        display: flex;
        justify-content: space-between;
        color: #a0a7a5;
        align-items: center;
      }
    }
    .imgBox {
      display: flex;
      flex-direction: column;
      gap: 5px;
      img {
        border-radius: 8px;
        height: 200px;
      }
    }
    .more {
      position: absolute;
      right: 6px;
      top: 6px;
      img {
        width: 20px;
      }
    }
  }
}
</style>
