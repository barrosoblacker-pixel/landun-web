<template>
  <!-- H5 模式：点击感叹号用底部抽屉展示引用内容 -->
  <template v-if="isZhiJiH5">
    <el-icon class="quoted-trigger-icon" @click="handleH5TriggerClick"><Warning /></el-icon>
    <el-drawer v-model="drawerVisible" direction="ttb" size="70%" :show-close="false" class="quoted-drawer-h5" @open="handleDrawerOpen">
      <!-- <template #header>
        <div class="quoted-drawer-handle" />
      </template> -->
      <div class="quoted-drawer-content">
        <div class="quoted-drawer-card">
          <!-- 卡片标题：文档名 -->
          <div class="quoted-drawer-card-title" @click="quotedChunk.document && handleClickFile(quotedChunk.document, quotedChunk.chunkItem)">
            {{ quotedChunk.document?.doc_name || '引用内容' }}
          </div>
          <!-- 卡片正文：引用内容 -->
          <div class="quoted-drawer-card-body">
            <el-scrollbar max-height="40vh">
              <XMarkdown allow-html :markdown="quotedChunk.content" class="quoted-drawer-markdown" />
            </el-scrollbar>
          </div>
          <!-- 卡片底部：类型 + 来源 -->
          <div class="quoted-drawer-card-footer" v-if="quotedChunk.document || quotedChunk.hasImage">
            <span class="quoted-drawer-type" v-if="quotedChunk.document"> PDF </span>
            <span class="quoted-drawer-source" v-if="quotedChunk.document?.doc_name">
              {{ quotedChunk.document.doc_name }}
            </span>
          </div>
          <!-- H5 下若有图片缩略图，在卡片内展示 -->
          <div class="quoted-drawer-card-image" v-if="quotedChunk.hasImage">
            <el-image fit="contain" :src="imageUrl" :alt="'引用图片'" class="quoted-drawer-thumb">
              <template #error>
                <div class="image-viewer-slot image-slot">
                  <el-icon><Picture /></el-icon>
                </div>
              </template>
            </el-image>
          </div>
        </div>
      </div>
    </el-drawer>
  </template>

  <!-- 非 H5 模式：保持原有 popover 展示 -->
  <el-popover v-else placement="left" :width="800" trigger="hover" @show="handlePopoverShow">
    <div class="quoted-popover">
      <!-- 左侧：引用图片缩略图 -->
      <div class="quoted-left" v-if="quotedChunk.hasImage">
        <div class="mt-2">
          <el-popover placement="right" :width="400" trigger="hover" :teleported="false">
            <template #default>
              <el-image fit="contain" :src="imageUrl" :alt="'引用图片'" class="w-[400px] h-[300px]"> </el-image>
            </template>
            <template #reference>
              <el-image fit="contain" :src="imageUrl" :alt="'引用图片'" class="cursor-pointer w-[200px]">
                <template #error>
                  <div class="image-viewer-slot image-slot">
                    <el-icon><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
            </template>
          </el-popover>
        </div>
      </div>

      <!-- 右侧：上 XMarkdown（可滚动），下 图片+文件按钮 -->
      <div class="quoted-right">
        <el-scrollbar class="quoted-right-top">
          <XMarkdown allow-html :markdown="quotedChunk.content"></XMarkdown>
        </el-scrollbar>
        <!-- 没有文件 则不展示 -->
        <div class="quoted-right-bottom" v-if="quotedChunk.document">
          <el-image fit="contain" :src="pdfImageUrl" :alt="'引用图片'" class="cursor-pointer h-[80px] w-[60px]">
            <template #error>
              <div class="image-viewer-slot image-slot">
                <el-icon><Picture /></el-icon>
              </div>
            </template>
          </el-image>
          <div class="doc-name" @click="handleClickFile(quotedChunk.document, quotedChunk.chunkItem)">
            {{ quotedChunk.document.doc_name }}
          </div>
        </div>
      </div>
    </div>
    <template #reference>
      <el-icon><Warning /></el-icon>
    </template>
  </el-popover>
</template>

<script setup lang="ts">
import { Warning, Picture } from '@element-plus/icons-vue';
import { ref, computed } from 'vue';
import { documentImage } from '@/api';

// H5 模式
const isZhiJiH5 = computed(() => sessionStorage.getItem('isZhiJiH5') === 'true');
const drawerVisible = ref(false);

function handleH5TriggerClick() {
  drawerVisible.value = true;
}

async function handleDrawerOpen() {
  await handlePopoverShow();
}

const props = defineProps({
  class: {
    type: String,
    default: '',
  },
  item: {
    type: Object,
    default: () => {
      return {};
    },
  },
});

// 定义自定义事件，用于通知父组件预览文件
const emit = defineEmits(['preview-img']);

// 响应式变量存储图片URL和预览列表
const imageUrl = ref('');
const srcList = ref<string[]>([]);

const pdfImageUrl = ref('');

// 本组件内做一个简单缓存，避免 hover 反复请求同一张图
const localImageCache = ref<Record<string, string>>({});

