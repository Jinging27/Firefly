import type { TimeProgressConfig } from "@/types/timeProgressConfig";

const notice2027 = {
	source: "国务院办公厅关于2027年部分节假日安排的通知",
	sourceUrl: "https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm",
	verified: true,
	coverageYears: Object.freeze([2027]),
};

export const timeProgressConfig: TimeProgressConfig = Object.freeze({
	title: "时间进度",
	// 倒计时取节日当天的北京时间零点，连休的起始日期可能更早。
	holidays: Object.freeze([
		{
			name: "中秋节",
			date: "2026-09-25",
			source: "国务院办公厅关于2026年部分节假日安排的通知",
			sourceUrl:
				"https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm",
			verified: true,
			coverageYears: Object.freeze([2026]),
		},
		{
			name: "国庆节",
			date: "2026-10-01",
			source: "国务院办公厅关于2026年部分节假日安排的通知",
			sourceUrl:
				"https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm",
			verified: true,
			coverageYears: Object.freeze([2026]),
		},
		{ ...notice2027, name: "元旦", date: "2027-01-01" },
		{ ...notice2027, name: "清明节", date: "2027-04-05" },
		{ ...notice2027, name: "劳动节", date: "2027-05-01" },
		{ ...notice2027, name: "端午节", date: "2027-06-09" },
		{ ...notice2027, name: "中秋节", date: "2027-09-15" },
		{ ...notice2027, name: "国庆节", date: "2027-10-01" },
		// 《全国年节及纪念日放假办法》第二条规定元旦为 1 月 1 日。
		{
			name: "元旦",
			date: "2028-01-01",
			source: "全国年节及纪念日放假办法（第二条）",
			sourceUrl:
				"https://www.gov.cn/zhengce/zhengceku/202411/content_6986381.htm",
			verified: true,
			coverageYears: Object.freeze([2028]),
		},
	]),
	// 春节日期是本地审核的农历换算结果，不在浏览器端发起请求；每年更新前需重新核对。
	springFestivals: Object.freeze([
		{
			name: "春节",
			date: "2027-02-06",
			source: "农历春节日期（本地审核数据）",
			verified: true,
			coverageYears: Object.freeze([2027]),
			kind: "springFestival" as const,
		},
	]),
});
