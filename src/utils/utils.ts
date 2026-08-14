/* eslint-disable @typescript-eslint/no-explicit-any */
import { ElLoading, ElMessage } from 'element-plus';
import { defile } from './jsencrypt';
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading.mjs';
import { downloadFile } from '@/data/globalData';
import FileSaver from 'file-saver';
import { blobValidate } from './toolsValidate';
import { HttpStatus } from '@/enums/respEnum';

// pdf文件预览方式
export const pdfViewByType = ({ file }: { file: string; page: number }) => {
  const apiEnv = import.meta.env.VITE_SERVICE_API;
  const initBaseUrl = `${apiEnv}/preview/web/viewer.html?file=`;
  window.open(initBaseUrl + encodeURIComponent(file));
};
const { updateIsShowViewer, updateUrlList } = useAppStore();
export const viewPdfViewByType = (url: string) => {
  if (!url) return ElMessage.warning('文件不存在或损坏');
  if ((defile(url).match(/\.([^.]*)$/)?.[1] || '') === 'pdf') {
    pdfViewByType({ file: defile(url), page: 1 });
  } else if (['gif', 'tif', 'jpg', 'jpeg', 'png'].includes(defile(url).match(/\.([^.]*)$/)?.[1] || '')) {
    updateUrlList([defile(url)]);
    updateIsShowViewer(true);
  } else ElMessage.warning('暂不支持预览');
};
// 附件支持----指定文件名称
export const downloadFileByName = (url?: string, fileName?: string) => {
  if (url) {
    const decodedUrl = defile(url);
    // 对图片类型的请求加上随机时间戳，防止浏览器缓存导致的跨域问题 (CORS cache issue)
    const isImage = /\.(gif|jpg|jpeg|png|webp|svg)/i.test(decodedUrl);
    const fetchUrl = isImage ? (decodedUrl.includes('?') ? `${decodedUrl}&_t=${Date.now()}` : `${decodedUrl}?_t=${Date.now()}`) : decodedUrl;

    fetch(fetchUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName || 'download'; // 设置默认文件名或使用提供的文件名
        document.body.appendChild(link); // 在某些浏览器中需要将元素添加到DOM中才能触发点击事件
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href); // 释放之前创建的对象URL
      })
      .catch((error) => {
        console.error('Fetch下载失败，尝试降级跳转下载:', error);
        // 降级处理：直接通过浏览器跳转打开链接
        const link = document.createElement('a');
        link.href = decodedUrl;
        link.target = '_blank';
        link.download = fileName || 'download';
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
  } else {
    ElMessage.warning('文件未上传或已损坏，请重新上传');
  }
};

// 对象枚举tags标签转换方法
export const objectToTagsEnum = (enumObj: Record<string, { type: ElTagType | CustomTagType; label: string; class?: string }>) => {
  const newArr: DictDataOption[] = [];
  Object.keys(enumObj).map((item) => {
    const o = enumObj[item];
    newArr.push({ value: item, label: o?.label, elTagType: o.type });
  });
  return newArr?.length ? newArr : [];
};

type TreeItem<T, C extends string> = T & {
  [K in C]: TreeItem<T, C>[];
};

// 树形平铺数据转换tree结构list
export const arrayToTree = <T extends Record<string, any>>(
  arr: T[],
  idField: string = 'id',
  parentField: string = 'parentId',
  childrenField: string = 'children'
): TreeItem<T, typeof childrenField>[] => {
  const result: TreeItem<T, typeof childrenField>[] = [];
  const itemMap: Record<string, TreeItem<T, typeof childrenField>> = {};

  // 初始化 itemMap
  arr.forEach((item) => {
    const id = item[idField as keyof T] as unknown as string;
    itemMap[id] = {
      ...item,
      [childrenField]: [],
    } as TreeItem<T, typeof childrenField>;
  });

  // 构建树形结构
  arr.forEach((item) => {
    const id = item[idField as keyof T] as unknown as string;
    const parentId = item[parentField as keyof T] as unknown as string | null;

    if (parentId === null || !(parentId in itemMap)) {
      result.push(itemMap[id]);
    } else {
      itemMap[parentId][childrenField].push(itemMap[id]);
    }
  });

  return result;
};
// 对象枚举转换方法
export const objectToEnum = (enumObj: Record<string, string>) => {
  const newArr: OptionsTypes[] = [];
  Object.keys(enumObj).map((item) => {
    newArr.push({ value: item, label: enumObj[item] });
  });
  return newArr?.length ? newArr : [];
};

