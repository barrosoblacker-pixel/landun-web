<template>
  <div class="base-info-display">
    <section class="panel base-info-card base-summary-card">
      <div class="base-info-card-head">
        <div class="base-info-card-title">
          <span class="base-info-icon purple">📄</span>
          <strong>基础信息</strong>
        </div>
        <div class="base-info-actions">
          <span class="completion-status" :class="{ incomplete: completionRate < 100 }">
            <i></i>{{ completionRate === 100 ? '已完善' : `已完善 ${completionRate}%` }}
          </span>
          <WithPermission :menu-code="'systemCenter:projectBaseInfo:edit'">
            <button class="ghost-btn primary" type="button" @click="emit('edit')">编辑</button>
          </WithPermission>
          <WithPermission link :menu-code="'systemCenter:projectBaseInfo:export'">
            <button class="ghost-btn" type="button" @click="emit('export')">自定义导出</button>
          </WithPermission>
        </div>
      </div>
      <InfoGrid :items="baseItems" />
    </section>

    <div class="base-info-pair-grid">
      <section class="panel base-info-card approval-display-card">
        <div class="base-info-card-head">
          <div class="base-info-card-title">
            <span class="base-info-icon green">✅</span>
            <strong>建设程序审批文件</strong>
          </div>
          <span class="type-tag green">{{ approvalCards.length }} 项</span>
        </div>
        <div class="base-approval-grid">
          <article v-for="record in approvalCards" :key="record.type" class="base-approval-item" :class="{ missing: !record.done }">
            <div class="base-approval-top">
              <strong>{{ record.label }}</strong>
              <span>{{ record.done ? '已填写' : '待补充' }}</span>
            </div>
            <InfoGrid :items="record.items" compact />
          </article>
        </div>
      </section>

      <section class="panel base-info-card project-overview-display-card">
        <div class="base-info-card-head">
          <div class="base-info-card-title">
            <span class="base-info-icon blue">📋</span>
            <strong>工程概况</strong>
          </div>
          <span class="type-tag blue">项目规模</span>
        </div>
        <InfoGrid :items="overviewItems" compact />
      </section>
    </div>

    <div class="base-info-columns">
      <section v-for="group in scaleGroups" :key="group.title" class="panel base-info-card scale-card">
        <div class="base-info-card-head">
          <div class="base-info-card-title">
            <span class="base-info-icon" :class="group.tone">{{ group.icon }}</span>
            <strong>{{ group.title }}</strong>
          </div>
          <span class="type-tag" :class="group.tone">{{ group.tag }}</span>
        </div>
        <div v-for="block in group.blocks" :key="block.title" class="scale-block">
          <div class="scale-block-title">{{ block.title }}</div>
          <InfoGrid :items="block.items" compact />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, defineComponent, h } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import projectConfig from './projectConfig';
import './ProjectBaseInfoDisplay.scss';

