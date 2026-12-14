const fs = require('fs');
const http = require('http');
const { NlpManager } = require('node-nlp');
const { Server } = require('socket.io');

const PORT = Number(process.env.PORT) || 3000;
const MODEL_PATH = './model.nlp';
const CORPUS_PATH = './corpus-en.json';

const manager = new NlpManager({
    languages: ['en'],
    forceNER: true
});

const httpServer = http.createServer();
const io = new Server(httpServer, {
    cors: { origin: '*' }
});

async function handleText(socket, input) {
    if (typeof input !== 'string' || !input.trim()) {
        socket.emit('assistant-error', { error: 'text-input must contain a non-empty string.' });
        return;
    }

    try {
        const response = await manager.process('en', input.trim());
        socket.emit('assistant-response', {
            text: input.trim(),
            answer: response.answer || 'No intent matched.'
        });
    } catch (error) {
        console.error('NLP processing error:', error);
        socket.emit('assistant-error', { error: 'Could not process that message.' });
    }
}

async function start() {
    if (fs.existsSync(MODEL_PATH)) {
        await manager.load(MODEL_PATH);
        console.log('Loaded trained NLP model.');
    } else {
        if (!fs.existsSync(CORPUS_PATH)) {
            throw new Error(`Training corpus not found: ${CORPUS_PATH}`);
        }

        await manager.addCorpus(CORPUS_PATH);
        await manager.train();
        manager.save(MODEL_PATH);
        console.log('Trained and saved NLP model.');
    }

    io.on('connection', (socket) => {
        console.log(`Client connected: ${socket.id}`);

        socket.on('text-input', (input) => {
            void handleText(socket, input);
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
        });
    });

    httpServer.listen(PORT, '0.0.0.0', () => {
        console.log(`Miko3 Headless Assistant listening on port ${PORT}`);
        console.log('Text-only Socket.IO interface ready.');
    });
}

start().catch((error) => {
    console.error('Failed to start Miko3:', error);
    process.exitCode = 1;
});
