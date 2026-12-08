import '@testing-library/jest-dom';

// jsdom 缺少的浏览器 API，供 TDesign 组件渲染使用
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

if (!(globalThis as any).ResizeObserver) {
  (globalThis as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (!(globalThis as any).IntersectionObserver) {
  (globalThis as any).IntersectionObserver = class {
    root = null;
    rootMargin = '';
    thresholds = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  };
}

if (!window.HTMLElement.prototype.scrollIntoView) {
  window.HTMLElement.prototype.scrollIntoView = function () {};
}
// jsdom 没有对象 URL：用固定字符串代替，保证「通过校验后才生成预览」的路径可测
if (!(URL as any).createObjectURL) {
  (URL as any).createObjectURL = (file: File) => 'blob:preview-' + file.name;
  (URL as any).revokeObjectURL = () => {};
}
