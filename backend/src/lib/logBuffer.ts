type LogEntry = {
  ts: string;
  level: 'log' | 'warn' | 'error' | 'info';
  message: string;
  meta?: any;
};

export class LogBuffer {
  private buf: LogEntry[] = [];
  private max: number;

  constructor(max = 500) {
    this.max = max;
  }

  push(entry: LogEntry) {
    this.buf.push(entry);
    if (this.buf.length > this.max) {
      this.buf.shift();
    }
  }

  getLast(n = 100) {
    return this.buf.slice(-n);
  }
}

export default new LogBuffer(1000);
