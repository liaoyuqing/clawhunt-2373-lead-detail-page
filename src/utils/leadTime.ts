import dayjs, { type Dayjs } from 'dayjs';

/** 发生时间选择器的下界：server_time 往前 48 小时（严格早于才禁）。 */
export const FOLLOW_MIN_HOURS = 48;

export function followMinTime(serverTime: string | number | Date): Dayjs {
  return dayjs(serverTime).subtract(FOLLOW_MIN_HOURS, 'hour');
}

/**
 * DatePicker.disableDate 的判定：
 * 早于下界所在「整天」的日期整日禁用；下界当天可用，具体时分由 disableTime 处理。
 * 用时间戳比较，跨月/跨时区不受影响。
 */
export function isDateDisabled(date: Date | string | number, serverTime: string | number | Date): boolean {
  const minDay = followMinTime(serverTime).startOf('day');
  return dayjs(date).startOf('day').isBefore(minDay);
}

/**
 * DatePicker.disableTime 的判定：
 * 仅对「下界当天」限制时分秒，早于下界时刻的时/分/秒分别禁用；其它日期不限制。
 */
export function disabledTimeFor(date: Date, serverTime: string | number | Date): {
  hour?: number[];
  minute?: number[];
  second?: number[];
} {
  const min = followMinTime(serverTime);
  const d = dayjs(date);
  if (!d.isSame(min, 'day')) return {};
  const hours: number[] = [];
  const minutes: number[] = [];
  const seconds: number[] = [];
  for (let h = 0; h < 24; h += 1) {
    if (h < min.hour()) hours.push(h);
  }
  for (let m = 0; m < 60; m += 1) {
    if (m < min.minute()) minutes.push(m);
  }
  for (let s = 0; s < 60; s += 1) {
    if (s < min.second()) seconds.push(s);
  }
  return { hour: hours, minute: minutes, second: seconds };
}

/** 距回收天数文案。 */
export function recycleText(days: number): string {
  return days >= 0 ? `距回收还剩 ${days} 天` : `已超过回收期 ${Math.abs(days)} 天`;
}

/** 停留时长文案（分钟 → 天/小时）。 */
export function stayText(minutes: number): string {
  if (minutes < 60) return `已停留 ${minutes} 分钟`;
  if (minutes < 60 * 24) return `已停留 ${Math.floor(minutes / 60)} 小时`;
  return `已停留 ${Math.floor(minutes / (60 * 24))} 天`;
}

/** ISO → 'MM-DD HH:mm'，时间线展示用。 */
export function fmtTime(iso: string): string {
  return dayjs(iso).format('MM-DD HH:mm');
}
/**
 * 组合判定：该「日期+时刻」是否因早于 48 小时下界而不可选。
 * - 早于下界所在整天 → true
 * - 正是下界当天 → 比较时刻，严格早于下界时刻才 true（48 小时整为 false）
 * - 下界之后 → false
 */
export function isDateTimeDisabled(
  date: Date | string | number,
  serverTime: string | number | Date,
): boolean {
  const min = followMinTime(serverTime);
  const d = dayjs(date);
  if (isDateDisabled(d.toDate(), serverTime)) return true;
  if (d.isSame(min, 'day')) return d.isBefore(min);
  return false;
}
/** 下次跟进时间：默认 = server_time + 24 小时（可与 server_time 相同或更晚）。 */
export function nextFollowDefault(serverTime: string | number | Date): string {
  return dayjs(serverTime).add(24, 'hour').format('YYYY-MM-DD HH:mm');
}

/** 下次跟进时间不得早于 server_time（严格早于才拦，相等允许）。 */
export function isNextFollowTooEarly(
  date: string | number | Date,
  serverTime: string | number | Date,
): boolean {
  return dayjs(date).isBefore(dayjs(serverTime));
}

/** 下次跟进时间：早于 server_time 所在整天的日期整日禁用。 */
export function nextDateDisabled(date: Date | string | number, serverTime: string | number | Date): boolean {
  return dayjs(date).startOf('day').isBefore(dayjs(serverTime).startOf('day'));
}

/** 下次跟进时间：server_time 当天按时分秒禁用更早的时/分。 */
export function nextDisabledTimeFor(date: Date, serverTime: string | number | Date): {
  hour?: number[];
  minute?: number[];
} {
  const min = dayjs(serverTime);
  const d = dayjs(date);
  if (!d.isSame(min, 'day')) return {};
  const hours: number[] = [];
  const minutes: number[] = [];
  for (let h = 0; h < 24; h += 1) if (h < min.hour()) hours.push(h);
  for (let m = 0; m < 60; m += 1) if (m < min.minute()) minutes.push(m);
  return { hour: hours, minute: minutes };
}
