const os = require('os');
Object.defineProperty(process, 'platform', { value: 'linux' });
os.platform = () => 'linux';
