// 根据能力配置的 accent 字段解析展示色，未配置时回退到平台主蓝色。
export function resolveCapabilityColor(capability) {
  const map = {
    slate: '#475569',
    blue: '#1677ff',
    sky: '#0ea5e9',
    cyan: '#0891b2',
    violet: '#7c3aed',
    purple: '#7c3aed',
    indigo: '#4f46e5',
    green: '#16a34a',
    emerald: '#059669',
  };
  return map[capability?.accent] || '#1677ff';
}

// 从不同消息字段中取出最终可渲染文本。
export function getMessageText(message) {
  return message.displaycontent || message.content || message.text || '';
}

// 兼容 RAGFlow 返回格式：把转义公式和引用标记转换为本项目 markdown 渲染可识别的格式。
export function normalizeRagflowMarkdown(content) {
  return String(content || '')
    .replace(/(#{2}[0-9\u0660-\u0669\u06f0-\u06f9]+\${2})/g, (match) => `[ID:${match.slice(2, -2)}]`)
    .replace(/\\\[([\s\S]*?)(?<![a-zA-Z])\\\]/g, (_match, formula) => `$$${formula}$$`)
    .replace(/\\\(([\s\S]*?)(?<![a-zA-Z])\\\)/g, (_match, formula) => `$${formula}$`);
}

// 判断附件是否为图片，支持 extension、文件名、preview_url 和 mime_type 多种来源。
export function isImageFile(file) {
  const rawType = String(file.type || file.kind || file.artifact_kind || file.mime_type || file.mimeType || '').toLowerCase();
  if (rawType === 'image' || rawType.startsWith('image/')) return true;

  let ext = String(file.extension || file.name?.split('.').pop() || '')
    .toLowerCase()
    .replace(/^\./, '');

  if (!ext) {
    const previewUrl = file.preview_url || file.previewUrl || file.local_preview_url || file.url || file.download_url || file.file_url || '';
    const urlWithoutQuery = String(previewUrl).split('?')[0].split('#')[0];
    ext = urlWithoutQuery.split('.').pop().toLowerCase();
  }

  return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext) || String(file.mime_type || file.mimeType || '').startsWith('image/');
}

// 将文本中的图片占位符解析为 text/image/url 片段。
export function splitMessageContent(content) {
  if (!content) return [];

  // RAGFlow 会把图片以 markdown 或占位符形式夹在正文里；拆成片段后模板可分别渲染文本和图片。
  const normalizedContent = String(content)
    .replace(/!\[.*?\]\((.*?)\)/g, '(MARKDOWN_IMG:$1)')
    .replace(/(^|\s)((?:https?:\/\/[^\s)]+|\/api\/images\/[^\s)]+|api\/images\/[^\s)]+)(?:\.(?:jpg|jpeg|png|gif|bmp|webp)(?:\?[^\s)]*)?|[^\s)]*))/gi, (match, prefix, url) => {
      const cleanUrl = String(url || '').trim();
      const isImageEndpoint = /(^|\/)api\/images\//i.test(cleanUrl);
      const hasImageExt = /\.(jpg|jpeg|png|gif|bmp|webp)(\?|#|$)/i.test(cleanUrl);
      return isImageEndpoint || hasImageExt ? `${prefix}(IMAGE_URL:${cleanUrl})` : match;
    });
  const parts = normalizedContent.split(/\((IMAGE_ID|IMAGE_URL|MARKDOWN_IMG):([^)]+)\)/g);
  const result = [];

  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) result.push({ type: 'text', content: parts[i] });
    if (i + 2 < parts.length) {
      const type = parts[i + 1];
      const value = parts[i + 2];

      if (type === 'IMAGE_ID') {
        result.push({ type: 'image', id: value });
      } else if (type === 'IMAGE_URL') {
        result.push({ type: 'url', url: value });
      } else if (type === 'MARKDOWN_IMG') {
        const imageIdMatch = value.match(/\/(?:document\/image|images)\/([^/?]+)/);
        if (imageIdMatch && imageIdMatch[1]) {
          result.push({ type: 'image', id: imageIdMatch[1] });
        } else {
          result.push({ type: 'url', url: value });
        }
      }
    }
  }

  return result;
}

// 将图片片段转换为可访问 URL；IMAGE_ID 优先读取已缓存的 objectURL。
export function resolveImageSegmentUrl(segment, proxyUrl, imageUrlCache) {
  if (segment.type === 'url') {
    if (segment.url?.startsWith('http') || segment.url?.startsWith('data:image/')) return segment.url;
    return `${proxyUrl}${String(segment.url || '').startsWith('/') ? segment.url : `/${segment.url}`}`;
  }
  return imageUrlCache[segment.id] || '';
}

// 解析后端 reference 字段，兼容 JSON 字符串、数组、data/result 包裹等形态。
export function normalizeReference(reference) {
  if (!reference) return undefined;
  if (typeof reference === 'string') {
    try {
      return normalizeReference(JSON.parse(reference));
    } catch {
      return undefined;
    }
  }
  if (Array.isArray(reference)) return mergeReferenceList(reference);
  return reference.data || reference.result || reference;
}

