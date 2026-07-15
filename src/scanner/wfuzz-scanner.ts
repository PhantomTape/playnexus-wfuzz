import { spawn, ChildProcess } from 'child_process';
import { WFuzzOptions, WFuzzResult, WFuzzRequest } from '../types/fuzz-result';
import axios, { AxiosResponse } from 'axios';

export class WfuzzScanner {
  private currentFuzz: ChildProcess | null = null;
  private currentResult: WFuzzResult | null = null;
  private isFuzzing: boolean = false;
  private requestCounter: number = 0;

  async fuzz(options: WFuzzOptions): Promise<WFuzzResult> {
    if (this.isFuzzing) {
      throw new Error('Fuzz already in progress');
    }

    this.isFuzzing = true;
    this.requestCounter = 0;
    const fuzzId = `wfuzz_${Date.now()}`;
    
    this.currentResult = {
      id: fuzzId,
      url: options.url,
      wordlist: options.wordlist,
      startTime: new Date(),
      requests: [],
      status: 'running',
      progress: 0
    };

    try {
      await this.executeWFuzz(options);
      
      if (this.currentResult) {
        this.currentResult.status = 'completed';
        this.currentResult.endTime = new Date();
        this.currentResult.duration = this.currentResult.endTime.getTime() - this.currentResult.startTime.getTime();
        this.currentResult.progress = 100;
      }
    } catch (error: any) {
      if (this.currentResult) {
        this.currentResult.status = 'error';
        this.currentResult.error = error.message;
      }
      throw error;
    } finally {
      this.isFuzzing = false;
      this.currentFuzz = null;
    }

    return this.currentResult!;
  }

