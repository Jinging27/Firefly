import published from "../constants/holiday-calendar.json";
import type { Holiday } from "../types/timeProgressConfig";

const years: Readonly<Record<number, readonly number[] | undefined>> =
	published;
const law = "https://www.gov.cn/zhengce/zhengceku/202411/content_6986381.htm";
const dayMs = 86_400_000;

export type AnnualHolidays = { holidays: Holiday[]; complete: boolean };
const recent = new Map<number, AnnualHolidays>();

// 美国海军天文台的太阳视黄经近似式：距 2000 年两世纪以内精度约 1 角分。
// 清明为视黄经 15°。两端各留 3 角分余量；可能跨北京午夜时交给已知日期回退。
function estimateQingming(year: number): number | undefined {
	if (year < 1800 || year > 2200) return undefined;
	const longitude = (day: number) => {
		const d = (Date.UTC(year, 3, day, -8) - Date.UTC(2000, 0, 1, 12)) / dayMs;
		const g = ((357.529 + 0.98560028 * d) * Math.PI) / 180;
		const l =
			280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
		return ((l % 360) + 360) % 360;
	};
	for (let day = 2; day <= 7; day++) {
		if (longitude(day) < 14.95 && longitude(day + 1) > 15.05) return 400 + day;
	}
	return undefined;
}

// 超出已发布历表时，向系统询问正月、非闰五月和非闰八月；清明不能由农历月日推断。
function calculatedDates(year: number): (number | undefined)[] {
	const dates: (number | undefined)[] = [undefined, estimateQingming(year)];
	try {
		const format = new Intl.DateTimeFormat("en-u-ca-chinese-nu-latn", {
			timeZone: "Asia/Shanghai",
			month: "numeric",
			day: "numeric",
		});
		if (format.resolvedOptions().calendar !== "chinese") return dates;
		const end = Date.UTC(year + 1, 0, 1, 4);
		for (let t = Date.UTC(year, 0, 1, 4); t < end; ) {
			const parts = format.formatToParts(t);
			const month = parts.find((p) => p.type === "month")?.value;
			const day = Number(parts.find((p) => p.type === "day")?.value);
			if (!(day >= 1 && day <= 30)) break;
			const slot =
				month === "1" ? 0 : month === "5" ? 2 : month === "8" ? 3 : -1;
			const target = slot === 0 ? 1 : slot === 2 ? 5 : 15;
			if (slot >= 0 && day <= target) {
				const solar = new Date(t + (target - day) * dayMs);
				dates[slot] = (solar.getUTCMonth() + 1) * 100 + solar.getUTCDate();
			}
			// 每月有 29 或 30 天；走到三十或下月初一，不会跨过下一个月首。
			t += Math.max(1, 30 - day) * dayMs;
		}
	} catch {
		// 缺少农历或时区支持时，仍有按法规生成的固定节日。
	}
	return dates;
}

export function getAnnualHolidays(year: number): AnnualHolidays {
	const cached = recent.get(year);
	if (cached) return cached;
	const holidays: Holiday[] = [];
	const add = (
		name: string,
		md: number,
		source: string,
		verified: boolean,
		sourceUrl?: string,
	) => {
		const month = String(Math.floor(md / 100)).padStart(2, "0");
		const day = String(md % 100).padStart(2, "0");
		holidays.push({
			name,
			date: `${year}-${month}-${day}`,
			source,
			verified,
			sourceUrl,
			coverageYears: [year],
			kind: name === "春节" ? "springFestival" : "publicHoliday",
		});
	};
	for (const [name, md] of [
		["元旦", 101],
		["劳动节", 501],
		["国庆节", 1001],
	] as const) {
		add(name, md, "全国年节及纪念日放假办法（节日本日）", true, law);
	}
	const row = years[year];
	const dates = row ?? calculatedDates(year);
	const names = ["春节", "清明节", "端午节", "中秋节"];
	for (const [i, name] of names.entries()) {
		const md = dates[i];
		if (md === undefined) continue;
		if (row)
			add(
				name,
				md,
				"香港天文台公历与农历日期对照表",
				true,
				`https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T${year}c.txt`,
			);
		else if (i === 1)
			add(
				name,
				md,
				"按太阳视黄经推算（北京时间）",
				false,
				"https://aa.usno.navy.mil/faq/sun_approx",
			);
		else add(name, md, "系统农历换算（北京时间）", false);
	}
	const result = {
		holidays,
		complete: names.every((_, i) => dates[i] !== undefined),
	};
	if (recent.size === 2) recent.delete(recent.keys().next().value as number);
	recent.set(year, result);
	return result;
}
