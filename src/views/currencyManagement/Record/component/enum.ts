import { enumToOptions } from '@/utils/enum';

// 交易状态
export enum TransactionStatus {
  WAIT = 'WAIT',
  SUCCESS = 'SUCCESS',
  // FAIL = 'FAIL',
}
export const TransactionStatusOptions = enumToOptions(TransactionStatus, {
  WAIT: '待发放',
  SUCCESS: '已发放',
  // FAIL: '交易失败',
});

// 交易类型
export enum TransactionType {
  PAYOUT = 'PAYOUT',
  PAYIN = 'PAYIN',
  // TRANS = 'TRANS',
  REWARD = 'REWARD',
  ONLINE_QUICK = 'ONLINE_QUICK',
  ONLINE_SPECIAL = 'ONLINE_SPECIAL',
  ONLINE_MOCK = 'ONLINE_MOCK',
  PERIODIC_ASSESSMENT = 'PERIODIC_ASSESSMENT',
  TRAINING_ASSESSMENT = 'TRAINING_ASSESSMENT',
  HIDDEN_DANGER_REWARD = 'HIDDEN_DANGER_REWARD',
  CASH_OUT = 'CASH_OUT',
}
export const TransactionTypeOptions = enumToOptions(TransactionType, {
  PAYOUT: '提现',
  PAYIN: '充值',
  // TRANS: '划转',
  REWARD: '奖励发放',
  ONLINE_QUICK: '在线刷题',
  ONLINE_SPECIAL: '专项练习',
  ONLINE_MOCK: '模拟考试',
  PERIODIC_ASSESSMENT: '定期考核',
  TRAINING_ASSESSMENT: '培训考核',
  HIDDEN_DANGER_REWARD: '隐患奖励',
  CASH_OUT: '兑现',
});

// 问题类型
export enum QuestionType {
  HIDDEN_PROBLEM = 'HIDDEN_PROBLEM',
  SUGGESTION = 'SUGGESTION',
  PROBLEM_COMPLAINT = 'PROBLEM_COMPLAINT',
}
export const QuestionTypeOptions = enumToOptions(QuestionType, {
  HIDDEN_PROBLEM: '隐患问题',
  SUGGESTION: '建议',
  PROBLEM_COMPLAINT: '问题投诉',
});

//充值方式
export enum RechargeMethod {
  WECHAT = 'WECHAT',
  ALIPAY = 'ALIPAY',
  BANKCARD = 'BANKCARD',
}
export const RechargeMethodOptions = enumToOptions(RechargeMethod, {
  WECHAT: '微信',
  ALIPAY: '支付宝',
  BANKCARD: '银行卡',
});

// 账户类型
export enum AccountType {
  PROJECT = 'PROJECT',
  SECTION = 'SECTION',
  PERSON = 'PERSON',
}
export const AccountTypeOptions = enumToOptions(AccountType, {
  PROJECT: '项目账户',
  SECTION: '标段账户',
  PERSON: '个人账户',
});

// 交易账户--账户状态
export enum StatusType {
  NORMAL = '0', // 正常
  ABNORMAL = '1', // 异常
  FROZEN = '3', // 冻结
}
export const StatusTypeOptions = enumToOptions(StatusType, {
  NORMAL: '正常',
  ABNORMAL: '异常',
  FROZEN: '冻结',
});
export const statusConfig = {
  [StatusType.NORMAL]: {
    type: 'success',
    label: '正常',
    class: 'normal-class',
  },
  [StatusType.ABNORMAL]: {
    type: 'warning',
    label: '异常',
    class: 'abnormal-class',
  },
  [StatusType.FROZEN]: {
    type: 'danger',
    label: '冻结',
    class: 'frozen-class',
  },
};

// 资金池--奖励发放状态
export enum RewardStatus {
  NORMAL = '0', // 正常
  ABNORMAL = '1', // 异常
}
export const RewardStatusOptions = enumToOptions(RewardStatus, {
  NORMAL: '未执行',
  ABNORMAL: '已发放',
});
export const RewardStatusConfig = {
  [StatusType.NORMAL]: {
    type: 'success',
    label: '未执行',
    class: 'normal-class',
  },
  [StatusType.ABNORMAL]: {
    type: 'warning',
    label: '已发放',
    class: 'abnormal-class',
  },
};

// 问题下发状态
export enum IssueStatus {
  READY = 'READY',
  FINISH = 'FINISH',
  NONEED = 'NONEED',
}
export const IssueStatusOptions = enumToOptions(IssueStatus, {
  READY: '待下发',
  FINISH: '已下发',
  NONEED: '无需下发',
});
