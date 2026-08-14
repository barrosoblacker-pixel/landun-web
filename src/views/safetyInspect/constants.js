export let INSPECT_TYPE =[
    {
        label:'危大工程',
        value:'DANGER_BIG',
        elTagType: 'warning',
        elTagClass: 'warning',
    }
]
// 危大工程指标列表属性配置
export let indicatorMap = [
    {
      title:'指标类别',
      label:'category'
    },
    {
      title:'指标类型',
      label:'type'
    },
    {
      title:'检测内容',
      label:'content'
    },
    {
      title:'标准',
      label:'standard'
    },
    {
      title:'频率',
      label:'frequency'
    },
    {
      title:'方法',
      label:'method'
    },
  ]
/**
 * 检查 "传入数组" 是否至少有一个元素包含在 "比对数组" 中
 * @param {Array} sourceArray - 传入数组：被检查的数组
 * @param {Array} targetArray - 比对数组：用于比对的数组
 * @returns {boolean} 如果传入数组中至少有一个元素存在于比对数组中，返回 true
 */
export function hasElementInTarget(sourceArray, targetArray) {
  const targetSet = new Set(targetArray); // 提升查找性能
  return sourceArray.some(element => targetSet.has(element));
}