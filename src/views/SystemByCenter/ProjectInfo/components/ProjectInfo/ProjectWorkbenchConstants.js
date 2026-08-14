export const fileTypeLabels = {
  APPROVAL_FILE: '工可批文',
  CONSTRUCT_LICENSE: '施工许可证',
  CONSTRUCT_DESIGN_APPROVAL: '施工图批复',
  EFFECT_PIC: '总平面图',
  RENDERING: '效果图',
};

export const approvalDefaults = [
  { type: 'APPROVAL', label: '项目建议书批复', sort: 1 },
  { type: 'FEASIBILITY', label: '工程可行性研究批复', sort: 2 },
  { type: 'DESIGN', label: '初步设计批复', sort: 3 },
  { type: 'DRAWING', label: '施工图设计批复', sort: 4 },
];

export const compositionMappings = [
  {
    title: '桥梁工程',
    icon: '🌉',
    group: 'bridge',
    items: [
      { key: 'BRIDGE_SUPER_LARGE', label: '特大桥', field: 'grandBridge', suffix: ' 座' },
      { key: 'BRIDGE_LARGE', label: '大桥', field: 'theBridge', suffix: ' 座' },
      { key: 'BRIDGE_MEDIUM', label: '中桥', field: 'mediumBridge', suffix: ' 座' },
      { key: 'BRIDGE_LARGE', label: '累计长度', field: 'bridgeLength', suffix: ' m' },
    ],
  },
  {
    title: '航道工程',
    icon: '⛵',
    group: 'channel',
    items: [
      { key: 'CHANNEL_MILEAGE', label: '航道里程', field: 'channelMileage', suffix: ' km' },
      { key: 'CHANNEL_MILEAGE', label: '航道等级', field: 'channelGrade' },
      { key: 'CHANNEL_BRIDGE_NUM', label: '改建桥梁', field: 'bridgeNum', suffix: ' 座' },
      { key: 'CHANNEL_LOCK_NUM', label: '船闸数量', field: 'lockNum', suffix: ' 座' },
    ],
  },
  {
    title: '隧道工程',
    icon: '🚇',
    group: 'tunnel',
    items: [
      { key: 'TUNNEL_SUPER_LONG', label: '特长隧道', field: 'superLongTunnel', suffix: ' 座' },
      { key: 'TUNNEL_LONG', label: '长隧道', field: 'longTunnel', suffix: ' 座' },
      { key: 'TUNNEL_MEDIUM', label: '中隧道', field: 'middleTunnel', suffix: ' 座' },
      { key: 'TUNNEL_SHORT', label: '短隧道', field: 'shortTunnel', suffix: ' 座' },
    ],
  },
  {
    title: '港口工程',
    icon: '⚓',
    group: 'port',
    items: [
      { key: 'PORT_SHIP_CLASS', label: '船舶等级', field: 'shipClass' },
      { key: 'PORT_WHARF_BERTHS', label: '码头泊位', field: 'wharfBerths', suffix: ' 个' },
      { key: 'PORT_BRIDGE_SIZE', label: '引桥尺寸', field: 'lengthAndWidth' },
      { key: 'PORT_BUILDING_NUM', label: '配套建筑', field: 'buildingNum', suffix: ' 个' },
    ],
  },
];
