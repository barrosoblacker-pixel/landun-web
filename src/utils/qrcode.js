/**
 * 生成二维码并返回File对象
 * @param {string} content - 二维码内容
 * @param {string} fileName - 文件名（默认：qrcode.png）
 * @param {Object} [options] - 二维码配置选项
 * @param {number} [options.width=256] - 二维码宽度
 * @param {number} [options.margin=1] - 边距
 * @param {string} [options.darkColor="#000000"] - 前景色
 * @param {string} [options.lightColor="#FFFFFF"] - 背景色
 * @returns {Promise<File>} - 生成的二维码File对象
 */
export async function generateQRCodeFile(content, fileName = 'qrcode.png', options = {}) {
  if (!content) {
    throw new Error('二维码内容不能为空');
  }

  try {
    // 导入qrcode库
    const qrcode = await import('qrcode');

    // 配置选项默认值
    const { width = 256, margin = 1, darkColor = '#000000', lightColor = '#FFFFFF' } = options;

    // 直接生成并返回DataURL
    return await qrcode.toDataURL(content, {
      width,
      margin,
      color: {
        dark: darkColor,
        light: lightColor,
      },
    });
  } catch (error) {
    console.error('生成二维码失败:', error);
    throw new Error(`生成二维码失败: ${error.message}`);
  }
}
