# psu-js

A small, dependency-free publish/subscribe event handler for JavaScript.

## Usage

```js
import { eventHandler } from "psu-js";

function logUpdate(eventName, data) {
	console.log(eventName, data);
}

eventHandler.subscribe("updated", logUpdate);
eventHandler.publish("updated", { id: 42 });
eventHandler.unsubscribe("updated", logUpdate);
```

Several events and callbacks can be registered at once:

```js
eventHandler.subscribe("created updated", [updateCache, render]);
eventHandler.publish("created updated", data);
eventHandler.unsubscribe("created updated");
```

The original browser-global API remains available when the browser build is
loaded directly:

```html
<script src="./src/psu.js"></script>
<script>
	psu.eventHandler.publish("ready");
</script>
```

## API

### `subscribe(eventNames, callbacks)`

Subscribes a function, or an array of functions, to one or more
space-separated event names. A callback reference is registered only once per
event.

### `publish(eventNames, data)`

Publishes one or more space-separated events. Each callback receives the event
name followed by the supplied data.

### `unsubscribe(eventNames, callbacks?)`

Removes the supplied callback or callbacks. When callbacks are omitted, all
callbacks for each event are removed.

## Development

Requires Node.js 20 or newer.

```sh
npm test
```