const props = defineProps({
  projectInfo: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['edit', 'export']);
const { typeLabelMap, config: defaultConfig } = projectConfig;

const InfoGrid = defineComponent({
  name: 'InfoGrid',
  props: {
    items: {
      type: Array,
      required: true,
    },
    compact: {
      type: Boolean,
      default: false,
    },
  },
  setup(gridProps) {
    return () =>
      h(
        'div',
        { class: ['base-info-grid', { two: gridProps.compact }] },
        gridProps.items.map((info) =>
          h('div', { class: 'base-info-item', key: info.label }, [h('span', info.label), h('strong', { title: info.value }, info.value)])
        )
      );
  },
});

const project = computed(() => props.projectInfo || {});
const config = computed(() => project.value.config || defaultConfig);

const display = (value, suffix = '') => {
  if (value === undefined || value === null || value === '') return '-';
  return `${value}${suffix}`;
};

const item = (label, value) => ({ label, value });

const fieldLabel = (group, field) => config.value?.[group]?.fields?.[field]?.label || defaultConfig?.[group]?.fields?.[field]?.label || field;

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return display(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const moduleValue = (group, field) => display(config.value?.[group]?.[field] ?? project.value[field]);
const baseValue = (field) => display(project.value[field]);
const unitValue = (label) => display(project.value.unitNum?.[label]);

const baseItems = computed(() => [
  item('项目类型', baseValue('typeName')),
  item('项目名称', baseValue('name')),
  item('项目监管单位（项目法人）', baseValue('regulatoryUnit')),
  item('建设单位（现场管理机构）', baseValue('zhbName')),
  item('设计单位', baseValue('designOrg')),
  item('质量安全监督单位', baseValue('industrySuperUnit')),
  item('施工合同段', unitValue('施工合同段')),
  item('施工单位', unitValue('施工单位')),
  item('监理合同段', unitValue('监理合同段')),
  item('监理单位', unitValue('监理单位')),
]);

const overviewItems = computed(() => [
  item('建设里程（km）', baseValue('constructionMileage')),
  item('设计时速（km/h）', baseValue('designSpeed')),
  item('路基宽度（m）', baseValue('roadWidth')),
  item('桥隧比例（%）', baseValue('bridgeRatio')),
  item('工程概算（万元）', baseValue('projectEstimate')),
  item('建安费（万元）', baseValue('constructionCost')),
  item('合同价（万元）', baseValue('contractPrice')),
  item('安全生产费用（万元）', baseValue('securityCosts')),
  item('批准工期（月）', baseValue('approveSchedule')),
  item('合同工期（月）', baseValue('contractSchedule')),
  item('（拟）开工时间', formatDate(project.value.startWorkTime)),
  item('（拟）交工时间', formatDate(project.value.handoverTime)),
]);

const bridgeItems = computed(() => [
  item(fieldLabel('bridge', 'grandBridge'), moduleValue('bridge', 'grandBridge')),
  item(fieldLabel('bridge', 'theMostLength'), moduleValue('bridge', 'theMostLength')),
  item(fieldLabel('bridge', 'theBridge'), moduleValue('bridge', 'theBridge')),
  item(fieldLabel('bridge', 'bridgeLength'), moduleValue('bridge', 'bridgeLength')),
  item(fieldLabel('bridge', 'mediumBridge'), moduleValue('bridge', 'mediumBridge')),
  item(fieldLabel('bridge', 'middleBridgeLength'), moduleValue('bridge', 'middleBridgeLength')),
]);

const channelItems = computed(() => [
  item(fieldLabel('channel', 'channelMileage'), moduleValue('channel', 'channelMileage')),
  item(fieldLabel('channel', 'channelGrade'), moduleValue('channel', 'channelGrade')),
  item(fieldLabel('channel', 'bridgeNum'), moduleValue('channel', 'bridgeNum')),
  item(fieldLabel('channel', 'channelLength'), moduleValue('channel', 'channelLength')),
  item(fieldLabel('channel', 'lockNum'), moduleValue('channel', 'lockNum')),
  item(fieldLabel('channel', 'lockScale'), moduleValue('channel', 'lockScale')),
]);

const tunnelItems = computed(() => [
  item(fieldLabel('tunnel', 'superLongTunnel'), moduleValue('tunnel', 'superLongTunnel')),
  item(fieldLabel('tunnel', 'longestTunnelLength'), moduleValue('tunnel', 'longestTunnelLength')),
  item(fieldLabel('tunnel', 'longTunnel'), moduleValue('tunnel', 'longTunnel')),
  item(fieldLabel('tunnel', 'longTunnelLength'), moduleValue('tunnel', 'longTunnelLength')),
  item(fieldLabel('tunnel', 'middleTunnel'), moduleValue('tunnel', 'middleTunnel')),
  item(fieldLabel('tunnel', 'middleTunnelLength'), moduleValue('tunnel', 'middleTunnelLength')),
  item(fieldLabel('tunnel', 'shortTunnel'), moduleValue('tunnel', 'shortTunnel')),
  item(fieldLabel('tunnel', 'shortTunnelLength'), moduleValue('tunnel', 'shortTunnelLength')),
]);

const portItems = computed(() => [
  item(fieldLabel('port', 'shipClass'), moduleValue('port', 'shipClass')),
  item(fieldLabel('port', 'designThroughput'), moduleValue('port', 'designThroughput')),
  item(fieldLabel('port', 'wharfBerths'), moduleValue('port', 'wharfBerths')),
  item(fieldLabel('port', 'totalLength'), moduleValue('port', 'totalLength')),
  item(fieldLabel('port', 'lengthAndWidth'), moduleValue('port', 'lengthAndWidth')),
  item(fieldLabel('port', 'rearFieldArea'), moduleValue('port', 'rearFieldArea')),
  item(fieldLabel('port', 'buildingNum'), moduleValue('port', 'buildingNum')),
  item(fieldLabel('port', 'buildingArea'), moduleValue('port', 'buildingArea')),
]);

const scaleGroups = computed(() => [
  {
    title: '公路工程规模',
    tag: '公路',
    tone: 'blue',
    icon: '🛣️',
    blocks: [
      { title: '桥梁工程', items: bridgeItems.value },
      { title: '隧道工程', items: tunnelItems.value },
    ],
  },
  {
    title: '水运工程规模',
    tag: '水运',
    tone: 'green',
    icon: '⛵',
    blocks: [
      { title: '航道工程', items: channelItems.value },
      { title: '港口工程', items: portItems.value },
    ],
  },
]);

const approvalCards = computed(() => {
  const records = Array.isArray(project.value.records) ? project.value.records : [];
  return ['APPROVAL', 'FEASIBILITY', 'DESIGN', 'DRAWING'].map((type) => {
    const record = records.find((recordItem) => recordItem.type === type) || {};
    const done = Boolean(record.auditOrg || record.approvalNum || record.approvalTime);
    return {
      type,
      label: typeLabelMap[type],
      done,
      items: [
        item('审批单位', display(record.auditOrg)),
        item('批准文号', display(record.approvalNum)),
        item('批准日期', formatDate(record.approvalTime)),
      ],
    };
  });
});

const completionItems = computed(() => [
  ...baseItems.value,
  ...overviewItems.value,
  ...bridgeItems.value,
  ...channelItems.value,
  ...tunnelItems.value,
  ...portItems.value,
]);
const completionRate = computed(() => {
  const total = completionItems.value.length;
  const filled = completionItems.value.filter((entry) => entry.value !== '-').length;
  return total ? Math.round((filled / total) * 100) : 0;
});
</script>
