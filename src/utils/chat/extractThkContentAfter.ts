// 如果有 </think> 标签，则把 </think> 之后的 内容从 content 中返回
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractThkContentAfter(content: string, reference?: { chunks?: any[] }) {
  let result = content;
  if (content.includes('</think>')) {
    const regex = /<\/think>(.*)/s;
    const matchResult = content.match(regex);
    // 把这些内容从 content 中移除
    result = matchResult?.[1] ?? '';
  }

  // 兼容 RAGFlow 的 ##1$$ 引用格式，统一转换为 [ID:1]
  result = result.replace(/(#{2}[0-9\u0660-\u0669\u06f0-\u06f9]+\${2})/g, (match) => `[ID:${match.slice(2, -2)}]`);

  // 替换[ID:x]格式为带有Popover和Icon的HTML或图片标签
  result = result.replace(/\[ID:(\d+)\]/g, (_match: string, id: string) => {
    // 确保即使reference不存在，也能替换为默认图标
    if (!reference || !reference.chunks) {
      // reference不存在或不完整，直接返回图标
      return `<el-icon class="${id}"><Warning /></el-icon>`;
    }

    const chunkId = parseInt(id);
    // 查找对应的chunk
    const chunks = reference.chunks;
    const chunk = chunks[chunkId];

    if (!chunk) {
      // 找不到对应的chunk，直接返回图标
      return `<el-icon class="${id}"><Warning /></el-icon>`;
    }

    // 构建 data-chunk-id 属性
    const dataChunkId = `data-chunk-id="${chunkId}"`;

    // 根据 doc_type 返回不同的标签
    if (chunk.doc_type === 'image' && chunk.image_id) {
      // 返回带有 image_id 的 img 标签
      return `<img ${dataChunkId} image_id="${chunk.image_id}" alt="图片" class="reference-image" />`;
    }

    // 默认返回图标（针对非图片类型的 chunk）
    return `<el-icon class="${id}"><Warning /></el-icon>`;
  });

  // 处理图片 Markdown 语法，将其转换为纯文本占位符
  // 1. 处理自定义文档图片：![alt](/v1/document/image/xxx) -> (IMAGE_ID:xxx)
  result = result.replace(/!\[(.*?)\]\((.*?\/v1\/document\/image\/([^?)]+).*?)\)/g, (_match, _alt, _url, imageId) => {
    return `(IMAGE_ID:${imageId})`;
  });

  // 2. 处理通用 API 图片路径：![alt](/api/v1/...) -> (IMAGE_URL:/api/v1/...)
  result = result.replace(/!\[(.*?)\]\((.*?\/api\/v1\/([^?)]+).*?)\)/g, (_match, _alt, url) => {
    return `(IMAGE_URL:${url})`;
  });

  // 3. 处理可能直接返回的 <img> 标签 (针对 mineru 等输出)
  result = result.replace(/<img.*?src=["'](\/api\/v1\/[^"']+)["'].*?>/g, (_match, url) => {
    return `(IMAGE_URL:${url})`;
  });

  return result;
}
