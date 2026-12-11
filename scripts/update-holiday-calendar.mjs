// 手工刷新香港天文台已发布的历表；日常构建和浏览器不运行此脚本。
import { readFile, writeFile } from "node:fs/promises";

const firstYear = 2026;
const output = new URL(
	"../src/constants/holiday-calendar.json",
	import.meta.url,
);
const existing = JSON.parse(
	await readFile(output, "utf8").catch((error) => {
		if (error.code === "ENOENT") return "{}";
		throw error;
	}),
);
const currentEnd = Math.max(2100, ...Object.keys(existing).map(Number));
const lastYear = Number(process.argv[2] ?? currentEnd);
if (!Number.isInteger(lastYear) || lastYear < currentEnd || lastYear > 9999) {
	throw new Error("请提供已发布的历表末年，且不得缩短现有覆盖范围。");
}

async function readYear(year) {
	const url = `https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T${year}c.txt`;
	const response = await fetch(url, {
		redirect: "error",
		signal: AbortSignal.timeout(20000),
	});
	if (!response.ok) throw new Error(`${year} 年历表返回 ${response.status}`);
	const bytes = await response.arrayBuffer();
	let text = new TextDecoder().decode(bytes);
	if (!text.includes("農曆日期")) text = new TextDecoder("big5").decode(bytes);
	const dates = [];
	let lunarMonth = "";
	let dayCount = 0;
	for (const match of text.matchAll(
		/^(\d+)年\s*(\d+)月\s*(\d+)日\s+([^\s]+)[^\r\n]*/gm,
	)) {
		const [, rowYear, month, day, lunar] = match;
		const expected = new Date(Date.UTC(year, 0, ++dayCount));
		if (
			+rowYear !== year ||
			+month !== expected.getUTCMonth() + 1 ||
			+day !== expected.getUTCDate()
		) {
			throw new Error(`${year} 年历表日期不连续：${match[0]}`);
		}
		if (lunar.endsWith("月")) lunarMonth = lunar;
		const slot =
			lunar === "正月"
				? 0
				: match[0].includes("清明")
					? 1
					: lunarMonth === "五月" && lunar === "初五"
						? 2
						: lunarMonth === "八月" && lunar === "十五"
							? 3
							: -1;
		if (slot < 0) continue;
		if (dates[slot] !== undefined) throw new Error(`${year} 年历表有重复节日`);
		dates[slot] = Number(month) * 100 + Number(day);
	}
	const yearDays = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86400000;
	if (dayCount !== yearDays || [0, 1, 2, 3].some((i) => !dates[i]))
		throw new Error(`${year} 年历表不完整`);
	return `\t"${year}": [${dates.join(", ")}]`;
}

const rows = [];
for (let start = firstYear; start <= lastYear; start += 3) {
	const years = Array.from(
		{ length: Math.min(3, lastYear - start + 1) },
		(_, i) => start + i,
	);
	rows.push(...(await Promise.all(years.map(readYear))));
}
await writeFile(output, `{\n${rows.join(",\n")}\n}\n`);
console.log(
	`已从香港天文台校验 ${rows.length} 份完整年历，保存春节、清明、端午和中秋的节日本日。`,
);
