interface EnmusBaseType {
  label: string;
  value: string | number;
}
// 根据value获取对应label
export function labelOf(value: string, source: EnmusBaseType[]) {
  return source.find((item) => item.value === value)?.label || null;
}
