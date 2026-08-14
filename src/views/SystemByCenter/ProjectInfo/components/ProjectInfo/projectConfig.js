// 项目基础信息配置文件

const typeLabelMap = {
  // 建设程序审批文件
  APPROVAL: '项目立项',
  FEASIBILITY: '工可批复',
  DESIGN: '初步设计审查',
  DRAWING: '施工图设计批复',
  // 桥梁工程
  BRIDGE_SUPER_LARGE: '特大桥',
  BRIDGE_LARGE: '大桥',
  BRIDGE_MEDIUM: '中桥',
  // 航道工程
  CHANNEL_MILEAGE: '航道里程',
  CHANNEL_BRIDGE_NUM: '改建桥梁数',
  CHANNEL_LOCK_NUM: '船闸数量',
  // 隧道工程
  TUNNEL_SUPER_LONG: '特长隧道',
  TUNNEL_LONG: '长隧道',
  TUNNEL_MEDIUM: '中隧道',
  TUNNEL_SHORT: '短隧道',
  // 港口工程
  PORT_SHIP_CLASS: '船舶停靠等级',
  PORT_WHARF_BERTHS: '码头泊位数',
  PORT_BRIDGE_SIZE: '引桥长、宽',
  PORT_BUILDING_NUM: '配套建筑物数',
};

const config = {
  approval: {
    checkedItems: {
      APPROVAL: true, // 项目立项
      FEASIBILITY: true, // 工可批复
      DESIGN: true, // 初步设计审查
      DRAWING: true, // 施工图设计批复
    },
    fields: {
      auditOrg: { label: '项目立项', placeholder: '请输入审批单位' },
      approvalNum: { label: '', placeholder: '请输入批准文号' },
      approvalTime: { label: '', placeholder: '请选择批准日期' },
      bridgeLength: { label: '累计长度（m）', placeholder: '请输入' },
      mediumBridge: { label: '中桥（座）', placeholder: '请输入' },
      middleBridgeLength: { label: '累计长度（m）', placeholder: '请输入' },
    },
  },
  // 桥梁工程
  bridge: {
    checkedItems: {
      BRIDGE_SUPER_LARGE: true, // 特大桥
      BRIDGE_LARGE: true, // 大桥
      BRIDGE_MEDIUM: true, // 中桥
    },
    fields: {
      grandBridge: { label: '特大桥（座）', placeholder: '请输入', value: '' },
      theMostLength: { label: '累计长度（m）', placeholder: '请输入' },
      theBridge: { label: '大桥（座）', placeholder: '请输入' },
      bridgeLength: { label: '累计长度（m）', placeholder: '请输入' },
      mediumBridge: { label: '中桥（座）', placeholder: '请输入' },
      middleBridgeLength: { label: '累计长度（m）', placeholder: '请输入' },
    },
  },
  // 航道工程
  channel: {
    checkedItems: {
      CHANNEL_MILEAGE: true, // 航道里程
      CHANNEL_BRIDGE_NUM: true, // 改建桥梁数
      CHANNEL_LOCK_NUM: true, // 船闸数量
    },
    fields: {
      channelMileage: { label: '航道里程（km）', placeholder: '请输入' },
      channelGrade: { label: '整治航道等级', placeholder: '请输入' },
      bridgeNum: { label: '改建桥梁数', placeholder: '请输入' },
      channelLength: { label: '累计长度（m）', placeholder: '请输入' },
      lockNum: { label: '船闸数量', placeholder: '请输入' },
      lockScale: { label: '船闸尺度', placeholder: '请输入' },
    },
  },
  // 隧道工
  tunnel: {
    checkedItems: {
      TUNNEL_SUPER_LONG: true, // 特长隧道
      TUNNEL_LONG: true, // 长隧道
      TUNNEL_MEDIUM: true, // 中隧道
      TUNNEL_SHORT: true, // 短隧道
    },
    fields: {
      superLongTunnel: { label: '特长隧道（座）', placeholder: '请输入' },
      longestTunnelLength: { label: '累计长度（m）', placeholder: '请输入' },
      longTunnel: { label: '长隧道（座）', placeholder: '请输入' },
      longTunnelLength: { label: '累计长度（m）', placeholder: '请输入' },
      middleTunnel: { label: '中隧道（座）', placeholder: '请输入' },
      middleTunnelLength: { label: '累计长度（m）', placeholder: '请输入' },
      shortTunnel: { label: '短隧道（座）', placeholder: '请输入' },
      shortTunnelLength: { label: '累计长度（m）', placeholder: '请输入' },
    },
  },
  // 港口工程
  port: {
    checkedItems: {
      PORT_SHIP_CLASS: true, // 船舶停靠等级
      PORT_WHARF_BERTHS: true, // 码头泊位数
      PORT_BRIDGE_SIZE: true, // 引桥长、宽
      PORT_BUILDING_NUM: true, // 配套建筑物数
    },
    fields: {
      shipClass: { label: '船舶停靠等级', placeholder: '请输入' },
      designThroughput: { label: '设计吞吐量', placeholder: '请输入' },
      wharfBerths: { label: '码头泊位数', placeholder: '请输入' },
      totalLength: { label: '总长度（m）', placeholder: '请输入' },
      lengthAndWidth: { label: '引桥长、宽（m）', placeholder: '请输入' },
      rearFieldArea: { label: '后方堆场面积', placeholder: '请输入' },
      buildingNum: { label: '配套建筑物数', placeholder: '请输入' },
      buildingArea: { label: '建筑面积', placeholder: '请输入' },
    },
  },
};