function mergeReferenceList(list) {
  // 不同接口返回的 reference 结构存在数组/对象嵌套差异，先合并成统一的 chunks/doc_aggs。
  const normalizedList = list.map((item) => normalizeReference(item)).filter(Boolean);
  if (!normalizedList.length) return undefined;

  return normalizedList.reduce(
    (merged, item) => {
      const reference = item.data || item.result || item;
      merged.chunks.push(...toArray(reference.chunks || reference.chunk));
      merged.doc_aggs.push(
        ...toArray(reference.doc_aggs || reference.docAggs || reference.documents || reference.docs || reference.files || reference.docAgg)
      );
      merged.total += Number(reference.total || 0);
      return merged;
    },
    { chunks: [], doc_aggs: [], total: 0 }
  );
}

// 底部引用文件以 doc_aggs 为准；只有 doc_aggs 缺失时才从 chunks 兜底推导。
// 获取回答底部应展示的引用文件列表。
export function getReferenceDocuments(message) {
  const reference = normalizeReference(message.reference || message.referenceData);
  if (!reference) return [];

  const rawDocs = toArray(reference.doc_aggs || reference.docAggs || reference.documents || reference.docs || reference.files || reference.docAgg);
  const docs = rawDocs.map(normalizeReferenceDocument).filter((item) => item.doc_id || item.id);
  if (docs.length) return dedupeReferenceDocuments(docs);

  const chunkDocs = toArray(reference.chunks || reference.chunk)
    .map((chunk, index) => {
      const doc = chunk.document || {};
      const docId = chunk.document_id || chunk.doc_id || doc.doc_id || doc.id;
      if (!docId) return null;
      return normalizeReferenceDocument({
        ...doc,
        doc_id: docId,
        doc_name: chunk.doc_name || chunk.document_name || doc.doc_name || doc.document_name || doc.name || `引用文件 ${index + 1}`,
      });
    })
    .filter(Boolean);

  return dedupeReferenceDocuments(chunkDocs);
}

function normalizeReferenceDocument(doc) {
  // doc_aggs、chunks.document、历史消息中的字段命名不同，统一成页面使用的 id/doc_id/doc_name。
  return {
    ...doc,
    id: doc.id || doc.doc_id || doc.document_id,
    doc_id: doc.doc_id || doc.id || doc.document_id,
    doc_name: doc.doc_name || doc.name || doc.document_name || doc.file_name || doc.filename || '引用文件',
  };
}

// 去重引用文件，避免同一文档从 doc_aggs 和 chunks 中重复出现。
function dedupeReferenceDocuments(docs) {
  const seen = new Set();
  return docs.filter((doc) => {
    const key = doc.doc_id || doc.id;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// reference.chunks 是回答切片来源，补齐 document/thumbnail_id 供页面直接渲染。
// 获取回答引用切片，并补齐所属文档和缩略图 ID。
export function getReferenceChunks(message) {
  const reference = normalizeReference(message.reference || message.referenceData);
  const chunks = toArray(reference?.chunks || reference?.chunk);
  if (!chunks.length) return [];

  const docs = getReferenceDocuments({ reference });
  return chunks.map((chunk, index) => {
    const doc = chunk.document || {};
    const docId = chunk.document_id || chunk.doc_id || doc.doc_id || doc.id;
    const document =
      docs.find((item) => item.doc_id === docId || item.id === docId) ||
      (docId
        ? normalizeReferenceDocument({
            ...doc,
            doc_id: docId,
            doc_name: chunk.doc_name || chunk.document_name || doc.doc_name || doc.document_name || doc.name || `引用文件 ${index + 1}`,
          })
        : null);

    return {
      ...chunk,
      index,
      document,
      content: chunk.content || '',
      image_id: chunk.image_id || '',
      thumbnail_id: chunk.dataset_id && docId ? `${chunk.dataset_id}-thumbnail_${docId}.png` : '',
    };
  });
}

// 根据正文中的引用标记筛选真正被命中的切片。
export function getCitedReferenceChunks(message) {
  const chunks = getReferenceChunks(message);
  if (!chunks.length) return [];

  const ids = new Set();
  const rawContent = String(message.content || message.text || '');
  rawContent.replace(/\[ID:(\d+)\]/g, (_match, id) => {
    ids.add(Number(id));
    return _match;
  });
  // 增加对原始 RAGFlow 引用标志 ##x$$ 的识别匹配，以防未预先转换情况
  rawContent.replace(/##(\d+)\$\$/g, (_match, id) => {
    ids.add(Number(id));
    return _match;
  });

  const displayContent = String(message.displaycontent || '');
  displayContent.replace(/data-chunk-id=["'](\d+)["']|class=["'](\d+)["']/g, (_match, dataId, classId) => {
    ids.add(Number(dataId || classId));
    return _match;
  });

  return chunks.filter((chunk) => ids.has(chunk.index));
}

// 正文中的 Fig.x 只对应被 [ID:x] 命中的切片，底部文件也按这些切片反查，避免展示未引用文档。
// 根据命中的切片反查应展示的引用文件。
export function getCitedReferenceDocuments(message) {
  const citedChunks = getCitedReferenceChunks(message);
  if (!citedChunks.length) return [];

  const citedDocIds = new Set(
    citedChunks.map((chunk) => chunk.document_id || chunk.doc_id || chunk.document?.doc_id || chunk.document?.id).filter(Boolean)
  );
  const docs = getReferenceDocuments(message).filter((doc) => citedDocIds.has(doc.doc_id || doc.id));

  if (docs.length) return docs;
  return dedupeReferenceDocuments(citedChunks.map((chunk) => chunk.document).filter(Boolean));
}

// 将对象、数组或空值统一转换为数组，便于处理后端松散结构。
function toArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'object') return Object.values(value);
  return [];
}