  private async executeWFuzz(options: WFuzzOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      this.checkWFuzzAvailable().then(available => {
        if (!available) {
          this.simulateWFuzz(options).then(() => resolve()).catch(reject);
          return;
        }

        const args = this.buildWFuzzArgs(options);
        const wfuzzProcess = spawn('wfuzz', args, {
          shell: true,
          stdio: ['pipe', 'pipe', 'pipe']
        });

        this.currentFuzz = wfuzzProcess;

        wfuzzProcess.stdout.on('data', (data) => {
          const output = data.toString();
          this.parseWFuzzOutput(output);
        });

        wfuzzProcess.stderr.on('data', (data) => {
          const output = data.toString();
        });

        wfuzzProcess.on('close', (code) => {
          if (code === 0 || code === null) {
            resolve();
          } else {
            reject(new Error(`WFuzz process exited with code ${code}`));
          }
        });

        wfuzzProcess.on('error', (error) => {
          this.simulateWFuzz(options).then(() => resolve()).catch(reject);
        });
      });
    });
  }

  private buildWFuzzArgs(options: WFuzzOptions): string[] {
    const args: string[] = [];

    // URL with FUZZ placeholder
    if (!options.url.includes('FUZZ')) {
      args.push('-u', options.url + '/FUZZ');
    } else {
      args.push('-u', options.url);
    }

    // Wordlist
    if (options.wordlistFile) {
      args.push('-w', options.wordlistFile);
    } else if (options.wordlist) {
      // Create temp wordlist file
      args.push('-w', '-');
    }

    // Method
    if (options.method) {
      args.push('-X', options.method);
    }

    // Data
    if (options.data) {
      args.push('-d', options.data);
    }

    // Headers
    if (options.headers) {
      args.push('-H', options.headers);
    }

    // Cookies
    if (options.cookies) {
      args.push('-b', options.cookies);
    }

    // Proxy
    if (options.proxy) {
      args.push('-p', options.proxy);
    }

    // Threads
    if (options.threads) {
      args.push('-t', options.threads.toString());
    }

    // Delay
    if (options.delay) {
      args.push('-s', options.delay.toString());
    }

    // Timeout
    if (options.timeout) {
      args.push('--conn-delay', options.timeout.toString());
    }

    // Follow redirects
    if (options.followRedirects) {
      args.push('-L');
    }

    // Filters
    if (options.hideCodes) {
      args.push('--hc', options.hideCodes);
    }

    if (options.showCodes) {
      args.push('--sc', options.showCodes);
    }

    if (options.hideLines) {
      args.push('--hl', options.hideLines);
    }

    if (options.showLines) {
      args.push('--sl', options.showLines);
    }

    if (options.hideWords) {
      args.push('--hw', options.hideWords);
    }

    if (options.showWords) {
      args.push('--sw', options.showWords);
    }

    if (options.hideChars) {
      args.push('--hh', options.hideChars);
    }

    if (options.showChars) {
      args.push('--sh', options.showChars);
    }

    // Regex
    if (options.regex) {
      args.push('--ss', options.regex);
    }

    // Script
    if (options.script) {
      args.push('--script', options.script);
    }

    // Other options
    if (options.all) args.push('--all');
    if (options.color) args.push('--col');
    if (options.noColor) args.push('--no-col');
    if (options.verbose) args.push('-v');
    if (options.quiet) args.push('-q');

    return args;
  }

  private async checkWFuzzAvailable(): Promise<boolean> {
    return new Promise((resolve) => {
      const testProcess = spawn('wfuzz', ['--version'], { shell: true });
      testProcess.on('close', (code) => resolve(code === 0));
      testProcess.on('error', () => resolve(false));
      setTimeout(() => resolve(false), 2000);
    });
  }

  private async simulateWFuzz(options: WFuzzOptions): Promise<void> {
    // Simulated WFuzz for Windows when not installed
    const url = options.url;
    const words = options.wordlist ? options.wordlist.split('\n').filter(w => w.trim()) : 
      ['admin', 'login', 'test', 'index', 'home', 'api', 'config', 'backup'];
    
    const requests: WFuzzRequest[] = [];
    const method = options.method || 'GET';

    for (const word of words.slice(0, 50)) {
      if (!this.isFuzzing) break;

      const testUrl = url.replace('FUZZ', word);
      try {
        const startTime = Date.now();
        const response: AxiosResponse = await axios({
          method: method.toLowerCase(),
          url: testUrl,
          timeout: options.timeout || 5000,
          maxRedirects: options.followRedirects ? 5 : 0,
          validateStatus: () => true
        });
        const responseTime = Date.now() - startTime;

        this.requestCounter++;
        requests.push({
          id: this.requestCounter,
          url: testUrl,
          method: method,
          statusCode: response.status,
          responseSize: JSON.stringify(response.data).length,
          responseTime,
          word,
          timestamp: new Date(),
          headers: response.headers as any
        });

        if (this.currentResult) {
          this.currentResult.requests = requests;
          this.currentResult.completedRequests = this.requestCounter;
          this.currentResult.totalRequests = words.length;
          this.currentResult.progress = (this.requestCounter / words.length) * 100;
        }

        if (options.delay) {
          await new Promise(resolve => setTimeout(resolve, options.delay! * 1000));
        }
      } catch (error) {
        // Request failed, continue
      }
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  private parseWFuzzOutput(output: string): void {
    // WFuzz output format: "ID    Response   Lines      Word       Chars       Payload"
    const lines = output.split('\n').filter(line => line.trim() && !line.startsWith('Total'));

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 6) {
        const id = parseInt(parts[0]);
        const statusCode = parseInt(parts[1]);
        const lines = parseInt(parts[2]);
        const word = parts[3];
        const chars = parseInt(parts[4]);
        const payload = parts.slice(5).join(' ');

        if (!isNaN(id) && !isNaN(statusCode)) {
          this.requestCounter++;
          if (this.currentResult) {
            this.currentResult.requests.push({
              id: this.requestCounter,
              url: payload,
              method: 'GET',
              statusCode,
              responseSize: chars,
              responseTime: 0,
              word,
              timestamp: new Date()
            });
            this.currentResult.completedRequests = this.requestCounter;
            this.currentResult.progress = this.currentResult.totalRequests 
              ? (this.requestCounter / this.currentResult.totalRequests) * 100
              : 0;
          }
        }
      }
    }
  }

  async stop(): Promise<void> {
    if (this.currentFuzz) {
      this.currentFuzz.kill();
      this.currentFuzz = null;
    }
    if (this.currentResult) {
      this.currentResult.status = 'stopped';
    }
    this.isFuzzing = false;
  }

  getStatus(): any {
    return {
      isFuzzing: this.isFuzzing,
      result: this.currentResult
    };
  }

  // Wrapper method for IPC consistency
  async scan(options: any): Promise<any> {
    return this.fuzz(options);
  }

}