async function fetchImageUrl(id: string): Promise<string> {
  if (!id) return '';
  if (localImageCache.value[id]) return localImageCache.value[id];
  const blob = await documentImage(id);
  const url = URL.createObjectURL(blob);
  localImageCache.value[id] = url;
  return url;
}
// 计算属性缓存handleQuotedChunk结果，避免多次调用
const quotedChunk = computed(() => {
  // 处理解析后的数据
  const chunks = props.item.reference?.chunks ?? [];
  const chunkItem = chunks[props.class]; // 根据索引获取对应的chunk
  if (!chunkItem) return { content: '', document: null, hasImage: false, chunkItem: null };

  const content = chunkItem.content || '';
  const document = props.item.reference?.doc_aggs?.find((x: { doc_id?: string }) => x?.doc_id === chunkItem?.document_id) || null;

  // 检查是否有图片
  const hasImage = !!chunkItem.image_id || chunkItem.doc_type === 'image';

  return { content, document, hasImage, chunkItem };
});

// 处理popover显示时的事件
const handlePopoverShow = async () => {
  if (quotedChunk.value.chunkItem?.image_id) {
    //dataset_id  -thumbnail_  document_id  .png //是附件旁边的缩略图
    try {
      const url = await fetchImageUrl(quotedChunk.value.chunkItem.image_id);
      imageUrl.value = url;
      srcList.value = url ? [url] : [];
    } catch (error) {
      console.error('获取图片缩略图失败:', error);
    }

    try {
      const thumbId = `${quotedChunk.value.chunkItem.dataset_id}-thumbnail_${quotedChunk.value.chunkItem.document_id}.png`;
      const url = await fetchImageUrl(thumbId);
      pdfImageUrl.value = url;
    } catch (error) {
      console.error('获取PDF缩略图失败:', error);
    }
  }
};

function handleClickFile(document: { doc_id?: string; doc_name?: string } | null, chunkItem: { positions?: unknown } | null) {
  // 获取完整的reference数据，包括所有chunks
  // const reference = props.item.reference || {};
  // const chunks = reference.chunks || [];

  // 如果需要特定chunk的数据，可以通过chunkItem访问
  // console.log('点击的文件:', document);
  // console.log('对应的chunk:', chunkItem);
  // console.log('所有chunks:', chunks);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const win = window as any;
  if (isZhiJiH5.value && typeof win.uni !== 'undefined' && win.uni.navigateTo) {
    // APP 模式下并且具备 window.uni，跳转到 APP端 文件管理里的 filePreview
    const url = `/peoplePackages/AiFileManage/filePreview?id=${document?.doc_id}&name=${encodeURIComponent(document?.doc_name || '')}&prefix=document`;
    win.uni.navigateTo({
      url,
    });
    return;
  }
  // 触发自定义事件，通知父组件预览文件，只将positions转换为JSON字符串
  emit('preview-img', {
    document_id: document?.doc_id,
    positions: JSON.stringify(chunkItem?.positions || []),
  });
}
</script>

<style lang="scss" scoped>
.quoted-trigger-icon {
  cursor: pointer;
}

.quoted-drawer-handle {
  width: 40px;
  height: 5px;
  margin: 0 auto;
  background: #c0c4cc;
  border-radius: 3px;
}

.quoted-drawer-content {
  padding-top: 8px;
}

.quoted-drawer-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.quoted-drawer-card-title {
  font-weight: 600;
  color: #000;
  margin-bottom: 12px;
  word-break: break-all;
  cursor: pointer;
  &:active {
    color: #5594ff;
  }
}

.quoted-drawer-card-body {
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  :deep(.quoted-drawer-markdown) {
    font-size: 14px;
    color: #666;
  }
}

.quoted-drawer-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #eee;
  font-size: 13px;
  color: #909399;
}

.quoted-drawer-type {
  display: inline-flex;
  align-items: center;
  color: #f56c6c;
  font-size: 13px;
}

.quoted-drawer-source {
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quoted-drawer-card-image {
  margin-top: 12px;
  .quoted-drawer-thumb {
    max-width: 100%;
    max-height: 200px;
    border-radius: 8px;
  }
}

.quoted-popover {
  display: flex;
  gap: 16px;
}

.quoted-left {
  flex: 0 0 220px;
}

.quoted-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.quoted-right-top {
  max-height: 600px;
}

.quoted-right-bottom {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 8px;

  .doc-name {
    margin-top: 8px;
    color: #5594ff;
    cursor: pointer;
  }
}

.image-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 200px;
  background-color: #f5f7fa;
  color: #909399;
}
:deep(.el-scrollbar__view.view-box) {
  display: flex;
  align-items: center;
}
</style>

<style lang="scss">
/* H5 抽屉样式 不能放到 scoped，el-drawer 默认 teleport 到 body */
.quoted-drawer-h5 {
  border-radius: 0 0 16px 16px;
  .el-drawer__header {
    margin-bottom: 0;
    padding: 45px 0 8px;
  }
  .el-drawer__body {
    padding: 0 16px 24px;
    background: #f2f2f2;
    overflow-y: auto;
  }
}
</style>