// 桥梁工程type
const bridgeTypeList = ['BRIDGE_SUPER_LARGE', 'BRIDGE_LARGE', 'BRIDGE_MEDIUM'];
// 航道工程type
const channelTypeList = ['CHANNEL_MILEAGE', 'CHANNEL_BRIDGE_NUM', 'CHANNEL_LOCK_NUM'];
// type
const tunnelTypeList = ['TUNNEL_SUPER_LONG', 'TUNNEL_LONG', 'TUNNEL_MEDIUM', 'TUNNEL_SHORT'];
// 港口工程type
const portTypeList = ['PORT_SHIP_CLASS', 'PORT_WHARF_BERTHS', 'PORT_BRIDGE_SIZE', 'PORT_BUILDING_NUM'];

// 定义哪些字段需要作为 infos 提交
const generalInfoFields = {
  channelMileage: '航道里程（km）',
  channelGrade: '整治航道等级',
  bridgeNum: '改建桥梁数',
  channelLength: '累计长度（m）',
  lockNum: '船闸数量',
  lockScale: '船闸尺度',
  shipClass: '船舶停靠等级',
  designThroughput: '设计吞吐量',
  wharfBerths: '码头泊位数',
  totalLength: '总长度',
  lengthAndWidth: '引桥长、宽（m）',
  rearFieldArea: '后方堆场面积',
  buildingNum: '配套建筑物数',
  buildingArea: '建筑面积',
  constructionMileage: '建设里程',
  designSpeed: '设计时速',
  roadWidth: '路基宽度',
  bridgeRatio: '桥隧比例',
  grandBridge: '特大桥',
  theMostLength: '累计长度',
  theBridge: '大桥',
  bridgeLength: '累计长度',
  mediumBridge: '中桥',
  middleBridgeLength: '累计长度',
  superLongTunnel: '特长隧道',
  longestTunnelLength: '累计长度',
  longTunnel: '长隧道',
  longTunnelLength: '累计长度',
  middleTunnel: '中隧道',
  middleTunnelLength: '累计长度',
  shortTunnel: '短隧道',
  shortTunnelLength: '累计长度',
  projectEstimate: '工程概算',
  constructionCost: '建安费',
  contractPrice: '合同价',
  securityCosts: '安全生产费用',
  approveSchedule: '批准工期',
  contractSchedule: '合同工期',
  startWorkTime: '开工时间',
  handoverTime: '交工时间',
};

// bridge模块
const bridgeTypeFieldMap = {
  BRIDGE_SUPER_LARGE: ['grandBridge', 'theMostLength'], // 特大桥
  BRIDGE_LARGE: ['theBridge', 'bridgeLength'], // 大桥
  BRIDGE_MEDIUM: ['mediumBridge', 'middleBridgeLength'], // 中桥
};

// channel模块
const channelTypeFieldMap = {
  CHANNEL_MILEAGE: ['channelMileage', 'channelGrade'], // 航道里程
  CHANNEL_BRIDGE_NUM: ['bridgeNum', 'channelLength'], // 改建桥梁数
  CHANNEL_LOCK_NUM: ['lockNum', 'lockScale'], // 船闸数量
};

