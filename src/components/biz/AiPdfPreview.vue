<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue';
import { defile } from '@/utils/jsencrypt';

interface Props {
  url: string; // pdf文件地址
  open: boolean;
  positionsLocation: Array<{ [key: number]: number }>; //图片的位置信息
}
const props = defineProps<Props>();
const pdfUrl = ref(''); // pdf文件地址
const iframeRef = ref<HTMLIFrameElement | null>(null);
// 必须同源：否则 iframe 内的 PDF.js 无法加载父页面生成的 blob: URL
const viewerUrl = new URL(`${import.meta.env.BASE_URL}preview/web/viewer.html`, window.location.origin).toString();
const baseUrl = `${viewerUrl}?file=`;
// 添加状态管理，防止重复发送高亮数据
const isSendingHighlight = ref(false); // 是否正在发送高亮数据
const lastSentData = ref<string>(''); // 上次发送的数据，用于去重
const isViewerLoaded = ref(false); // 标记viewer是否已加载完成

// 获取最终用于预览的 URL（兼容 blob、加密、明文三种来源）
function resolvePreviewUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  // blob: 或 data: 为本地对象 URL，无需 defile 解密，直接使用
  if (rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) {
    return rawUrl;
  }
  try {
    const decrypted = defile(rawUrl);
    return decrypted && decrypted !== rawUrl ? decrypted : rawUrl;
  } catch {
    return rawUrl;
  }
}

// 监听props变化
watch(
  [() => props.open, () => props.url, () => props.positionsLocation],
  ([newOpen, newUrl, newPositions]) => {
    if (newOpen && newUrl) {
      const candidate = resolvePreviewUrl(newUrl);
      const pathPart = candidate.split('#')[0].split('?')[0];
      const ext = (pathPart.match(/\.([^./]+)$/)?.[1] || '').toLowerCase();
      // blob URL 无扩展名，视为 PDF（来自 documentGet 的 blob 场景）
      const isPdf = ext === 'pdf' || candidate.startsWith('blob:');
      if (isPdf) {
        pdfUrl.value = baseUrl + encodeURIComponent(candidate);
      } else {
        pdfUrl.value = '';
      }
    }
    // 位置信息变化时重新发送高亮数据
    if (newOpen && (newPositions?.length ?? 0) > 0 && iframeRef.value?.contentWindow) {
      // 使用防抖，避免频繁发送
      setTimeout(() => {
        sendHighlightData();
      }, 500);
    }
  },
  { immediate: true, deep: true }
);

// 发送高亮指令
const sendHighlightData = () => {
  console.log('准备发送高亮数据...');

  // 检查是否正在发送，避免重复发送
  if (isSendingHighlight.value) {
    console.log('正在发送高亮数据，跳过本次请求');
    return;
  }

  if (!iframeRef.value) {
    console.warn('iframeRef未初始化');
    return;
  }

  if (!iframeRef.value.contentWindow) {
    console.warn('iframe contentWindow未就绪');
    return;
  }

  if (props.positionsLocation.length === 0) {
    console.warn('没有高亮位置数据');
    return;
  }

  try {
    // 确保数据格式正确，转换为普通对象
    const highlightData = props.positionsLocation.map((item, index) => {
      const positionData = {
        0: item[0], // 页面号
        1: item[1], // x1 左边界
        2: item[2], // x2 右边界
        3: item[3], // y1 上边界
        4: item[4], // y2 下边界
      };

      console.log(
        `高亮区域 ${index + 1}: 页面 ${positionData[0]}, 坐标: (${positionData[1]},${positionData[3]}) 到 (${positionData[2]},${positionData[4]})`
      );
      return positionData;
    });

    const serializableData = {
      action: 'highlightArea',
      highlightData: highlightData,
      firstPage: true,
    };

    // 生成数据的字符串表示，用于去重
    const dataString = JSON.stringify(serializableData);

    // 检查是否与上次发送的数据相同，如果相同则跳过
    if (dataString === lastSentData.value) {
      console.log('高亮数据未变化，跳过发送');
      return;
    }

    // 设置发送状态为true
    isSendingHighlight.value = true;

    // 发送消息到iframe
    console.log('开始发送高亮数据到iframe...');
    iframeRef.value.contentWindow.postMessage(
      serializableData,
      '*' // 使用通配符，确保能正确通信
    );

    // 更新上次发送的数据
    lastSentData.value = dataString;

    console.log('✅ 高亮数据发送成功:', {
      totalAreas: highlightData.length,
      firstPage: highlightData[0][0],
      targetOrigin: '*',
      data: serializableData,
    });

    // 发送完成后，延迟重置发送状态
    setTimeout(() => {
      isSendingHighlight.value = false;
    }, 1000);
  } catch (error) {
    console.error('❌ 发送高亮数据失败:', {
      error: error,
      errorType: error instanceof Error ? error.name : 'Unknown',
      errorMessage: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
    // 发送失败时也需要重置发送状态
    isSendingHighlight.value = false;
  }
};

// 处理来自iframe的消息
const handleIframeMessage = (event: MessageEvent) => {
  console.log('收到来自iframe的消息:', event.data);

  if (event.data?.action === 'viewerLoaded') {
    console.log('✅ PDF viewer已加载完成，准备发送高亮数据');
    // PDF viewer已加载完成，发送高亮数据
    sendHighlightData();
  } else if (event.data?.action === 'highlightSuccess') {
    console.log('✅ PDF viewer高亮操作成功:', event.data.details);
  } else if (event.data?.action === 'highlightError') {
    console.error('❌ PDF viewer高亮操作失败:', event.data.error);
  }
};

// 监听iframe加载完成
const handleIframeLoad = () => {
  console.log('✅ iframe已加载完成，等待内部初始化...');
  // 等待iframe内部初始化完成
  setTimeout(() => {
    console.log('⌛ 尝试发送高亮数据（iframe加载后延迟）');
    sendHighlightData();
  }, 1000);
};

onMounted(() => {
  window.addEventListener('message', handleIframeMessage);
});

onUnmounted(() => {
  window.removeEventListener('message', handleIframeMessage);
  // 重置状态
  isViewerLoaded.value = false;
  isSendingHighlight.value = false;
  lastSentData.value = '';
});
</script>

<template>
  <div class="container w-full h-full">
    <iframe
      v-if="pdfUrl"
      ref="iframeRef"
      :src="pdfUrl"
      sandbox="allow-scripts allow-same-origin"
      style="width: 100%; height: 100%"
      @load="handleIframeLoad"></iframe>
    <el-empty class="w-full h-full" v-else />
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  min-width: 0; /* flex 子元素可收缩，避免撑开父级导致横向滚动 */
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
}

.empty {
  width: 100%;
  height: 100%;
  text-align: center;
  font-size: 20px;
  color: #ccc;
}
</style>
