export interface ICardInfoOptions {
  title: string;
  bgColor: string;
  color: string;
  message: string;
  breadcrumbChildren: string;
  otherMessage?: string;
  type: string;
  icon: string;
  btnText: string;
}

export const cardInfoOptions: ICardInfoOptions[] = [
  {
    title: '项目申请',
    bgColor: '#ECF6FF',
    color: '#1289F0',
    message: '还没有项目？点击创建',
    breadcrumbChildren: '创建项目',
    type: 'project',
    icon: 'ProjectApplication',
    btnText: '立即申请',
  },
  {
    title: '标段信息',
    bgColor: '#E7F9F9',
    color: '#06B3C8',
    message: '已有项目',
    otherMessage: '按顺序接入建设、施工、监理标段',
    breadcrumbChildren: '创建标段',
    type: 'bidSection',
    icon: 'SectionApplication',
    btnText: '开始接入',
  },
  {
    title: '历史申请',
    bgColor: '#FFFBF6',
    color: '#FF9A3D',
    message: '点击查看已申请项目状态',
    breadcrumbChildren: '申请详情',
    type: 'historyRecord',
    icon: 'HistoricalApplication',
    btnText: '查看',
  },
];
