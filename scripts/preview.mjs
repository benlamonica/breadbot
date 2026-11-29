// Print every message breadbot would send for each row of a CSV export of the sheet.
// Usage: npm run preview [-- path/to/sheet.csv]   (defaults to test/sample.csv)
import { readFileSync } from 'node:fs';
import { entriesFromCsv } from '../src/csv.mjs';
import { composeLessonMessage, composeBreadMessage } from '../src/composeMessages.mjs';

let file = process.argv[2] ?? new URL('../test/sample.csv', import.meta.url);
let entries = entriesFromCsv(readFileSync(file, 'utf8'));

for(let entry of entries) {
	let lesson = composeLessonMessage(entry);
	console.log(`================ ${entry.date} ================`);
	console.log('--- Wednesday (lesson) ---');
	console.log(lesson === false ? '[No lesson message this week]' : lesson);
	console.log('--- Friday (bread) ---');
	console.log(composeBreadMessage(entry));
	console.log();
}
