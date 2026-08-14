// 随机抽取颜色
export class RandomPicker<T> {
  private items: T[];
  private remainingItems: T[];

  constructor(items: T[]) {
    this.items = [...items]; // 原始数组
    this.remainingItems = [...items]; // 当前轮次剩余的数组
  }

  /**
   * 随机抽取一个未抽取过的项
   * @returns 返回抽取的项
   */
  pickItem(): T {
    if (this.remainingItems.length === 0) {
      // 如果当前轮次的项已经全部抽取完，则重置
      this.remainingItems = [...this.items];
    }

    // 随机生成一个索引
    const randomIndex = Math.floor(Math.random() * this.remainingItems.length);

    // 获取并移除该索引对应的项
    return this.remainingItems.splice(randomIndex, 1)[0];
  }
}

/**
 * 创建一个全局的 RandomPicker 实例
 * @param items 初始数组
 * @returns 返回 RandomPicker 实例
 */
export function createRandomPicker<T>(items: T[]): RandomPicker<T> {
  return new RandomPicker(items);
}
// 定义颜色对象的接口
interface Color {
  color: string;
  fillColor: string;
}

// 将 HSL 转换为 RGB 函数，并返回RGB值
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;

  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

// 生成一组互不相近的颜色函数
function generateDistinctColors(count: number): Color[] {
  const colors: Color[] = [];
  for (let i = 0; i < count; i++) {
    const hue = Math.floor((i * 360) / count); // 均匀分布色相
    const [r, g, b] = hslToRgb(hue, 70, 55); // 固定饱和度和亮度
    colors.push({
      color: `rgb(${r}, ${g}, ${b})`,
      fillColor: `rgba(${r}, ${g}, ${b}, 0.1)`,
    });
  }
  return colors;
}
//   抽取颜色对象
export function getColorObj() {
  // 生成 20 个互不相近的颜色
  const colorArray: Color[] = generateDistinctColors(20);
  const picker = createRandomPicker(colorArray);

  const pickColor = () => picker.pickItem();
  return pickColor();
}
