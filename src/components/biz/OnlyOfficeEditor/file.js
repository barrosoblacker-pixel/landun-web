//1,先将base64转换为blob
export function dataURLtoBlob(dataurl) {
    var arr = dataurl.split(','),
    mime = arr[0].match(/:(.*?);/)[1],
    bstr = atob(arr[1]),
    n = bstr.length,
    u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }
  //2,再将blob转换为file
  export function blobToFile(theBlob, fileName){
    theBlob.lastModifiedDate = new Date();  // 文件最后的修改日期
    theBlob.name = fileName;                // 文件名
    return new File([theBlob], fileName, {type: theBlob.type, lastModified: Date.now()});
  }
  
  // 使用示例
  export function base64toFile(baseUrl,fileName) {
    // 1.先转为 blob格式  file.content是此文件的base64格式 
    let blob =  dataURLtoBlob(baseUrl);
   
    // 2，在转为 file类型
    let file = blobToFile(blob,fileName);
    
    return file
    // 3,上传...
  }

  /**
 * 根据文件扩展名获取文档类型
 * @param {string} extension - 文件扩展名 (例如: "doc", "pptx", "csv")
 * @returns {string|null} - 返回文档类型 ("word", "slide", "cell", "pdf", "diagram")，如果未找到则返回 null
 */
export function getDocTypeByExtension(extension) {
  //文档类型映射
  const typeMapping = {
    word: [
      'doc',
      'docm',
      'docx',
      'dot',
      'dotm',
      'dotx',
      'epub',
      'fb2',
      'fodt',
      'htm',
      'html',
      'mht',
      'mhtml',
      'odt',
      'ott',
      'pages',
      'rtf',
      'stw',
      'sxw',
      'txt',
      'wps',
      'wpt',
      'xml',
    ],
    cell: ['csv', 'et', 'ett', 'fods', 'numbers', 'ods', 'ots', 'sxc', 'xls', 'xlsb', 'xlsm', 'xlsx', 'xlt', 'xltm', 'xltx', 'xml'],
    slide: ['dps', 'dpt', 'fodp', 'key', 'odp', 'otp', 'pot', 'potm', 'potx', 'pps', 'ppsm', 'ppsx', 'ppt', 'pptm', 'pptx', 'sxi'],
    pdf: ['djvu', 'docxf', 'oform', 'oxps', 'pdf', 'xps'],
    diagram: ['vsdm', 'vsdx', 'vssm', 'vssx', 'vstm', 'vstx'],
  };

  // 2. 预处理输入：去除点号(.)并转为小写，防止传入 ".doc" 或 "DOC" 导致匹配失败
  if (!extension) return null;
  const cleanExt = extension.toLowerCase().replace(/^\.+/, '');

  // 3. 构建反向查找缓存 (实际项目中建议将此对象提取到函数外部全局定义，避免每次调用都重建)
  // 这里为了函数独立性，在内部动态构建一次（或者你可以手动展开这个对象）
  const extToTypeMap = {};

  for (const [type, extensions] of Object.entries(typeMapping)) {
    extensions.forEach((ext) => {
      extToTypeMap[ext] = type;
    });
  }

  // 4. 返回结果
  return extToTypeMap[cleanExt] || 'word';
}