// tunnel模块
const tunnelTypeFieldMap = {
  TUNNEL_SUPER_LONG: ['superLongTunnel', 'longestTunnelLength'],
  TUNNEL_LONG: ['longTunnel', 'longTunnelLength'],
  TUNNEL_MEDIUM: ['middleTunnel', 'middleTunnelLength'],
  TUNNEL_SHORT: ['shortTunnel', 'shortTunnelLength'],
};

// port模块
const portTypeFieldMap = {
  PORT_SHIP_CLASS: ['shipClass', 'designThroughput'],
  PORT_WHARF_BERTHS: ['wharfBerths', 'totalLength'],
  PORT_BRIDGE_SIZE: ['lengthAndWidth', 'rearFieldArea'],
  PORT_BUILDING_NUM: ['buildingNum', 'buildingArea'],
};

const cleanInvalidConfig = (configObj) => {
  const fieldKeyMap = {
    // approval模块
    APPROVAL: ['auditOrg', 'approvalNum', 'approvalTime'],
    FEASIBILITY: ['auditOrg', 'approvalNum', 'approvalTime'],
    DESIGN: ['auditOrg', 'approvalNum', 'approvalTime'],
    DRAWING: ['auditOrg', 'approvalNum', 'approvalTime'],
    // bridge模块
    BRIDGE_SUPER_LARGE: ['grandBridge', 'theMostLength'],
    BRIDGE_LARGE: ['theBridge', 'bridgeLength'],
    BRIDGE_MEDIUM: ['mediumBridge', 'middleBridgeLength'],
    // channel模块
    CHANNEL_MILEAGE: ['channelMileage', 'channelGrade'],
    CHANNEL_BRIDGE_NUM: ['bridgeNum', 'channelLength'],
    CHANNEL_LOCK_NUM: ['lockNum', 'lockScale'],
    // tunnel模块
    TUNNEL_SUPER_LONG: ['superLongTunnel', 'longestTunnelLength'],
    TUNNEL_LONG: ['longTunnel', 'longTunnelLength'],
    TUNNEL_MEDIUM: ['middleTunnel', 'middleTunnelLength'],
    TUNNEL_SHORT: ['shortTunnel', 'shortTunnelLength'],
    // port模块
    PORT_SHIP_CLASS: ['shipClass', 'designThroughput'],
    PORT_WHARF_BERTHS: ['wharfBerths', 'totalLength'],
    PORT_BRIDGE_SIZE: ['lengthAndWidth', 'rearFieldArea'],
    PORT_BUILDING_NUM: ['buildingNum', 'buildingArea'],
  };

  // 深拷贝避免修改原对象（可选，根据业务需求决定）
  const cleanConfig = JSON.parse(JSON.stringify(configObj));

  // 遍历config的每个模块（approval/bridge/channel/tunnel/port）
  Object.keys(cleanConfig).forEach((moduleKey) => {
    const module = cleanConfig[moduleKey];
    // 仅处理包含checkedItems和fields的模块
    if (module?.checkedItems && module?.fields) {
      // 遍历当前模块的checkedItems
      Object.keys(module.checkedItems).forEach((checkedKey) => {
        const isChecked = module.checkedItems[checkedKey];
        // 如果checked为false，删除对应fields的字段值
        if (!isChecked) {
          const fieldsToDelete = fieldKeyMap[checkedKey] || [];
          fieldsToDelete.forEach((fieldKey) => {
            // 兼容带value和不带value的两种绑定方式
            if (module[fieldKey]) {
              // if (module[fieldKey].hasOwnProperty('value')) {
              //   delete module[fieldKey].value; // 删除带value的属性
              // } else {
              delete module[fieldKey]; // 删除不带value的属性
              // }
            }
          });
        }
      });
    }
  });

  return cleanConfig;
};

export default {
  typeLabelMap,
  config,
  bridgeTypeList,
  channelTypeList,
  tunnelTypeList,
  portTypeList,
  generalInfoFields,
  cleanInvalidConfig,
  bridgeTypeFieldMap,
  channelTypeFieldMap,
  tunnelTypeFieldMap,
  portTypeFieldMap,
};
