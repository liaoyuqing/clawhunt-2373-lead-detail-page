/**
 * 图片类型白名单：只按文件头（magic bytes）判断，不信任浏览器给的 MIME。
 * 只放行 PNG / JPEG / WebP；SVG、GIF、HTML 等一律拒绝，
 * 因为 SVG 可以内嵌 <script>，一旦当成图片渲染就等于把脚本带进页面。
 */
export type ImageKind = 'png' | 'jpeg' | 'webp';

export const IMAGE_ONLY_HINT = '只支持 PNG/JPEG/WebP 图片';

/** 读取文件头（默认前 16 字节）。 */
export async function readHead(file: File, size = 16): Promise<Uint8Array> {
  const blob = file.slice(0, size);
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  // 老环境兜底：用 FileReader 读同样的前若干字节
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

const ascii = (bytes: Uint8Array, start: number, len: number) =>
  String.fromCharCode(...Array.from(bytes.slice(start, start + len)));

/** 按 magic bytes 判定真实图片类型；不是这三种就返回 null。 */
export function sniffImageKind(bytes: Uint8Array): ImageKind | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    return 'webp';
  }
  return null;
}

export interface GuardOk { ok: true; kind: ImageKind }
export interface GuardFail { ok: false; reason: string }
export type GuardResult = GuardOk | GuardFail;

/** 校验单个文件；通过后才允许生成预览地址。 */
export async function guardImageFile(file: File): Promise<GuardResult> {
  let bytes: Uint8Array;
  try {
    bytes = await readHead(file);
  } catch {
    return { ok: false, reason: IMAGE_ONLY_HINT };
  }
  const kind = sniffImageKind(bytes);
  if (!kind) return { ok: false, reason: IMAGE_ONLY_HINT };
  return { ok: true, kind };
}

/** 批量校验：返回放行的文件与被拒绝的文件名。 */
export async function guardImageFiles(files: File[]): Promise<{ accepted: File[]; rejected: string[] }> {
  const accepted: File[] = [];
  const rejected: string[] = [];
  for (const file of files) {
    const result = await guardImageFile(file);
    if (result.ok) accepted.push(file);
    else rejected.push(file.name);
  }
  return { accepted, rejected };
}
