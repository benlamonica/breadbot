
import { getBreadbotData, getTodaysEntry, sendMessage } from './commonFunctions.mjs';
import { composeDebugMessage, composeLessonMessage, composeBreadMessage } from './composeMessages.mjs';

export const handler = async (event) => {
	let env = process.env;
	let data = await getBreadbotData(env.SHEETY_URL, env.SHEETY_KEY, env.DEBUG_KEY);
	if(data === undefined) console.error({ message: 'Sheety fetched data is undefined' });

	let todaysEntry = getTodaysEntry(data, new Date());

	var message;
	var errorMessage;
	var statusCode = 200;

	// Tuesday (debug day)
	if(event.messageType === "debug") {
		message = composeDebugMessage(todaysEntry);
		if(message !== false) {
			let res = await sendMessage(env.DEBUG_KEY, message);
			if(!res.ok) {
				statusCode = res.status;
				errorMessage = await res.text();
				console.error({ code: res.status, errorMessage });
			}
			console.log({ type: 'debug', message });
		}
	}
	// Wednesday
	else if(event.messageType === "lesson") {
		message = composeLessonMessage(todaysEntry);
		if(message !== false) {
			let res = await sendMessage(env.REAL_KEY, message);
			if(!res.ok) {
				statusCode = res.status;
				errorMessage = await res.text();
				console.error({ code: res.status, errorMessage });
			}
			console.log({ type: 'lesson', message });
		}
	}
	// Friday
	else if(event.messageType === "bread") {
		message = composeBreadMessage(todaysEntry);
		if(message !== false) {
			let res = await sendMessage(env.REAL_KEY, message);
			if(!res.ok) {
				statusCode = res.status;
				errorMessage = await res.text();
				console.error({ code: res.status, errorMessage });
			}
			console.log({ type: 'bread', message });
		}
	}

  const response = {
    statusCode: statusCode,
    body: JSON.stringify({message: message,response: errorMessage}),
  };

  return response;
};