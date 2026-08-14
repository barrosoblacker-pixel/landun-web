function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/**
 * 遍历指定 DOM 片段中的所有文本节点，将匹配关键字的内容用 <span> 包裹以实现高亮显示。
 * 该方法会修改传入的 DOM 结构。
 *
 * @param {Node} docFragment - DOM 节点片段（如 document.body 或某个元素节点）
 * @param {string} keyword - 需要高亮显示的关键字
 */
function highlightKeywordInTextNodes(docFragment, keyword) {
  if (!keyword || !docFragment) return;

  // 转义关键字，避免作为正则表达式时出错
  const escapedKeyword = escapeRegExp(keyword);

  // 构建一个不区分大小写、全局匹配的正则表达式
  const regex = new RegExp(`(${escapedKeyword})`, 'gi');

  /**
   * 递归遍历 DOM 节点树，处理文本节点并插入高亮内容
   *
   * @param {Node} node - 当前遍历的 DOM 节点
   */
  function traverseAndHighlight(node) {
    // 如果是文本节点
    if (node.nodeType === Node.TEXT_NODE) {
      const textContent = node.nodeValue;
      if (textContent && regex.test(textContent)) {
        // 替换文本中的关键词为带样式的 span 标签
        const replacedText = textContent.replace(regex, (match) => {
          return `<span style="color: #ff4385;">${match}</span>`;
        });

        // 创建临时容器承载替换后的内容
        const fragment = document.createElement('span');
        fragment.innerHTML = replacedText;

        // 将新生成的节点依次插入到原节点之前
        let currentNode = fragment.firstChild;
        while (currentNode) {
          const nextNode = currentNode.nextSibling;
          node.parentNode.insertBefore(currentNode, node);
          currentNode = nextNode;
        }

        // 删除原始文本节点
        node.parentNode.removeChild(node);
      }
    }
    // 如果是元素节点，继续遍历其子节点
    else if (node.nodeType === Node.ELEMENT_NODE) {
      for (let i = 0; i < node.childNodes.length; i++) {
        traverseAndHighlight(node.childNodes[i]);
      }
    }
  }

  // 从根节点开始递归处理
  traverseAndHighlight(docFragment);
}
/**
 * 接收一段 HTML 字符串和一个关键字，在保留原有 HTML 结构的前提下，
 * 将所有匹配关键字的文本部分高亮显示，并返回新的 HTML 字符串。
 *
 * @param {string} htmlString - 原始 HTML 内容字符串
 * @param {string} keyword - 需要高亮显示的关键字
 * @returns {string} 处理后的新 HTML 字符串，包含高亮标记
 */
export const highlightKeywordInHtmlString = (htmlString, keyword) => {
  if (!keyword || !htmlString) return htmlString;

  // 使用 DOMParser 解析 HTML 字符串为文档对象
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');

  // 高亮 body 中的所有文本节点中的关键字
  highlightKeywordInTextNodes(doc.body, keyword);

  // 返回处理后的 HTML 字符串
  return doc.body.innerHTML;
};
