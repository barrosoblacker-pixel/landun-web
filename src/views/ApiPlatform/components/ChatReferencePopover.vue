<template>
  <template v-if="isAppWebView">
    <button class="chat-reference-trigger" type="button" @click="referenceDrawerVisible = true">{{ figureLabel }}</button>
    <el-drawer
      v-model="referenceDrawerVisible"
      append-to-body
      class="chat-reference-drawer"
      direction="btt"
      destroy-on-close
      :show-close="false"
      size="56%">
      <div class="chat-reference-drawer__handle" />
      <div class="chat-reference">
        <div class="chat-reference__source">
          <span class="chat-reference__source-icon">{{ sourceInitial }}</span>
          <span class="chat-reference__source-name">{{ sourceName }}</span>
          <button v-if="document" type="button" class="chat-reference__origin" @click="emit('preview-document', document, chunk)">完整原文</button>
        </div>
        <h2 class="chat-reference__drawer-title">{{ drawerTitle }}</h2>
        <div class="chat-reference__content">
          <el-scrollbar max-height="34vh">
            <XMarkdown allow-html :markdown="chunkContent" class="chat-reference__markdown" />
          </el-scrollbar>
        </div>
      </div>
    </el-drawer>
  </template>
  <el-popover v-else placement="right" :width="560" trigger="hover" popper-class="chat-reference-popover">
    <div class="chat-reference">
      <div v-if="imageUrl" class="chat-reference__media">
        <img :src="imageUrl" alt="引用图片" />
      </div>
      <div class="chat-reference__content">
        <div class="chat-reference__title" :title="documentName">{{ documentName }}</div>
        <el-scrollbar max-height="220px">
          <XMarkdown allow-html :markdown="chunkContent" class="chat-reference__markdown" />
        </el-scrollbar>
        <button v-if="document" class="chat-reference__file" :title="documentName" type="button" @click="emit('preview-document', document, chunk)">
          <el-icon><Document /></el-icon>
          <span>{{ documentName }}</span>
        </button>
      </div>
    </div>
    <template #reference>
      <button class="chat-reference-trigger" type="button">{{ figureLabel }}</button>
    </template>
  </el-popover>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Document } from '@element-plus/icons-vue';
import { getReferenceDocuments, normalizeReference } from './chatWorkspace.helpers';

const props = defineProps({
  message: {
    type: Object,
    required: true,
  },
  chunkIndex: {
    type: [String, Number],
    default: '',
  },
  imageUrlCache: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['preview-document']);
const referenceDrawerVisible = ref(false);

const isAppWebView = computed(() => {
  if (typeof window === 'undefined') return false;
  const searchParams = new URLSearchParams(window.location.search);
  const sourceType = String(searchParams.get('sourceType') || '');
  const userAgent = window.navigator?.userAgent || '';
  return (
    sourceType === 'App' ||
    sourceType === 'App_harmony' ||
    window.sessionStorage?.getItem('isZhiJiH5') === 'true' ||
    typeof window.plus !== 'undefined' ||
    /Html5Plus|DCloud|uni-app/i.test(userAgent)
  );
});

const chunk = computed(() => {
  const reference = normalizeReference(props.message.reference || props.message.referenceData);
  const index = Number(props.chunkIndex);
  if (!Number.isFinite(index)) return null;
  return reference?.chunks?.[index] || null;
});

const document = computed(() => {
  const docs = getReferenceDocuments(props.message);
  return docs.find((item) => item.doc_id === chunk.value?.document_id || item.id === chunk.value?.document_id) || docs[0] || null;
});

const documentName = computed(() => document.value?.doc_name || '引用内容');
const sourceName = computed(
  () => chunk.value?.source || chunk.value?.site_name || chunk.value?.siteName || document.value?.source || documentName.value
);
const sourceInitial = computed(() =>
  String(sourceName.value || '引')
    .trim()
    .slice(0, 1)
);
const drawerTitle = computed(() => chunk.value?.title || chunk.value?.heading || chunk.value?.document_name || documentName.value);
const chunkContent = computed(() => chunk.value?.content || '暂无引用内容');
const figureLabel = computed(() => {
  const index = Number(props.chunkIndex);
  return Number.isFinite(index) ? `Fig. ${index + 1}` : 'Fig.';
});
const imageUrl = computed(() => {
  if (chunk.value?.image_id) return props.imageUrlCache[chunk.value.image_id] || '';
  return '';
});
</script>
