import { describe, it, expect } from 'vitest';
import { getNextSundayEntry, toDayNumber } from '../src/commonFunctions.mjs';

const data = [
	{ date: '11/22/2026' },
	{ date: '11/29/2026' },
	{ date: '12/6/2026' },
	{ date: '12/13/2026' },
];

describe('getNextSundayEntry', () => {
	it('picks this Sunday on Saturday evening in Chicago, even though UTC is already Sunday', () => {
		// Sat 11/28/2026 7:50 PM CST = Sun 11/29 01:50 UTC (the bug: it used to pick 12/6)
		expect(getNextSundayEntry(data, '2026-11-29T01:50:00Z').date).toBe('11/29/2026');
	});

	it('picks the coming Sunday on a Wednesday', () => {
		expect(getNextSundayEntry(data, '2026-11-25T23:00:00Z').date).toBe('11/29/2026');
	});

	it('picks the coming Sunday on a Friday evening', () => {
		expect(getNextSundayEntry(data, '2026-11-28T03:00:00Z').date).toBe('11/29/2026');
	});

	it('picks that same Sunday on Sunday', () => {
		expect(getNextSundayEntry(data, '2026-11-29T20:00:00Z').date).toBe('11/29/2026');
	});

	it('moves on to the next week on Monday', () => {
		expect(getNextSundayEntry(data, '2026-11-30T18:00:00Z').date).toBe('12/6/2026');
	});

	it('works with ISO dates and unsorted rows', () => {
		let iso = [{ date: '2026-12-06' }, { date: '2026-11-29' }];
		expect(getNextSundayEntry(iso, '2026-11-29T01:50:00Z').date).toBe('2026-11-29');
	});

	it('returns null when there are no upcoming Sundays', () => {
		expect(getNextSundayEntry(data, '2026-12-20T18:00:00Z')).toBeNull();
		expect(getNextSundayEntry([], '2026-12-20T18:00:00Z')).toBeNull();
	});
});

describe('toDayNumber', () => {
	it('reads M/D/YYYY and YYYY-MM-DD the same', () => {
		expect(toDayNumber('11/29/2026')).toBe(20261129);
		expect(toDayNumber('2026-11-29')).toBe(20261129);
	});
});
