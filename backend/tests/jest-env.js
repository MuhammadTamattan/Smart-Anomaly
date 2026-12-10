import fs from 'fs';
import path from 'path';

process.env.JWT_SECRET = 'test-secret';
process.env.MONGODB_URI = '';

// Prefer an installed local MongoDB Server binary if present so tests work offline.
if (!process.env.MONGOMS_SYSTEM_BINARY) {
  const mongoRoot = 'C:\\Program Files\\MongoDB\\Server';
  if (fs.existsSync(mongoRoot)) {
    const versions = fs.readdirSync(mongoRoot).sort().reverse();
    for (const version of versions) {
      const candidate = path.join(mongoRoot, version, 'bin', 'mongod.exe');
      if (fs.existsSync(candidate)) {
        process.env.MONGOMS_SYSTEM_BINARY = candidate;
        break;
      }
    }
  }
}
