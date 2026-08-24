import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import psu, { eventHandler } from "../src/index.js";

afterEach(() => {
	for (const eventName of Object.keys(eventHandler.events)) {
		eventHandler.unsubscribe(eventName);
	}
});

describe("psu", () => {
	it("exports the event handler and keeps the browser-global API", () => {
		assert.equal(psu.eventHandler, eventHandler);
		assert.equal(globalThis.psu, psu);
	});

	it("publishes data to a subscriber", () => {
		const calls = [];
		eventHandler.subscribe("updated", (eventName, data) => {
			calls.push({ eventName, data });
		});

		eventHandler.publish("updated", { id: 42 });

		assert.deepEqual(calls, [
			{ eventName: "updated", data: { id: 42 } },
		]);
	});

	it("supports multiple events and callbacks", () => {
		const calls = [];
		const first = (eventName) => calls.push(`first:${eventName}`);
		const second = (eventName) => calls.push(`second:${eventName}`);

		eventHandler.subscribe("created deleted", [first, second]);
		eventHandler.publish("created deleted");

		assert.deepEqual(calls, [
			"first:created",
			"second:created",
			"first:deleted",
			"second:deleted",
		]);
	});

	it("does not subscribe the same callback twice", () => {
		let callCount = 0;
		const callback = () => {
			callCount += 1;
		};

		eventHandler.subscribe("updated", callback);
		eventHandler.subscribe("updated", callback);
		eventHandler.publish("updated");

		assert.equal(callCount, 1);
	});

	it("can unsubscribe one callback", () => {
		const calls = [];
		const first = () => calls.push("first");
		const second = () => calls.push("second");
		eventHandler.subscribe("updated", [first, second]);

		eventHandler.unsubscribe("updated", first);
		eventHandler.publish("updated");

		assert.deepEqual(calls, ["second"]);
	});

	it("can unsubscribe all callbacks for multiple events", () => {
		eventHandler.subscribe("created deleted", () => {});

		eventHandler.unsubscribe("created deleted");

		assert.equal(eventHandler.events.created, undefined);
		assert.equal(eventHandler.events.deleted, undefined);
	});

	it("uses a snapshot when subscriptions change during publishing", () => {
		const calls = [];
		const second = () => calls.push("second");
		const first = () => {
			calls.push("first");
			eventHandler.unsubscribe("updated", second);
		};
		eventHandler.subscribe("updated", [first, second]);

		eventHandler.publish("updated");
		eventHandler.publish("updated");

		assert.deepEqual(calls, ["first", "second", "first"]);
	});

	it("rejects invalid event names and callbacks", () => {
		assert.throws(() => eventHandler.publish(null), TypeError);
		assert.throws(() => eventHandler.subscribe("updated", "not a function"), TypeError);
	});
});
