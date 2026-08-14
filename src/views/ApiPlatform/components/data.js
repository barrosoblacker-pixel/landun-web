import {
  Aim,
  ChatDotRound,
  Connection,
  Cpu,
  DataAnalysis,
  Document,
  Files,
  Folder,
  Histogram,
  MagicStick,
  Picture,
  Select,
  Setting,
  TrendCharts,
  VideoCamera,
  WarnTriangleFilled,
} from '@element-plus/icons-vue';
import SafeClawMascot from './SafeClawMascot.vue';

export const platformTabs = [
  { key: 'chat', label: '聊天会话', icon: ChatDotRound },
  { key: 'capabilities', label: '隐患识别', icon: WarnTriangleFilled },
  { key: 'safeClaw', label: 'SafeClaw', icon: SafeClawMascot },
  // { key: 'apps', label: '我的应用', icon: Platform },
  { key: 'files', label: '文件管理', icon: Folder },
];

export const categories = ['全部推荐', '安全评估', '风控预测', '政策合规', '数据分析'];

export const capabilities = [
  {
    id: 1,
    title: '航道水流风险预警',
    description: '基于实时气象和水流数据，自动评估船舶航行风险并提供预警建议。',
    icon: Histogram,
    accent: 'blue',
    tags: ['风控预测', '实时数据'],
    stats: { calls: '12.4k', latency: '120ms', success: '99.9%' },
  },
  {
    id: 2,
    title: '交通规章智能问答',
    description: '内置交通运输部规范，提供自然语言问答和合规性初步审查。',
    icon: MagicStick,
    accent: 'violet',
    tags: ['政策合规', '大语言模型'],
    stats: { calls: '8.2k', latency: '850ms', success: '98.5%' },
  },
  {
    id: 3,
    title: '现场隐患视觉识别',
    description: '支持图片及视频流输入，自动识别人员违规操作和设备安全隐患。',
    icon: Select,
    accent: 'green',
    tags: ['安全评估', '计算机视觉'],
    stats: { calls: '45.1k', latency: '400ms', success: '99.1%' },
  },
  {
    id: 4,
    title: '事故报告信息抽取',
    description: '将非结构化历史事故调查报告转化为标准化数据结构，便于统一存档。',
    icon: Document,
    accent: 'indigo',
    tags: ['数据分析', 'NLP'],
    stats: { calls: '3.5k', latency: '1.2s', success: '97.2%' },
  },
  {
    id: 5,
    title: '船舶轨迹异常检测',
    description: '分析 AIS 轨迹数据，实时发现偏航、超速及异常停泊等行为。',
    icon: Aim,
    accent: 'cyan',
    tags: ['数据分析', '实时风控'],
    stats: { calls: '89.2k', latency: '210ms', success: '99.8%' },
  },
  {
    id: 6,
    title: '港口吞吐量预测',
    description: '结合宏观经济和历史靠泊数据，预测未来 30 天港口负载及吞吐量。',
    icon: TrendCharts,
    accent: 'purple',
    tags: ['风控预测', '时序分析'],
    stats: { calls: '5.1k', latency: '1.5s', success: '96.5%' },
  },
  {
    id: 7,
    title: '设备维护排程优化',
    description: '基于设备 IoT 数据和历史维修记录，智能生成预防性维护计划。',
    icon: Setting,
    accent: 'emerald',
    tags: ['安全评估', '运筹优化'],
    stats: { calls: '1.2k', latency: '3.2s', success: '99.5%' },
  },
  {
    id: 8,
    title: '应急响应辅助决策',
    description: '突发事件下自动检索预案库，生成资源调配和人员疏散建议方案。',
    icon: Connection,
    accent: 'sky',
    tags: ['政策合规', '大语言模型'],
    stats: { calls: '0.8k', latency: '2.1s', success: '99.9%' },
  },
];

export const myApps = [
  { id: 0, title: '通用大模型', icon: Cpu, color: '#475569' },
  { id: 2, title: '交通规章智能问答', icon: MagicStick, color: '#7c3aed' },
  { id: 1, title: '航道水流风险预警', icon: Histogram, color: '#1677ff' },
  { id: 3, title: '现场隐患视觉识别', icon: Select, color: '#16a34a' },
];

export const initialSessions = [
  {
    id: 's1',
    title: '关于危化品运输的规定',
    capabilityId: 2,
    messages: [
      { id: 1, role: 'user', text: '危化品港口存储有哪些最新要求？' },
      {
        id: 2,
        role: 'assistant',
        text: '根据规范要求，危化品港口存储需重点关注防泄漏隔离、连续环境监测、应急资源配置和作业人员资质留痕。',
      },
    ],
  },
  {
    id: 's2',
    title: '长江口水文数据分析',
    capabilityId: 1,
    messages: [
      { id: 1, role: 'user', text: '预测一下明天下午长江口的航行风险等级' },
      {
        id: 2,
        role: 'assistant',
        text: '结合未来 24 小时气象预报和实时水文数据，预计明天下午长江口航行风险为中度，建议吃水较深船舶谨慎航行。',
      },
    ],
  },
  {
    id: 's3',
    title: '安全培训资料撰写',
    capabilityId: 0,
    messages: [{ id: 1, role: 'assistant', text: '您好，我是您的智能助手。需要帮忙撰写安全培训资料吗？' }],
  },
];

export const platformFiles = [
  { id: 1, name: '2025第一季度安全评估报告.pdf', type: 'pdf', size: '2.4 MB', date: '2025-03-12', icon: Document, color: '#e11d48', bg: '#fff1f2' },
  { id: 2, name: '现场勘查照片_长兴岛码头.jpg', type: 'image', size: '5.1 MB', date: '2025-03-11', icon: Picture, color: '#1677ff', bg: '#eff6ff' },
  { id: 3, name: '交通规章培训视频.mp4', type: 'video', size: '128 MB', date: '2025-03-10', icon: VideoCamera, color: '#7c3aed', bg: '#f5f3ff' },
  { id: 4, name: '事故排查记录表.xlsx', type: 'excel', size: '1.2 MB', date: '2025-03-09', icon: Files, color: '#16a34a', bg: '#f0fdf4' },
  { id: 5, name: '港口吞吐量预测模型输出.csv', type: 'csv', size: '856 KB', date: '2025-03-08', icon: DataAnalysis, color: '#64748b', bg: '#f8fafc' },
  { id: 6, name: '智能问答知识库导入模板.doc', type: 'doc', size: '156 KB', date: '2025-03-07', icon: Document, color: '#4f46e5', bg: '#eef2ff' },
];
