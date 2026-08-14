import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { chatUploadInfo, hazardIdentImage } from '@/api';
import { CHAT_PROXY_URL } from '@/utils/chat/request';
import type { FilesCardProps } from 'vue-element-plus-x/types/FilesCard';

export interface UploadConfig {
  allowExt?: string[];
  maxSize?: number;
}

export function useFileUpload(options: { mode: 'ragflow' | 'classify'; conversationId: string | (() => string); config?: UploadConfig }) {
  const { mode, conversationId, config } = options;

  const files = ref<FilesCardProps[]>([]);
  const showHeaderFlog = ref(false);

  // 允许的扩展名
  const allowExt = computed(() => {
    if (config?.allowExt) return config.allowExt;
    return mode === 'classify' ? ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] : ['txt', 'doc', 'docx', 'pdf', 'rtf', 'odt'];
  });

  // 最大文件大小 (默认 10MB)
  const maxFileSize = config?.maxSize || 10 * 1024 * 1024;

  const getConversationId = () => {
    return typeof conversationId === 'function' ? conversationId() : conversationId;
  };

  const handleUpload = async (file: File) => {
    try {
      const ext = (file.name?.split('.').pop() || '').toLowerCase();
      if (!allowExt.value.includes(ext)) {
        ElMessage.error(`仅支持上传：${allowExt.value.map((x) => `.${x}`).join('、')}`);
        return;
      }
      if (file.size > maxFileSize) {
        ElMessage.error(`文件大小不能超过 ${maxFileSize / (1024 * 1024)}MB`);
        return;
      }

      const res = await chatUploadInfo({
        conversation_id: getConversationId(),
        mode,
        file,
      });

      if (res.code === 0) {
        let imgUrl = '';
        let imgBlob: Blob | undefined = undefined;

        if (mode === 'classify') {
          try {
            const objectName = `${res.data.id}${res.data.extension}`;
            const blob = await hazardIdentImage(objectName);
            imgBlob = blob;
            if (blob.size > 0) {
              const reader = new FileReader();
              imgUrl = await new Promise<string>((resolve) => {
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(blob);
              });
            }
          } catch (e) {
            console.error('获取图片预览失败:', e);
          }
        } else {
          imgUrl = res.data.preview_url
            ? res.data.preview_url.startsWith('http')
              ? res.data.preview_url
              : `${CHAT_PROXY_URL}${res.data.preview_url}`
            : '';
        }

        files.value.push({
          ...res.data,
          originalData: res.data,
          uid: res.data.id,
          fileSize: res.data.size,
          // 根据文件后缀或模式决定 fileType，影响 UI 显示为图片预览还是文件卡片
          fileType: mode === 'classify' || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext) ? 'image' : 'file',
          imgFile: imgBlob,
          thumbUrl: imgUrl,
          url: imgUrl,
          showDelIcon: true,
          imgVariant: 'square',
          imgPreview: mode === 'classify' || ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext),
        });
        ElMessage.success('上传成功');
        return res.data;
      }
    } catch (error) {
      console.error('上传失败:', error);
      ElMessage.error('上传失败');
    }
  };

  const handleDeleteFile = (uid: string | number) => {
    files.value = files.value.filter((f) => f.uid !== uid);
    ElMessage.success('删除成功');
  };

  const clearFiles = () => {
    files.value = [];
  };

  return {
    files,
    showHeaderFlog,
    handleUpload,
    handleDeleteFile,
    clearFiles,
  };
}
