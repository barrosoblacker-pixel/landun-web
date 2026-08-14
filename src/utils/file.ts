import { saveAs } from 'file-saver';
import { pdfViewByType } from '@/utils/utils';
import { defile } from '@/utils/jsencrypt';
import { useAppStore } from '@/store/app';
import { requestForBlob } from './request';
import { ElMessage } from 'element-plus';

export async function download(url: string, filename?: string) {
  const response = await requestForBlob({
    url,
    method: 'GET',
  });

  saveAs(response.data, filename);
}
const { updateIsShowViewer, updateUrlList } = useAppStore();
// 文件预览
export const handlePreview = (url: string, fileName?: string) => {
  if (!url) return ElMessage.warning('文件不存在或损坏');
  // 文件类型转小写
  const fileType = (defile(url).match(/\.([^.]*)$/)?.[1] || '').toLowerCase();
  if (['pdf'].includes(fileType || '')) {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(fileType || '')) {
    updateUrlList([defile(url) + '?' + new Date().getTime()]);
    updateIsShowViewer(true);
  } else if (['docx', 'xls', 'xlsx', 'doc', 'pptx', 'ppt'].includes(fileType || '')) {
    previewDocx(url || '', fileName);
  } else ElMessage.warning('暂不支持预览');
};

// docx预览
export function previewDocx(filePath: string, fileName?: string) {
  const path = '/docxPreview';
  const url = new URL(path, window.location.origin);
  url.searchParams.append('filePath', filePath);
  url.searchParams.append('fileName', fileName || '预览');

  window.open(url.href, 'DOCX_PREVIEW');
}
// 预览xlsx
// export function previewXlsx(urlSolution: string) {
//   // 新窗口打开并切传入参数
//   const path = '/excelPreview';
//   const url = new URL(path, window.location.origin);
//   url.searchParams.append('url', urlSolution);
//   window.open(url.href);
// }
