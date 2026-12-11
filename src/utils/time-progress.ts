import type { Holiday } from "@/types/timeProgressConfig";
import { getAnnualHolidays } from "./holiday-calendar";

const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const OFFICIAL_HOLIDAY_SOURCE_HOSTS = new Set(["www.gov.cn"]);

export type TimeProgress = {
	currentDay: number;
	percent: number;
};

export type HolidayCountdown = {
	holiday: Holiday;
	milliseconds: number;
	knownOnly?: boolean;
};

function toBeijingTimestamp(date: Date): number {
	return date.getTime() + BEIJING_OFFSET_MS;
}

function getBeijingParts(date: Date) {
	const beijingDate = new Date(toBeijingTimestamp(date));
	return {
		year: beijingDate.getUTCFullYear(),
		month: beijingDate.getUTCMonth(),
		day: beijingDate.getUTCDate(),
		weekday: beijingDate.getUTCDay(),
	};
}

function toBeijingMidnight(year: number, month: number, day: number): number {
	return Date.UTC(year, month, day) - BEIJING_OFFSET_MS;
}

function getProgress(
	date: Date,
	start: number,
	end: number,
	currentDay: number,
): TimeProgress {
	const ratio = Math.min(
		1,
		Math.max(0, (date.getTime() - start) / (end - start)),
	);
	const percent =
		ratio >= 1 ? 100 : Math.min(99.9, Number((ratio * 100).toFixed(1)));
	return {
		currentDay,
		percent,
	};
}

export function getBeijingYearProgress(date: Date = new Date()): TimeProgress {
	const { year, day } = getBeijingParts(date);
	return getProgress(
		date,
		toBeijingMidnight(year, 0, 1),
		toBeijingMidnight(year + 1, 0, 1),
		day,
	);
}

export function getBeijingMonthProgress(date: Date = new Date()): TimeProgress {
	const { year, month, day } = getBeijingParts(date);
	return getProgress(
		date,
		toBeijingMidnight(year, month, 1),
		toBeijingMidnight(year, month + 1, 1),
		day,
	);
}

export function getBeijingWeekProgress(date: Date = new Date()): TimeProgress {
	const { year, month, day, weekday } = getBeijingParts(date);
	const daysFromMonday = (weekday + 6) % 7;
	const currentMidnight = toBeijingMidnight(year, month, day);
	const weekStart = currentMidnight - daysFromMonday * DAY_MS;
	return getProgress(
		date,
		weekStart,
		weekStart + 7 * DAY_MS,
		daysFromMonday + 1,
	);
}

function parseHolidayDate(date: string): number | null {
	if (!/^\d{4,6}-\d{2}-\d{2}$/.test(date)) return null;
	const [year, month, day] = date.split("-").map(Number);
	const timestamp = toBeijingMidnight(year, month - 1, day);
	const parsed = new Date(timestamp + BEIJING_OFFSET_MS);
	if (
		parsed.getUTCFullYear() !== year ||
		parsed.getUTCMonth() !== month - 1 ||
		parsed.getUTCDate() !== day
	) {
		return null;
	}
	return timestamp;
}

export function hasOfficialHolidaySource(holiday: Holiday): boolean {
	if (holiday.verified !== true || typeof holiday.sourceUrl !== "string")
		return false;
	try {
		const url = new URL(holiday.sourceUrl);
		return (
			url.protocol === "https:" &&
			url.port === "" &&
			url.username === "" &&
			url.password === "" &&
			OFFICIAL_HOLIDAY_SOURCE_HOSTS.has(url.hostname.toLowerCase())
		);
	} catch {
		return false;
	}
}

type Candidate = { holiday: Holiday; timestamp: number };
type Schedule = { year: number; knownOnly: boolean; candidates: Candidate[] };
const empty: readonly Holiday[] = [];
const publicSchedules = new WeakMap<readonly Holiday[], Schedule>();
const springSchedules = new WeakMap<readonly Holiday[], Schedule>();

function nextCountdown(
	now: Date,
	overrides: readonly Holiday[],
	spring: boolean,
): HolidayCountdown | null {
	const instant = now.getTime();
	if (!Number.isFinite(instant)) return null;
	const { year } = getBeijingParts(now);
	const cache = spring ? springSchedules : publicSchedules;
	let schedule = cache.get(overrides);
	if (schedule?.year !== year) {
		const candidates: Candidate[] = [];
		const current = getAnnualHolidays(year);
		for (const y of [year, year + 1]) {
			const annual = y === year ? current : getAnnualHolidays(y);
			const entries = new Map<string, Candidate>();
			const add = (holiday: Holiday) => {
				if (
					(holiday.kind === "springFestival") !== spring ||
					!holiday.coverageYears.includes(y)
				)
					return;
				const timestamp = parseHolidayDate(holiday.date);
				if (
					timestamp === null ||
					getBeijingParts(new Date(timestamp)).year !== y
				)
					return;
				entries.set(spring ? "春节" : holiday.name, { holiday, timestamp });
			};
			for (const holiday of annual.holidays) add(holiday);
			// 先按年份和节日订正，再筛选时间；否则已过的订正可能重新露出旧日期。
			for (const holiday of overrides) {
				if (
					spring ? holiday.verified === true : hasOfficialHolidaySource(holiday)
				)
					add(holiday);
			}
			candidates.push(...entries.values());
		}
		schedule = {
			year,
			knownOnly: !spring && !current.complete,
			candidates: candidates.sort((a, b) => a.timestamp - b.timestamp),
		};
		cache.set(overrides, schedule);
	}
	const next = schedule.candidates.find((c) => c.timestamp >= instant);
	return next
		? {
				holiday: next.holiday,
				milliseconds: next.timestamp - instant,
				knownOnly: schedule.knownOnly,
			}
		: null;
}

export function getNextHolidayCountdown(
	now: Date = new Date(),
	holidays: readonly Holiday[] = empty,
): HolidayCountdown | null {
	return nextCountdown(now, holidays, false);
}

export function getNextSpringFestivalCountdown(
	now: Date = new Date(),
	springFestivals: readonly Holiday[] = empty,
): HolidayCountdown | null {
	return nextCountdown(now, springFestivals, true);
}
