import { toEntry } from './commonFunctions.mjs';

/**
 * Minimal CSV parser (handles quoted fields, commas and newlines inside quotes).
 */
export function parseCsv(text) {
	let rows = [];
	let row = [];
	let field = '';
	let inQuotes = false;

	for(let i = 0; i < text.length; i++) {
		let c = text[i];
		if(inQuotes) {
			if(c === '"' && text[i + 1] === '"') { field += '"'; i++; }
			else if(c === '"') { inQuotes = false; }
			else { field += c; }
		} else if(c === '"') {
			inQuotes = true;
		} else if(c === ',') {
			row.push(field); field = '';
		} else if(c === '\n' || c === '\r') {
			if(c === '\r' && text[i + 1] === '\n') i++;
			row.push(field); rows.push(row); row = []; field = '';
		} else {
			field += c;
		}
	}
	if(field !== '' || row.length > 0) { row.push(field); rows.push(row); }

	return rows.filter(r => r.some(f => f.trim() !== ''));
}

/**
 * Turns CSV text in the sheet format into breadbot entries.
 * Header: date,event,secondHour,deacons,teachers,priests,bread,hope&light,faith,fsyLesson,weekTopic
 */
export function entriesFromCsv(text) {
	let [header, ...rows] = parseCsv(text);
	let keys = header.map(h => h.trim());
	return rows.map(r => {
		let day = {};
		keys.forEach((k, i) => { day[k] = (r[i] ?? '').trim(); });
		return toEntry(day);
	});
}
