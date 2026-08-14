// PdReportVo接口定义
interface PdReportVo {
  // 这里根据实际PdReportVo的结构补充字段
  // 示例字段，需根据实际情况修改
  id?: string;
  name?: string;
}

// 主接口定义
export interface TransactionRecord {
  /** 主键id */
  id?: string;

  /** 项目id */
  projectId?: string;

  /** 单位（标段）id */
  orgId?: string;

  /** 身份id */
  auditId?: string;

  /** 交易编号 */
  num?: string;

  /** 问题编号 */
  questionNum?: string;

  /** 支付金额 */
  amount?: number;

  /** 到账金额 */
  income?: number;

  /** 服务费用 */
  charge?: number;

  /** 支出账号 */
  expendAccount?: string;

  /** 支出账户名称 */
  expendAccountName?: string;

  /** 支出账号号码 */
  expendAccountNum?: string;

  /** 收入账户 */
  incomeAccount?: string;

  /** 收入账户名称 */
  incomeAccountName?: string;

  /** 收入账号号码 */
  incomeAccountNum?: string;

  /** 支出账号余额 */
  expendBalance?: number;

  /** 收入账户余额 */
  incomeBalance?: number;

  /** 类型 */
  type?: string;
  /** 类型说明：1充值 2划转 3提现 4奖励发放 */

  /** 方式 */
  way?: string;
  /** 方式说明：1微信 2支付宝 3银行卡 */

  /** 状态 */
  status?: string;
  /** 状态说明：0-等待中 1-交易成功 2-交易失败 */

  /** 报表信息 */
  report?: PdReportVo;

  /** 项目名称 */
  projectName?: string;

  /** 标段名称 */
  sectionName?: string;

  /** 说明 */
  remark?: string;

  /** 剩余蓝盾币 */
  resultCoin?: number;

  /** 应发奖励蓝盾币数 */
  shouldAward?: number;

  /** 实发奖励蓝盾币数 */
  actualAward?: number;

  /** 奖励发放时间 */
  distributionPersonnelTime?: string;

  /** 消息状态码 */
  code?: number;

  /** 消息内容 */
  msg?: string;
}
