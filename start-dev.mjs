import { MongoMemoryServer } from 'mongodb-memory-server';
import { spawn } from 'child_process';

async function start() {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log(`MongoDB in-memory running at: ${uri}`);
  
  console.log('Starting Next.js Dev Server...');
  setTimeout(() => {
    const nextDev = spawn('npm', ['run', 'dev'], {
      env: { ...process.env, MONGODB_URI: uri },
      stdio: 'inherit'
    });

    nextDev.on('close', async (code) => {
      console.log(`Next.js process exited with code ${code}`);
      await mongod.stop();
      process.exit(code || 0);
    });

    process.on('SIGINT', async () => {
      await mongod.stop();
      process.exit(0);
    });
  }, 1000);
}

start().catch(err => {
    console.error(err);
    process.exit(1);
});
