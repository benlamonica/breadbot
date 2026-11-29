

export function replaceNoValue(value) {
	if(value === '' || value === undefined || value === null || value === false || value === '-') {
		return '(None Listed)';
	} else {
		return value;
	}
}

export function toTitleCase(str) {
  return str.replace(
    /\w\S*/g,
    function(txt) {
      return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    }
  );
}

export async function logError(debugKey, message) {
	console.error(message);
	return await sendMessage(debugKey, message);
}

/**
 * Gets breadbot data.
 * Modify if not using Google Sheets and Sheety or if data processing is needed.
 */
export async function getBreadbotData(sheetyUrl, sheetyKey, debugKey) {
	// Uncomment this line if your Sheety access limits are being used up.
	// logError(debugKey, 'Fetching sheety data!');

	let res = await fetch(sheetyUrl, {
		headers: {
			Authorization: 'Bearer ' + sheetyKey
		}
	});
	if(!res.ok) {
		await logError(debugKey, `sheety fetch failed\n\n${await res.text()}`);
		return undefined;
	}

	let data = await res.json();
	let days = data.sheet1;

	let result = [];

	days.forEach(day => {
		result.push(toEntry(day));
	});

	return result;
}

/**
 * Normalizes one row of sheet data into the entry shape the message composers use.
 * Expected columns: date,event,secondHour,deacons,teachers,priests,bread,hope&light,faith,fsyLesson,weekTopic
 * Sheety camelCases headers, so "hope&light" may arrive as "hopeLight" or "hope&light".
 */
export function toEntry(day) {
	return {
		date: day.date,
		event: day.event,
		secondHour: day.secondHour,
		deacons: day.deacons,
		teachers: day.teachers,
		priests: day.priests,
		bread: day.bread,
		hopeAndLight: day.hopeLight ?? day['hope&light'] ?? day.hopeAndLight,
		faith: day.faith,
		fsyLesson: day.fsyLesson,
		weekTopic: day.weekTopic
	};
}

export const DEFAULT_TIME_ZONE = 'America/Chicago';

/**
 * Turns a sheet date ("11/29/2026", "2026-11-29", ...) into a comparable YYYYMMDD number.
 * Only the calendar day matters, so time zones can't shift it.
 */
export function toDayNumber(value) {
	let text = (value ?? '').toString().trim();
	let m = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
	if(m) return Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]);
	m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
	if(m) {
		let year = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]);
		return year * 10000 + Number(m[1]) * 100 + Number(m[2]);
	}
	let d = new Date(text);
	if(isNaN(d)) return NaN;
	return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

/**
 * Today's calendar day in the ward's time zone, as a YYYYMMDD number.
 */
export function todayDayNumber(now, timeZone = DEFAULT_TIME_ZONE) {
	let parts = new Intl.DateTimeFormat('en-US', {
		timeZone, year: 'numeric', month: 'numeric', day: 'numeric'
	}).formatToParts(new Date(now));
	let get = (type) => Number(parts.find(p => p.type === type).value);
	return get('year') * 10000 + get('month') * 100 + get('day');
}

/**
 * Returns the entry for the upcoming Sunday: the earliest entry dated today or later,
 * where "today" is the calendar day in the ward's time zone (not UTC, which Lambda runs in).
 * On a Sunday this is that same Sunday.
 */
export function getNextSundayEntry(data, now, timeZone = DEFAULT_TIME_ZONE) {
	if(!data || data.length === 0) return null;

	let today = todayDayNumber(now, timeZone);
	let best = null;
	let bestDay = Infinity;

	for(let entry of data) {
		let day = toDayNumber(entry.date);
		if(day >= today && day < bestDay) {
			best = entry;
			bestDay = day;
		}
	}

	return best;
}

/** @deprecated use getNextSundayEntry */
export const getTodaysEntry = getNextSundayEntry;

export async function sendMessage(key, message) {
	let res = await fetch("https://api.groupme.com/v3/bots/post",
		{
			method: 'POST',
			body: JSON.stringify({
				"bot_id"  : key,
				"text"    : message
			})
		}
	);

	return res;
}