// 数字转大写文本
export function toChineseNumber(num: number) {
  const chineseNumbers = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const chineseUnits = ['', '十', '百', '千', '万', '十', '百', '千', '亿'];

  if (num === 0) return chineseNumbers[0]; // 特殊处理0

  let result = '';
  let unitIndex = 0;

  while (num > 0) {
    const digit = num % 10; // 获取当前位数字
    if (digit !== 0) {
      result = chineseNumbers[digit] + chineseUnits[unitIndex] + result;
    } else {
      // 避免连续多个"零"的情况
      if (result.charAt(0) !== '零') {
        result = chineseNumbers[digit] + result;
      }
    }
    num = Math.floor(num / 10); // 去掉最低位
    unitIndex++;
  }

  // 去掉开头可能出现的"一十"中的"一"
  if (result.startsWith('一十')) {
    result = result.slice(1);
  }

  return result;
}

// 账号隐藏
export function formatAccount(account: string) {
  // 如果账号中包含 "X"
  if (account.includes('X')) {
    // 保留后 5 位，前面的字符隐藏
    const hiddenPart = '*'.repeat(account.length - 5);
    return hiddenPart + account.slice(-5);
  } else {
    // 保留前 6 位和后 4 位，中间部分用 * 替换
    if (account.length <= 10) {
      // 如果账号长度小于等于 10，直接返回原账号
      return account;
    }
    const start = account.slice(0, 6); // 前 6 位
    const end = account.slice(-4); // 后 4 位
    const hiddenPart = '*'.repeat(account.length - 10); // 中间隐藏部分
    return start + hiddenPart + end;
  }
}

// 手机号隐藏
export function hidePhone(phone?: string): string {
  phone = String(phone);
  const pattern = /^1[3|4|5|6|7|8|9][0-9]\d{8}$/;
  if (pattern.test(phone) && phone.length) {
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  } else {
    // ElMessage.warning('手机号不合法');
    return '-';
  }
}

// 获取文件后缀
export function getFileExtension(fileName: string) {
  const match = fileName.match(/\.([^.]+)$/);
  return match ? (match[1] ?? '') : '';
}

/**
 * 参数处理
 * @param {*} params  参数
 */
export const tansParams = (params: any) => {
  let result = '';
  for (const propName of Object.keys(params)) {
    const value = params[propName];
    const part = encodeURIComponent(propName) + '=';
    if (value !== null && value !== '' && typeof value !== 'undefined') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && value[key] !== '' && typeof value[key] !== 'undefined') {
            const params = propName + '[' + key + ']';
            const subPart = encodeURIComponent(params) + '=';
            result += subPart + encodeURIComponent(value[key]) + '&';
          }
        }
      } else {
        result += part + encodeURIComponent(value) + '&';
      }
    }
  }

  return result;
};

let downloadLoadingInstance: LoadingInstance;
// 通用导出方法
export async function download(url: string, params: unknown, customName?: string) {
  downloadLoadingInstance = ElLoading.service({ text: '正在下载数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' });
  await downloadFile(url, params)
    .then(async (resp) => {
      const isLogin = blobValidate(resp);
      if (isLogin) {
        const blob = new Blob([resp.data]);
        const fileName = getFileNameFromContentDisposition(resp.headers['content-disposition']);
        FileSaver.saveAs(blob, customName ?? fileName);
      } else {
        const resText = await resp.data.text();
        const rspObj = JSON.parse(resText);
        const errMsg = HttpStatus[rspObj.code] || rspObj.msg || HttpStatus[1];
        ElMessage.error(errMsg);
      }
      downloadLoadingInstance.close();
    })
    .catch((r: any) => {
      console.error(r);
      ElMessage.error('下载文件出现错误，请联系管理员！');
      downloadLoadingInstance.close();
    });
}

