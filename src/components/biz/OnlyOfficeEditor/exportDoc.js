import docxtemplater from 'docxtemplater';
import PizZip from 'pizzip';
import { ElMessage } from 'element-plus';
import { saveAs } from 'file-saver';
import { defile } from '@/utils/jsencrypt';
import ImageModule from 'docxtemplater-image-module-free';
// import ImageModule from 'docxtemplater-image-module'
/**
 * 根据提供的 Word 模板文件对象和数据，生成并导出填充后的 .docx 文档
 *
 * 该函数利用 `docxtemplater` 和 `PizZip` 库解析 Word 模板（.docx 文件），将传入的数据（文本、图片等）填充到模板中，
 * 并支持通过回调函数返回生成结果或直接触发浏览器下载。
 *
 * @param {File} file - Word 模板文件对象（.docx 格式），必须提供
 * @param {Object} data - 要填充到模板中的数据对象，支持文本替换和图片插入
 *                       示例：{ name: "张三", avatar: "data:image/png;base64,..." }
 * @param {string} zipName - 导出的文件名（不包含扩展名），最终文件名为 `${zipName}.docx`
 * @param {Function} [callBack] - 可选的回调函数，用于接收处理结果
 *                                回调参数为 (blob: Blob, filename: string) 成功时，或 (null, error: Error) 失败时
 * @param {boolean} [autoSave=true] - 是否自动触发浏览器保存下载文件（使用 FileSaver.js 的 saveAs）
 *                                    若为 false，则仅执行回调，不自动下载
 *
 */
/**
 * 将base64格式的数据转为ArrayBuffer
 * @param {Object} dataURL base64格式的数据
 */
function base64ToArrayBuffer(base64) {
  // 去除 data URL 前缀（如：data:image/png;base64,）
  const base64String = base64.split(',')[1] || base64;

  const binaryString = atob(base64String); // 解码 Base64
  const len = binaryString.length;
  const bytes = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  return bytes.buffer; // 返回 ArrayBuffer
}

export const exportDocxByFileObj = (file, data, zipName, callBack, autoSave) => {
  if (!file) {
    console.error('File is required');
    return;
  }
  const reader = new FileReader();
  reader.onload = async function (event) {
    try {
      const content = event.target.result;
      const zip = new PizZip(content);
      // 图片模块配置：处理 ${{%logo}} 这类模板
      // ======================
      const imageModule = new ImageModule({
        // 获取图像二进制数据
        getImage: function (tagValue) {
          return base64ToArrayBuffer(tagValue);
        },

        // 设置图片尺寸（可动态返回 [width, height]）
        getSize(img, tagValue, tagName) {
          let label = tagName + '_SIZE';
          return data[label] || [100, 100];
          // return [40,30]
        },
      });

      // ======================
      // 创建 docxtemplater 实例
      // ======================
      const doc = new docxtemplater(zip, {
        delimiters: {
          start: '${{',
          end: '}}',
        },
        modules: [imageModule],
        nullGetter: () => '', // null/undefined 返回空字符串
        paragraphLoop: true,
        linebreaks: true,
      });
      // doc.setData(data)
      // 渲染模板
      doc.render(data);

      // 生成 blob
      const out = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });

      // 处理回调和下载
      try {
        const blob = await out;
        callBack(blob, `${zipName}.docx`);

        if (autoSave) {
          saveAs(blob, `${zipName}.docx`);
        }
      } catch (err) {
        console.error('生成 blob 失败:', err);
        callBack(null, err);
      }
    } catch (error) {
      console.error('生成 Word 文档失败:', error);
      // properties.errors[0]?.properties.explanation
      const errorMsg = error?.properties?.errors?.[0]?.properties?.explanation || '未知错误';
      const message = `导出失败！检查模板配置后重试<br>错误信息：${errorMsg.replace(/\n/g, '<br>')}`;
      ElMessage.warning({
        message,
        dangerouslyUseHTMLString: true,
      });
      if (callBack) {
        callBack(null, error);
      } else {
        // 如果你用了 Element Plus
        // ElMessage.error('生成失败: ' + error.message);
      }
    }
  };

  // 读取失败处理
  reader.onerror = function (error) {
    console.error('读取文件失败:', error);
    if (callBack) {
      callBack(null, error);
    }
  };

  // 开始读取文件
  reader.readAsArrayBuffer(file);
};
// 文件url获取file对象
export async function getFileFromUrl(url, filename) {
  // 解密文件
  const response = await fetch(defile(url || ''));
  const blob = await response.blob();
  // 使用 Blob 构造 File 对象
  const file = new File([blob], filename, { type: blob.type });
  return file;
}
export async function exportTemplate(url, data, zipName, callBack, autoSave) {
  let file = await getFileFromUrl(url, zipName);
  await exportDocxByFileObj(file, data, zipName, callBack, autoSave);
}
// 文件url获取base64格式
export function getBase64FromUrl(url) {
  return fetch(url)
    .then((response) => response.blob())
    .then((blob) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    });
}
/**
 * 将对象中所有空值（null, undefined, '', [], {}）转换为空字符串 ""
 * 但保留 0、'0'、false 等非空值
 * 支持嵌套对象和数组
 * @param {Object|Array} obj - 输入对象或数组
 * @returns {Object|Array} 新对象，空值已转为 ""
 */
export function convertEmptyToEmptyString(obj) {
  // 判断是否为空值（不包括 0、'0'、false）
  function isEmpty(value) {
    if (value === null || value === undefined) {
      return true;
    }

    if (typeof value === 'string' && value === '') {
      return true; // 原本就是空字符串也视为“空”
    }

    if (Array.isArray(value) && value.length === 0) {
      return true;
    }

    if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) {
      return true;
    }

    return false;
  }

  // 递归处理
  if (Array.isArray(obj)) {
    return obj.map((item) => {
      if (isEmpty(item)) {
        return '';
      } else if (typeof item === 'object' && item !== null) {
        return convertEmptyToEmptyString(item);
      }
      return item;
    });
  }

  if (typeof obj === 'object' && obj !== null) {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      if (isEmpty(value)) {
        result[key] = '';
      } else if (typeof value === 'object' && value !== null) {
        result[key] = convertEmptyToEmptyString(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  // 原始值（非对象、非数组）
  return isEmpty(obj) ? '' : obj;
}
