import { ElMessage } from 'element-plus';
import { useAppStore } from '@/store/app';
import { pdfViewByType } from '@/utils/utils';
import { previewDocx } from '@/utils/file';

function getFileExt(url: string) {
  try {
    const u = new URL(url, 'http://dummy');
    const extFromQuery = u.searchParams.get('ext');
    if (extFromQuery) return extFromQuery.toLowerCase();
  } catch {
    // ignore
  }
  const clean = url.split('#')[0].split('?')[0];
  return (clean.match(/\.([^./]+)$/)?.[1] || '').toLowerCase();
}

/**
 * Chat 模块专用预览方法：
 * - url 为可直接访问的明文地址（不需要 defile 解密）
 */
export function handleChatPreview(url: string, fileName?: string, noExt?: boolean) {
  if (!url) return ElMessage.warning('文件不存在或损坏');

  if (noExt) {
    window.open(url, fileName);
    return;
  }

  const ext = getFileExt(url);
  const { updateIsShowViewer, updateUrlList } = useAppStore();
  if (ext === 'pdf') {
    pdfViewByType({ file: url, page: 1 });
    return;
  }
  if (['gif', 'tif', 'jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
    updateUrlList([`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`]);
    updateIsShowViewer(true);
    return;
  }
  if (['docx', 'xls', 'xlsx', 'doc'].includes(ext)) {
    previewDocx(url, fileName);
    return;
  }
  ElMessage.warning('暂不支持预览');
}
