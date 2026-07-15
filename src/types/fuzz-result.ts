export interface WFuzzResult {
  id: string;
  url: string;
  wordlist?: string;
  startTime: Date;
  endTime?: Date;
  duration?: number;
  requests: WFuzzRequest[];
  status: 'running' | 'completed' | 'stopped' | 'error';
  progress: number;
  totalRequests?: number;
  completedRequests?: number;
  error?: string;
}

export interface WFuzzRequest {
  id: number;
  url: string;
  method: string;
  statusCode: number;
  responseSize: number;
  responseTime: number;
  word: string;
  timestamp: Date;
  response?: string;
  headers?: { [key: string]: string };
}

export interface WFuzzOptions {
  url: string;
  wordlist?: string;
  wordlistFile?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD' | 'OPTIONS';
  data?: string;
  headers?: string;
  cookies?: string;
  proxy?: string;
  threads?: number;
  delay?: number;
  timeout?: number;
  followRedirects?: boolean;
  hideCodes?: string;
  showCodes?: string;
  hideLines?: string;
  showLines?: string;
  hideWords?: string;
  showWords?: string;
  hideChars?: string;
  showChars?: string;
  regex?: string;
  filter?: string;
  script?: string;
  slice?: string;
  field?: string;
  postData?: string;
  all?: boolean;
  color?: boolean;
  noColor?: boolean;
  verbose?: boolean;
  quiet?: boolean;
}

