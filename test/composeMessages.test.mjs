import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { composeLessonMessage, composeBreadMessage, composeDebugMessage } from '../src/composeMessages.mjs';
import { entriesFromCsv } from '../src/csv.mjs';
import { toEntry } from '../src/commonFunctions.mjs';

// Run `npm test` to check these, or `npm run preview` to print the messages for every row of a CSV.

const date = (entry) => new Date(entry.date).toLocaleDateString();

function week(overrides = {}) {
	return toEntry({
		date: '12/7/2025',
		event: '',
		secondHour: 'Priesthood/SS',
		deacons: 'Brother Smith',
		teachers: 'Brother Jones',
		priests: 'Bishop Lee',
		bread: 'Johnson Family',
		'hope&light': 'Sister Hall',
		faith: 'Sister Kim',
		fsyLesson: '',
		weekTopic: 'Matthew 1; Luke 1',
		...overrides,
	});
}

describe('lesson message (Wednesday)', () => {
	it('includes both the Priesthood lesson teachers and the Sunday School lesson', () => {
		let entry = week();
		let message = composeLessonMessage(entry);
		console.log(message);
		expect(message).toBe([
			`Hi! Here's your lesson reminder for ${date(entry)}.`,
			'',
			'Priesthood Lesson',
			'Deacons:  Brother Smith',
			'Teachers: Brother Jones',
			'Priests:  Bishop Lee',
			'',
			'Sunday School',
			'Lesson: Matthew 1; Luke 1',
		].join('\n'));
	});

	it('marks a missing teacher as (None Listed)', () => {
		let message = composeLessonMessage(week({ teachers: '-' }));
		expect(message).toContain('Teachers: (None Listed)');
		expect(message).toContain('Deacons:  Brother Smith');
	});

	it('says no teachers are listed when all three are blank', () => {
		let message = composeLessonMessage(week({ deacons: '', teachers: '', priests: '' }));
		console.log(message);
		expect(message).toContain('Priesthood Lesson\nNo teachers listed yet');
		expect(message).not.toContain('Deacons:');
	});

	it('announces a combined young men\'s lesson', () => {
		let message = composeLessonMessage(week({ deacons: 'Combined', teachers: '', priests: '' }));
		expect(message).toContain('Priesthood Lesson\nCombined young men\'s lesson this week');
	});

	it('shows (None Listed) when there is no weekTopic', () => {
		expect(composeLessonMessage(week({ weekTopic: '' }))).toContain('Sunday School\nLesson: (None Listed)');
	});

	it('still sends lessons on Fast Sunday', () => {
		expect(composeLessonMessage(week({ event: 'Fast Sunday' }))).toContain('Sunday School');
	});

	it.each(['5th Sunday', '5TH', ' 5th sunday '])('sends no lesson message on 5th Sunday (%s)', (secondHour) => {
		expect(composeLessonMessage(week({ secondHour }))).toBe(false);
	});

	it('sends no lesson message for a special event', () => {
		expect(composeLessonMessage(week({ event: 'Stake Conference' }))).toBe(false);
	});
});

describe('bread message (Friday)', () => {
	it('mentions both lessons on a regular week', () => {
		let entry = week();
		let message = composeBreadMessage(entry);
		console.log(message);
		expect(message).toBe([
			`Hi! We have Priesthood and Sunday School this Sunday, ${date(entry)}.`,
			'Bread Assignment: Johnson Family',
		].join('\n'));
	});

	it('keeps the 5th Sunday message', () => {
		let entry = week({ secondHour: '5th Sunday' });
		expect(composeBreadMessage(entry)).toBe([
			`Hi! We have 5th Sunday this week, ${date(entry)}.`,
			'Bread Assignment: Johnson Family',
		].join('\n'));
	});

	it('reminds about Fast Sunday', () => {
		expect(composeBreadMessage(week({ event: 'Fast Sunday' }))).toContain(`Also, don't forget it's Fast Sunday this week!`);
	});

	it('announces a special event with no bread', () => {
		let entry = week({ event: 'stake conference', bread: '' });
		expect(composeBreadMessage(entry)).toBe([
			`Hi! Stake Conference is this Sunday, ${date(entry)}.`,
			'No bread assignment this week!',
		].join('\n'));
	});
});

describe('sample CSV in the new format', () => {
	let entries = entriesFromCsv(readFileSync(new URL('./sample.csv', import.meta.url), 'utf8'));

	it('reads every column, including hope&light, fsyLesson and quoted weekTopic', () => {
		expect(entries).toHaveLength(5);
		expect(entries[0]).toMatchObject({
			date: '12/7/2025',
			event: 'Fast Sunday',
			deacons: 'Brother Smith',
			hopeAndLight: 'Sister Hall',
			faith: 'Sister Kim',
			fsyLesson: '',
			weekTopic: 'Matthew 1; Luke 1: "He Shall Be Great"',
		});
	});

	it('renders the debug message for every row', () => {
		for(let entry of entries) {
			let message = composeDebugMessage(entry);
			console.log(message + '\n');
			expect(message).toContain(JSON.stringify(entry));
		}
	});
});
