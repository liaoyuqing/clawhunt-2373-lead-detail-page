import { describe, it, expect } from 'vitest';
import { maskPhone } from '../utils/mask';

describe('maskPhone 严格校验：整串必须是 11 位大陆手机号', () => {
  it('11 位手机号保留后 4 位', () => {
    expect(maskPhone('13700005678')).toBe('****5678');
  });

  it('15 位脏串整体打码，不露出尾号', () => {
    expect(maskPhone('13700005678000')).toBe('****');
  });

  it('带 +86 前缀与分隔符的号码归一后保留后 4 位', () => {
    expect(maskPhone('+86 137-0000-5678')).toBe('****5678');
  });

  it('夹带文字的非法输入整体打码', () => {
    expect(maskPhone('电话1234')).toBe('****');
  });
});
