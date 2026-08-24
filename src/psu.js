function parseEventNames(eventNames) {
	if (typeof eventNames !== "string") {
		throw new TypeError("Event names must be a string");
	}

	return eventNames.trim().split(/\s+/).filter(Boolean);
}

function parseCallbacks(callbacks) {
	const callbackList = Array.isArray(callbacks) ? callbacks : [callbacks];

	if (callbackList.some((callback) => typeof callback !== "function")) {
		throw new TypeError("Callbacks must be functions");
	}

	return callbackList;
}

const events = Object.create(null);

const eventHandler = {
	events,

	publish(eventNames, data) {
		for (const eventName of parseEventNames(eventNames)) {
			const callbacks = events[eventName];

			if (!callbacks) {
				continue;
			}

			for (const callback of [...callbacks]) {
				callback.call(this, eventName, data);
			}
		}
	},

	subscribe(eventNames, callbacks) {
		const callbackList = parseCallbacks(callbacks);

		for (const eventName of parseEventNames(eventNames)) {
			const subscribers = events[eventName] ??= [];

			for (const callback of callbackList) {
				if (!subscribers.includes(callback)) {
					subscribers.push(callback);
				}
			}
		}
	},

	unsubscribe(eventNames, callbacks) {
		const callbackList = callbacks === undefined ? undefined : parseCallbacks(callbacks);

		for (const eventName of parseEventNames(eventNames)) {
			if (!callbackList) {
				delete events[eventName];
				continue;
			}

			const subscribers = events[eventName];
			if (!subscribers) {
				continue;
			}

			events[eventName] = subscribers.filter(
				(callback) => !callbackList.includes(callback),
			);

			if (events[eventName].length === 0) {
				delete events[eventName];
			}
		}
	},
};

const psu = globalThis.psu ?? {};
psu.eventHandler = eventHandler;
globalThis.psu = psu;
