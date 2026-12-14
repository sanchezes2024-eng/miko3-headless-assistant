# Miko3 Headless Assistant

A standalone, **text-only** NLP assistant server powered by [NLP.js](https://github.com/axa-group/nlp.js) and [Socket.IO](https://socket.io/).

Vosk and all speech-recognition/audio-streaming code have been removed. Clients send text and receive text responses.

## Requirements

- Node.js 18 or newer
- npm

## Setup

1. Clone this repository.
2. Install dependencies:

   ```sh
   npm install
   ```

3. Make sure `corpus-en.json` is in the project root.
4. Start the server:

   ```sh
   npm start
   ```

On first startup, Miko3 trains from `corpus-en.json` and saves the trained model to `model.nlp`. Later startups load that saved model.

The server listens on port `3000` by default. Set the `PORT` environment variable to use another port.

## Socket.IO API

Connect to the server using Socket.IO.

### Send a message

Emit `text-input` with a string:

```js
socket.emit('text-input', 'hello');
```

### Receive a response

Listen for `assistant-response`:

```js
socket.on('assistant-response', (data) => {
  console.log('You:', data.text);
  console.log('Miko3:', data.answer);
});
```

### Receive errors

```js
socket.on('assistant-error', (data) => {
  console.error(data.error);
});
```

## Minimal Node.js client

```js
const { io } = require('socket.io-client');

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  socket.emit('text-input', 'hello');
});

socket.on('assistant-response', (data) => {
  console.log('Miko3:', data.answer);
});
```

Install `socket.io-client` in the client project to run this example.
