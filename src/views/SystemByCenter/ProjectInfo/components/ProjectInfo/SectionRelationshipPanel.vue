<template>
  <section class="panel section-relation-panel" :class="{ compact }">
    <div class="section-relation-body">
      <div class="relation-root">
        <div class="root-node">
          <span class="node-badge">建设单位</span>
          <strong>{{ constructionUnitName }}</strong>
          <p>现场管理机构：{{ display(projectInfo.zhbName || projectInfo.name) }}</p>
        </div>
        <div class="root-stats">
          <div>
            <b>{{ shownGroups.length }}</b>
            <span>关系组</span>
          </div>
          <div>
            <b>{{ sectionTotal }}</b>
            <span>标段</span>
          </div>
        </div>
      </div>

      <div class="panel-title">
        <span class="title-icon pin">📌</span>
        <span>监理/施工标段信息</span>
        <div class="relation-summary">
          <span>共 {{ sectionTotal }} 个标段</span>
        </div>
        <button v-if="compact && hasMore" class="link-btn" type="button" @click="emit('view-all')">查看全部 →</button>
      </div>

      <el-empty v-if="normalizedGroups.length === 0" :image-size="100" description="暂无标段关系数据" />

      <div v-else class="relation-groups">
        <article v-for="(group, index) in shownGroups" :key="group.id || index" class="relation-group">
          <div class="group-index">{{ index + 1 }}</div>
          <div class="relation-stack">
            <div class="relation-layer">
              <div class="layer-label supervision">监理标段</div>
              <div class="relation-card-list">
                <SectionNodeCard
                  v-for="item in group.parentList"
                  :key="item.id || item.code"
                  :item="item"
                  role="supervision"
                  :edit-disabled="isEditDisabled(item, 'supervision')"
                  @edit="emit('edit-section', item.raw, 'supervision')"
                  @detail="emit('show-section-detail', item.raw, 'supervision')"
                  @export="emit('export-section', item.raw, 'supervision')" />
                <div v-if="group.parentList.length === 0" class="relation-empty">暂无监理标段</div>
              </div>
            </div>

            <div class="relation-link"></div>

            <div class="relation-layer">
              <div class="layer-label construction">施工标段</div>
              <div class="relation-card-list child">
                <SectionNodeCard
                  v-for="item in group.childList"
                  :key="item.id || item.code"
                  :item="item"
                  role="construction"
                  :edit-disabled="isEditDisabled(item, 'construction')"
                  @edit="emit('edit-section', item.raw, 'construction')"
                  @detail="emit('show-section-detail', item.raw, 'construction')"
                  @export="emit('export-section', item.raw, 'construction')" />
                <div v-if="group.childList.length === 0" class="relation-empty">暂无施工标段</div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, defineComponent, h } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import './SectionRelationshipPanel.scss';

const props = defineProps({
  projectInfo: {
    type: Object,
    default: () => ({}),
  },
  groups: {
    type: Array,
    default: () => [],
  },
  compact: {
    type: Boolean,
    default: false,
  },
  limit: {
    type: Number,
    default: 0,
  },
  currentOrgId: {
    type: [String, Number],
    default: '',
  },
  userType: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['view-all', 'edit-section', 'show-section-detail', 'export-section']);

const display = (value) => {
  if (value === undefined || value === null || value === '') return '-';
  return value;
};

const SectionNodeCard = defineComponent({
  name: 'SectionNodeCard',
  props: {
    item: {
      type: Object,
      required: true,
    },
    role: {
      type: String,
      required: true,
    },
    editDisabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['edit', 'detail', 'export'],
  setup(cardProps, { emit: cardEmit }) {
    return () =>
      h('div', { class: ['relation-card', cardProps.role] }, [
        h('div', { class: 'relation-card-main' }, [
          h('div', { class: 'relation-card-heading' }, [
            h('span', { class: 'relation-code', title: cardProps.item.code }, cardProps.item.code),
            h('span', { class: 'relation-card-role' }, cardProps.item.subTitle),
          ]),
          h('strong', { title: cardProps.item.name }, cardProps.item.name),
        ]),
        h(
          'div',
          { class: 'relation-card-meta' },
          cardProps.item.metrics.map((metric) => h('span', { key: metric.label }, `${metric.label}：${metric.value}`))
        ),
        h('div', { class: 'relation-card-actions' }, [
          h(WithPermission, { menuCode: 'systemCenter:sectionInfo:edit' }, () =>
            h('button', { class: 'node-action primary', type: 'button', disabled: cardProps.editDisabled, onClick: () => cardEmit('edit') }, '编辑')
          ),
          h(WithPermission, { menuCode: 'systemCenter:sectionInfo:details' }, () =>
            h('button', { class: 'node-action', type: 'button', onClick: () => cardEmit('detail') }, '详情')
          ),
          h(WithPermission, { menuCode: 'systemCenter:sectionInfo:customExport' }, () =>
            h('button', { class: 'node-action', type: 'button', disabled: cardProps.editDisabled, onClick: () => cardEmit('export') }, '导出')
          ),
        ]),
      ]);
  },
});

const normalizeSection = (item = {}, role = 'construction') => ({
  raw: item,
  id: item.id,
  code: display(item.code),
  name: display(item.name || item.orgName),
  subTitle: role === 'supervision' ? '监理单位' : '施工单位',
  metrics: [
    { label: '负责人', value: display(item.projectManager || item.legalPerson) },
    { label: '电话', value: display(item.phone || item.projectManagerPhone) },
  ],
});

const normalizedGroups = computed(() => {
  if (!Array.isArray(props.groups)) return [];
  return props.groups.map((group) => ({
    id: group.id,
    parentList: Array.isArray(group.parentList) ? group.parentList.map((item) => normalizeSection(item, 'supervision')) : [],
    childList: Array.isArray(group.childList) ? group.childList.map((item) => normalizeSection(item, 'construction')) : [],
  }));
});

const shownGroups = computed(() => {
  if (!props.compact || !props.limit) return normalizedGroups.value;
  return normalizedGroups.value.slice(0, props.limit);
});

const supervisionCount = computed(() => normalizedGroups.value.reduce((total, group) => total + group.parentList.length, 0));
const constructionCount = computed(() => normalizedGroups.value.reduce((total, group) => total + group.childList.length, 0));
const sectionTotal = computed(() => supervisionCount.value + constructionCount.value);
const hasMore = computed(() => props.limit > 0 && normalizedGroups.value.length > props.limit);
const constructionUnitName = computed(() => display(props.projectInfo.zhbName || props.projectInfo.name));

// 标段编辑权限沿用标段信息页逻辑：仅允许当前身份编辑本单位数据。
const isEditDisabled = (item, role) => {
  if (!item?.id || item.id !== props.currentOrgId) return true;
  if (role === 'supervision') return props.userType !== 'SUPERVISOR_UNIT';
  return !['CONSTRUCTION_COMPANY', 'WORKER'].includes(props.userType);
};
</script>
