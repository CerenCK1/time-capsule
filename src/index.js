import { createQueue } from './agent/queue.js';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDb } from './db/index.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const queue = createQueue({ db, config });
queue.resume();

createApp({ db, queue, config }).listen(config.port, config.host, () => {
  console.log(`Server listening on http://${config.host}:${config.port}`);
});
