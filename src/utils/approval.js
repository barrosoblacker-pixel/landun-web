import { CONDITION_ENUM_TYPE } from '@/enums/processApproval';

function All() {}
All.prototype = {
  timer: '',
  debounce(fn, delay = 500) {
    let _this = this;
    return function (arg) {
      //获取函数的作用域和变量
      let that = this;
      let args = arg;
      clearTimeout(_this.timer); // 清除定时器
      _this.timer = setTimeout(function () {
        fn.call(that, args);
      }, delay);
    };
  },
  setCookie(val) {
    //cookie设置[{key:value}]、获取key、清除['key1','key2']
    for (let i = 0, len = val.length; i < len; i++) {
      for (let key in val[i]) {
        document.cookie = key + '=' + encodeURIComponent(val[i][key]) + '; path=/';
      }
    }
  },
  getCookie(name) {
    let strCookie = document.cookie;
    let arrCookie = strCookie.split('; ');
    for (let i = 0, len = arrCookie.length; i < len; i++) {
      let arr = arrCookie[i].split('=');
      if (name == arr[0]) {
        return decodeURIComponent(arr[1]);
      }
    }
  },
  clearCookie(name) {
    let myDate = new Date();
    myDate.setTime(-1000); //设置时间
    for (let i = 0, len = name.length; i < len; i++) {
      document.cookie = '' + name[i] + "=''; path=/; expires=" + myDate.toGMTString();
    }
  },
  arrToStr(arr) {
    if (arr) {
      return arr
        .map((item) => {
          return item.name;
        })
        .toString();
    }
  },
  toggleClass(arr, elem, key = 'id') {
    return arr.some((item) => {
      return item[key] == elem[key];
    });
  },
  toChecked(arr, elem, key = 'id') {
    let isIncludes = this.toggleClass(arr, elem, key);
    if (isIncludes) {
      this.removeEle(arr, elem, key);
    } else {
      arr.push(elem);
    }
  },
  removeEle(arr, elem, key = 'id') {
    let includesIndex;
    arr.map((item, index) => {
      if (item[key] == elem[key]) {
        includesIndex = index;
      }
    });
    arr.splice(includesIndex, 1);
  },
  setPromoterStr(nodeConfig) {
    const { eventType, eventId, nodeUserList } = nodeConfig;
    if (eventType) {
      if (eventType === 'ALL_TYPES_OF_EVENTS') {
        return '全部人员';
      } else if (eventId && nodeUserList?.length) {
        return nodeUserList.map((item) => item.name).join(',');
      } else return '请选择发起人';
    }
  },
  setApproverStr(nodeConfig) {
    const { multiPersonApprovalMethod, eventType, generalType, nodeUserList } = nodeConfig;

    if (eventType === 'INTERNAL') {
      if (generalType === 'SOME_PERSONNEL_TYPES_OF_EVENTS') {
        if (nodeUserList.length && multiPersonApprovalMethod) {
          return nodeUserList.map((item) => item.name).join(',');
        }
      } else if (generalType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS') {
        if (nodeUserList.length && multiPersonApprovalMethod) {
          return nodeUserList.map((item) => item.name).join(',');
        }
      } else if (generalType === 'ACCORDING_POSITION_TYPES_OF_EVENTS') {
        if (nodeUserList.length && multiPersonApprovalMethod) {
          return nodeUserList.map((item) => item.name).join(',');
        }
      }
    } else if (eventType === 'SUPERVISION_APPROVAL') {
      if (generalType) {
        if (nodeUserList.length && multiPersonApprovalMethod) {
          return nodeUserList.map((item) => item.name).join(',');
        } else return '请设置监理审核人';
      } else return '请设置监理审核人';
    } else if (eventType === 'CONSTRUCTION_APPROVAL') {
      if (generalType) {
        if (nodeUserList.length && multiPersonApprovalMethod) {
          return nodeUserList.map((item) => item.name).join(',');
        } else return '请设置建设审核人';
      } else return '请设置建设审核人';
    }
    return '请设置审核人';
  },
  dealStr(str, obj) {
    let arr = [];
    let list = str.split(',');
    for (let elem in obj) {
      list.map((item) => {
        if (item == elem) {
          arr.push(obj[elem].value);
        }
      });
    }
    return arr.join('或');
  },
  conditionStr(nodeConfig, index) {
    const config = nodeConfig.conditionNodes?.[index];
    if (!config.nodeUserList?.length) {
      return index == nodeConfig.conditionNodes.length - 1 && nodeConfig.conditionNodes[0].nodeUserList.length !== 0
        ? '其他条件进入此流程'
        : '请设置条件';
    } else {
      let str = '';
      for (let i = 0; i < config.nodeUserList.length; i++) {
        let { conditionOneName, conditionTwoName } = config.nodeUserList[i];
        if (config?.type && conditionOneName && conditionTwoName) {
          let optTypeStr = config.type === CONDITION_ENUM_TYPE['EQUAL_TO'] ? '=' : '≠';
          str += `${conditionOneName} ${optTypeStr} ${conditionTwoName} `;
        }
      }
      return str.length ? str : '请设置条件';
    }
  },
  coperStr(nodeConfig) {
    if (nodeConfig.nodeUserList.length !== 0) {
      return nodeConfig.nodeUserList.map((item) => item.nickName).join(',');
    } else {
      return '发起人自选';
    }
  },
};

export default new All();
