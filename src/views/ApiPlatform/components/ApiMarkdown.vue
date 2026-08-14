<template>
  <div ref="markdownRootRef" class="api-markdown" @click="handleMarkdownClick">
    <XMarkdown allow-html :enable-latex="false" :markdown="renderedMarkdown">
      <template #el-icon="{ ...slotProps }">
        <ChatReferencePopover
          :message="message"
          :chunk-index="slotProps.class || slotProps.dataChunkId"
          :image-url-cache="imageUrlCache"
          @preview-document="(...args) => emit('preview-document', ...args)" />
      </template>
      <template #img="{ ...slotProps }">
        <img
          v-if="slotProps.image_id"
          class="chat-message__image"
          :src="imageUrlCache[slotProps.image_id]"
          :alt="slotProps.alt || ''"
          @click="emit('preview-image', imageUrlCache[slotProps.image_id])" />
      </template>
    </XMarkdown>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUpdated, ref } from 'vue';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import ChatReferencePopover from './ChatReferencePopover.vue';

const props = defineProps({
  markdown: {
    type: String,
    default: '',
  },
  message: {
    type: Object,
    required: true,
  },
  imageUrlCache: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['preview-document', 'preview-image']);
const markdownRootRef = ref();

// XMarkdown 不处理本项目要求的公式预渲染；统一在这里转成 KaTeX HTML，聊天页和 SafeClaw 共用。
const renderedMarkdown = computed(() => renderMathToHtml(props.markdown));

onMounted(enhanceMarkdownTables);
onUpdated(enhanceMarkdownTables);

function enhanceMarkdownTables() {
  nextTick(() => {
    const root = markdownRootRef.value;
    if (!root) return;
    const tables = Array.from(root.querySelectorAll('table')).filter((table) => !table.closest('.api-markdown-table-wrap'));
    tables.forEach((table) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'api-markdown-table-wrap';

      const toolbar = document.createElement('div');
      toolbar.className = 'api-markdown-table-toolbar';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'api-markdown-table-copy';
      button.textContent = '复制表格';

      toolbar.appendChild(button);
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(toolbar);
      wrapper.appendChild(table);
    });
  });
}

function handleMarkdownClick(event) {
  const button = event.target?.closest?.('.api-markdown-table-copy');
  if (!button || !markdownRootRef.value?.contains(button)) return;
  const table = button.closest('.api-markdown-table-wrap')?.querySelector('table');
  if (!table) return;
  copyTable(table, button);
}

async function copyTable(table, button) {
  const text = Array.from(table.rows)
    .map((row) =>
      Array.from(row.cells)
        .map((cell) => normalizeCellText(cell.innerText || cell.textContent || ''))
        .join('\t')
    )
    .join('\n');
  const ok = await copyText(text);
  showCopyState(button, ok);
}

function normalizeCellText(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'readonly');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

function showCopyState(button, ok) {
  const originalText = '复制表格';
  button.textContent = ok ? '已复制' : '复制失败';
  button.classList.toggle('is-copied', ok);
  button.classList.toggle('is-failed', !ok);
  window.setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove('is-copied', 'is-failed');
  }, 1200);
}

// 将 markdown 中的数学公式预处理成 KaTeX HTML。
function renderMathToHtml(content) {
  const source = normalizeMarkdownWhitespace(stripEmptyCodeFences(String(content || '')));
  const blocks = splitCodeBlocks(source);
  return blocks.map((block) => (block.type === 'code' ? block.content : replaceMath(block.content))).join('');
}

// 移除没有实际内容的 fenced code block。
function stripEmptyCodeFences(content) {
  // 流式返回偶尔会夹带空代码围栏；提前移除可避免气泡中出现空白代码框。
  return content.replace(/```[^\n`]*\n[\s\u00a0\r\n]*```/g, '').replace(/```[^\n`]*[\s\u00a0]*```/g, '');
}

// 清理多余空白，降低流式输出中空行导致的视觉间距。
function normalizeMarkdownWhitespace(content) {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/[ \t\u00a0]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 将 markdown 按代码块拆分，避免公式替换影响代码内容。
function splitCodeBlocks(source) {
  // 代码块中的 $ 不应被当成公式处理，因此先按 fenced code 分片。
  const parts = source.split(/(```[\s\S]*?```)/g);
  return parts.map((content) => ({
    content,
    type: content.startsWith('```') ? 'code' : 'text',
  }));
}

// 替换非代码文本中的行内/块级公式。
function replaceMath(content) {
  // Render formulas to KaTeX HTML first so XMarkdown only receives one visible formula layer.
  return content
    .split(/(`[^`\n]*`)/g)
    .map((part) => (part.startsWith('`') ? part : replaceBlockMath(replaceInlineMath(part))))
    .join('');
}

// 渲染 $$...$$ 块级公式。
function replaceBlockMath(content) {
  return content.replace(/\$\$([\s\S]*?)\$\$/g, (_match, formula) => renderKatex(formula, true));
}

// 渲染 $...$ 行内公式。
function replaceInlineMath(content) {
  return content.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (_match, prefix, formula) => `${prefix}${renderKatex(formula, false)}`);
}

// 调用 KaTeX 渲染公式，失败时回退为原始公式文本。
function renderKatex(formula, displayMode) {
  try {
    return katex.renderToString(String(formula || '').trim(), {
      displayMode,
      output: 'html',
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return displayMode ? `$$${formula}$$` : `$${formula}$`;
  }
}
</script>

<style scoped lang="scss">
.api-markdown {
  min-width: 0;
}

:deep(.api-markdown-table-wrap) {
  max-width: 100%;
  overflow-x: auto;
  margin: 8px 0;
  -webkit-overflow-scrolling: touch;
}

:deep(.api-markdown-table-toolbar) {
  position: sticky;
  left: 0;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  min-width: 100%;
  margin-bottom: 6px;
  pointer-events: none;
}

:deep(.api-markdown-table-copy) {
  height: 26px;
  padding: 0 10px;
  border: 1px solid rgba(148, 163, 184, 0.26);
  border-radius: 999px;
  color: #475569;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08);
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  line-height: 24px;
  pointer-events: auto;
}

:deep(.api-markdown-table-copy.is-copied) {
  border-color: rgba(22, 119, 255, 0.28);
  color: #1677ff;
  background: rgba(239, 246, 255, 0.96);
}

:deep(.api-markdown-table-copy.is-failed) {
  border-color: rgba(239, 68, 68, 0.28);
  color: #ef4444;
}

:global(.ai-home-page.is-night-mode) .api-markdown :deep(.api-markdown-table-copy) {
  border-color: rgba(148, 197, 253, 0.2);
  color: #dbeafe;
  background: rgba(15, 23, 42, 0.88);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.2);
}

:global(.ai-home-page.is-night-mode) .api-markdown :deep(.api-markdown-table-copy.is-copied) {
  border-color: rgba(96, 165, 250, 0.34);
  color: #93c5fd;
  background: rgba(37, 99, 235, 0.18);
}
</style>
