import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { documentGet, documentImage, hazardIdentImage } from '@/api';
import type { AnyObject } from 'typescript-api-pro';
import type { MessageItem } from '@/composables/chat/useChatStream';

export function useChatLogic(isHazardIdent = false) {
  const imageUrlCache = ref<AnyObject>({});
  const pendingRequests = ref<AnyObject>({});

  const preview = ref(false);
  const dialogPreviewUrl = ref('');
  const positionsLocation = ref([]);

  // 关闭预览时释放 blob URL，避免内存泄漏
  watch(preview, (isOpen) => {
    if (!isOpen && dialogPreviewUrl.value?.startsWith('blob:')) {
      URL.revokeObjectURL(dialogPreviewUrl.value);
      dialogPreviewUrl.value = '';
    }
  });

  // 复制内容功能 (fallback)
  const fallbackCopy = (text: string) => {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.fontSize = '12pt';
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    input.style.top = '0px';
    input.setAttribute('readonly', 'readonly');
    document.body.appendChild(input);
    input.select();
    input.setSelectionRange(0, input.value.length);
    try {
      const result = document.execCommand('copy');
      if (result) {
        ElMessage.success('复制成功');
      } else {
        ElMessage.error('复制失败');
      }
    } catch {
      ElMessage.error('复制失败');
    }
    document.body.removeChild(input);
  };

  // 复制内容功能
  const handleCopyContent = (content: string) => {
    if (!content) {
      ElMessage.warning('没有内容可复制');
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(content)
        .then(() => {
          ElMessage.success('复制成功');
        })
        .catch((err) => {
          console.warn('navigator.clipboard 失败，尝试 fallback: ', err);
          fallbackCopy(content);
        });
    } else {
      fallbackCopy(content);
    }
  };

  // 获取引用图片：接口返回二进制数据，转成 objectURL 缓存
  const documentImageFunc = async (imageId: string) => {
    if (imageUrlCache.value[imageId]) {
      return imageUrlCache.value[imageId];
    }
    if (pendingRequests.value[imageId]) {
      return pendingRequests.value[imageId];
    }
    const request = (async () => {
      try {
        const blob = isHazardIdent ? await hazardIdentImage(imageId) : await documentImage(imageId);
        const url = URL.createObjectURL(blob);
        imageUrlCache.value[imageId] = url;
        return url;
      } catch (error) {
        console.error('获取图片失败:', error);
        return '';
      } finally {
        delete pendingRequests.value[imageId];
      }
    })();
    pendingRequests.value[imageId] = request;
    return request;
  };

  // 预加载历史消息中的图片
  const preloadImages = async (bubbleItems: MessageItem[]) => {
    for (const item of bubbleItems) {
      // 1. 扫描附件中的图片
      if (item.reference?.chunks) {
        for (const chunk of item.reference.chunks) {
          if (chunk.doc_type === 'image' && chunk.image_id) {
            await documentImageFunc(chunk.image_id);
          }
        }
      }
      // 2. 扫描正文 Markdown 中的图片 ID
      const content = item.content || '';
      const imgRegex = /!\[.*?\]\((.*?\/v1\/document\/image\/(.*?))\)/g;
      let match;
      while ((match = imgRegex.exec(content)) !== null) {
        const imageId = match[2];
        if (imageId) {
          await documentImageFunc(imageId);
        }
      }
    }
  };

  // 预览图片 (PdfPreview)
  const handlePreviewImg = async (props: { positions?: string; document_id?: string }) => {
    if (!props.document_id) {
      return;
    }
    const positions = JSON.parse(props.positions || '[]');
    preview.value = true;
    try {
      const blob = await documentGet(props.document_id);
      const url = URL.createObjectURL(blob);
      dialogPreviewUrl.value = url;
      positionsLocation.value = positions;
    } catch (error) {
      console.error('获取文件原图失败:', error);
      ElMessage.error('获取图片失败');
    }
  };

  return {
    imageUrlCache,
    pendingRequests,
    preview,
    dialogPreviewUrl,
    positionsLocation,
    handleCopyContent,
    documentImageFunc,
    preloadImages,
    handlePreviewImg,
  };
}