function getFileNameFromContentDisposition(header: string) {
  if (!header) return 'unknown filename';

  return (
    header
      .split(';')
      .map((part) => part.trim())
      .reduce((filename: string, part: string) => {
        if (filename) return filename;

        const [key, value] = part.split('=');
        if (!key || !value) return '';

        const keyLower = key.trim().toLowerCase();
        const valueTrimmed = value.trim().replace(/^['"]|['"]$/g, '');

        if (keyLower === 'filename*') {
          try {
            const [charset, , encoded] = valueTrimmed.split("'");
            return charset === 'UTF-8' ? decodeURIComponent(encoded) : '';
          } catch {
            return '';
          }
        }

        if (keyLower === 'filename') {
          try {
            return decodeURIComponent(valueTrimmed);
          } catch {
            return valueTrimmed;
          }
        }

        return '';
      }, '') || 'unknown filename'
  );
}

import { v4 as uuidv4 } from 'uuid';
import { router } from '@/router';
import { useAppStore } from '@/store/app';
// 生成一个纯数字随机数uuid--函数
export const madeUUIDidem = () => {
  const numericPart = uuidv4().replace(/\D/g, '');
  return Number(numericPart.slice(0, 15));
  // const timestamp = String(performance.now()).replace('.', ''); // 当前时间戳
  // const randomPart = Math.floor(Math.random() * 1000); // 生成一个9位的随机数字
  // return Number(`${timestamp}${randomPart}`.slice(0, 20)); // 将时间戳和随机数拼接起来
};

interface FileRule {
  fileName: string;
  type: string[];
  maxSize: number;
}

const FILE_RULES: FileRule[] = [
  {
    fileName: '图片',
    type: ['jpg', 'png', 'jpeg', 'tif', 'gif'],
    maxSize: 5,
  },
  {
    fileName: '文件',
    type: ['pdf', 'psd', 'cdr', 'doc', 'docx'],
    maxSize: 100,
  },
  {
    fileName: '表格文件',
    type: ['xls', 'xlsx'],
    maxSize: 5,
  },
  {
    fileName: '视频',
    type: ['MP4'],
    maxSize: 300,
  },
];
export function checkFileSize(type: string, size: number) {
  const res = FILE_RULES.filter((item) => item.type.includes(type.toLowerCase()));
  let flag = true;
  if (res[0]) {
    if (res[0].maxSize < size) {
      flag = false;
      ElMessage({
        message: `${res[0].fileName}大小不能超过${res[0].maxSize}MB`,
        type: 'error',
      });
    }
  }
  return flag;
}

// 发起在线论证
export function windowOpenOnlineLetter() {
  const path = router.resolve({ path: '/onlineLetter' });
  window.open(path.href, 'ONLINE_REVIEW');
}

interface Person {
  [key: string]: any;
}

/**
 * 格式化人员列表：根据 userList 中是否存在对应人员，决定返回 id 列表或 name 列表
 * @param personList 要格式化的人员数组
 * @param userList 当前系统用户列表（用于匹配是否存在）
 * @param idKey 用于匹配和提取 ID 的键名，默认 'userId'
 * @param nameKey 用于提取名称的键名，默认 'name'
 * @param separator 名称拼接的分隔符，默认 ','
 * @returns 拼接后的字符串（id 直接连或 name 用分隔符连接）
 */
export function formatPersonList(
  personList: Person[] | null | undefined,
  userList: Person[],
  idKey: keyof Person = 'userId' as keyof Person,
  nameKey: keyof Person = 'name' as keyof Person,
  separator: string = ','
) {
  if (!personList?.length) return '';
  const hasMatch = personList.some((p) => userList.some((u) => u[idKey] === p[idKey]));
  return hasMatch ? personList.map((p) => p[idKey]).join(separator) : personList.map((p) => p[nameKey]).join(separator);
}

// 日期格式化---将秒转换为时分秒格式
export function formatSecondsWithJS(seconds: number) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    // 大于等于1小时：显示"时:分:秒"
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    // 小于1小时：显示"分:秒"
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

// 判断是否是顶级管理员枚举
const isTopAdmin = (code: string) => {
  switch (code) {
    case 'CONSTRUCTION_SECTION':
      return '（顶级管理员）';
    case 'CONSTRUCTION_SECTION_REGULAR_USER':
      return '（普通用户）';
    case 'SUPERVISOR_SECTION':
      return '（顶级管理员）';
    case 'SUPERVISOR_SECTION_REGULAR_USER':
      return '（普通用户）';
    case 'CONSTRUCTION_COMPANY_SECTION':
      return '（顶级管理员）';
    case 'CONSTRUCTION_COMPANY_SECTION_REGULAR_USER':
      return '（普通用户）';
    default:
      return '';
  }
};
export { isTopAdmin };

/**
 * 比较两个数组是否相等。
 *
 * @param {Array} arr1 - 第一个数组。可以是普通数组或对象数组。
 * @param {Array} arr2 - 第二个数组。可以是普通数组或对象数组。
 * @param {string} [key] - 可选参数。如果数组中包含对象，可以通过此参数指定需要比较的对象属性。
 *                         如果未提供，则直接比较数组中的每一项。
 * @returns {number}
 *          - 返回 `1` 表示两个数组相等。
 *          - 返回 `2` 表示两个数组不相等（长度不同或内容不同）。
 */
export function compareArrays(arr1: Array<any>, arr2: Array<any>, key: string): number {
  // 检查两个数组的长度是否相等
  if (arr1.length !== arr2.length) {
    return 2; // 长度不同，直接返回 2
  }

  // 遍历数组进行比较
  for (let i = 0; i < arr1.length; i++) {
    const value1 = key ? arr1[i][key] : arr1[i]; // 如果有 key，则取对象的属性值
    const value2 = key ? arr2[i][key] : arr2[i];

    // 如果发现不相等的元素，返回 2
    if (value1 !== value2) {
      return 2;
    }
  }

  // 如果所有元素都相等，返回 1
  return 1;
}

// 时间戳转换
export function convertToTimestamp(timeStr: string) {
  // 注意：加上时区偏移 +08:00 来确保是北京时间
  const date = new Date(timeStr + '+08:00');

  // 获取毫秒级时间戳
  const timestampMs = date.getTime();
  return timestampMs;
  // // 获取秒级时间戳
  // const timestampSec = Math.floor(timestampMs / 1000);

  // this.timestamp = timestampSec; // 或者使用 timestampMs
}
