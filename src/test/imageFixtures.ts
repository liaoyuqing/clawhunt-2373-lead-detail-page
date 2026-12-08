/** 测试用图片样本：按真实文件头构造，供类型校验与上传用例复用。 */
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG_SIG = [0xff, 0xd8, 0xff, 0xe0];

export function pngFile(name: string): File {
  return new File([new Uint8Array([...PNG_SIG, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52])], name, {
    type: 'image/png',
  });
}

export function jpegFile(name: string): File {
  return new File([new Uint8Array([...JPEG_SIG, 0, 0x10, 0x4a, 0x46, 0x49, 0x46])], name, {
    type: 'image/jpeg',
  });
}

export function webpFile(name: string): File {
  const head = 'RIFF';
  const webp = 'WEBP';
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 4; i += 1) bytes[i] = head.charCodeAt(i);
  for (let i = 0; i < 4; i += 1) bytes[8 + i] = webp.charCodeAt(i);
  return new File([bytes], name, { type: 'image/webp' });
}

/** 伪造的 SVG：浏览器给的 MIME 是图片，但内容是可执行脚本。 */
export function svgFile(name = 'evil.svg'): File {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
  return new File([svg], name, { type: 'image/svg+xml' });
}

/** 伪装成 PNG 的假文件（MIME 骗过 accept，文件头不是 PNG）。 */
export function fakePngFile(name = 'fake.png'): File {
  return new File(['<html><script>alert(1)</script></html>'], name, { type: 'image/png' });
}

export function gifFile(name = 'anim.gif'): File {
  const bytes = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00]);
  return new File([bytes], name, { type: 'image/gif' });
}
