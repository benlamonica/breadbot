
import { toTitleCase, replaceNoValue } from './commonFunctions.mjs';

const SECOND_HOUR_EVENTS = [
	'FAST SUNDAY',
	'PRIMARY PROGRAM'
];

function hasValue(value) {
	return replaceNoValue(value) !== '(None Listed)';
}

/**
 * A special event (anything except Fast Sunday / Primary Program) replaces the second hour.
 */
export function isSpecialEvent(entry) {
	return !!entry.event && !SECOND_HOUR_EVENTS.includes(entry.event.trim().toUpperCase());
}

/**
 * True when the second hour is 5th Sunday. Accepts "5th Sunday" as well as the older "5TH".
 */
export function isFifthSunday(entry) {
	let value = (entry.secondHour ?? '').toString().trim().toUpperCase();
	return value === '5TH' || value === '5TH SUNDAY';
}

function formatDate(entry) {
	return (new Date(entry.date)).toLocaleDateString();
}

export function composeBreadMessage(entry) {
	let lines = [];
	let formattedDate = formatDate(entry);

	if(isSpecialEvent(entry)) {
		// Special event, no second hour and possibly no sacrament meeting

		lines.push(`Hi! ${toTitleCase(entry.event)} is this Sunday, ${formattedDate}.`);

		if(!entry.bread) {
			lines.push(`No bread assignment this week!`);
		}
	} else {
		if(isFifthSunday(entry)) {
			lines.push(`Hi! We have 5th Sunday this week, ${formattedDate}.`);
		} else {
			lines.push(`Hi! We have Priesthood and Sunday School this Sunday, ${formattedDate}.`);
		}

		if(entry.event?.trim().toUpperCase() == 'FAST SUNDAY') {
			lines.push(`Also, don't forget it's Fast Sunday this week!`);
		}
	}

	if(entry.bread) {
		lines.push(`Bread Assignment: ${replaceNoValue(entry.bread)}`);
	}

	return lines.join('\n');
}

function composePriesthoodLines(entry) {
	let lines = ['Priesthood Lesson'];

	if(entry.deacons?.toString().toLowerCase().includes('combined')) {
		lines.push('Combined young men\'s lesson this week');
	} else if(![entry.deacons, entry.teachers, entry.priests].some(hasValue)) {
		lines.push('No teachers listed yet');
	} else {
		lines.push(`Deacons:  ${replaceNoValue(entry.deacons)}`);
		lines.push(`Teachers: ${replaceNoValue(entry.teachers)}`);
		lines.push(`Priests:  ${replaceNoValue(entry.priests)}`);
	}

	return lines;
}

function composeSundaySchoolLines(entry) {
	return [
		'Sunday School',
		`Lesson: ${replaceNoValue(entry.weekTopic)}`
	];
}

/**
 * Wednesday reminder. Every regular week has both a Priesthood lesson and a Sunday School lesson.
 * Special events and 5th Sundays get no lesson message (same as before).
 */
export function composeLessonMessage(entry) {
	if(isSpecialEvent(entry) || isFifthSunday(entry)) {
		return false;
	}

	let lines = [];
	lines.push(`Hi! Here's your lesson reminder for ${formatDate(entry)}.`);
	lines.push('');
	lines.push(...composePriesthoodLines(entry));
	lines.push('');
	lines.push(...composeSundaySchoolLines(entry));

	return lines.join('\n');
}

export function composeDebugMessage(entry) {
	let breadMessage = composeBreadMessage(entry);
	let lessonMessage = composeLessonMessage(entry);

	return `
${JSON.stringify(entry)}

${lessonMessage === false ? '[No lesson message this week]' : lessonMessage}

${breadMessage}
`.trim();
}
