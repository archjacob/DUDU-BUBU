export type DiagStageId =
  | 'html'
  | 'inlinejs'
  | 'inlinemod'
  | 'extjs'
  | 'viteclient'
  | 'entry'
  | 'reactpkg'
  | 'css'
  | 'appimport'
  | 'react'
  | 'app'
  | 'engine'
  | 'assets'
  | 'menu';

export type DiagStatus = 'pending' | 'ok' | 'warn' | 'fail' | 'skip';

declare global {
  interface Window {
    __diagBootstrapTest?: boolean;
    __diagMark?: (stage: DiagStageId, status: DiagStatus, detail?: string) => void;
    __diagError?: (label: string, message: string) => void;
    __diagSetInfo?: (key: string, value: string) => void;
    __diagSetProbe?: (
      url: string,
      result: {
        status: string;
        contentType: string;
        redirected: boolean;
        finalUrl: string;
        preview: string;
        ok: boolean;
      }
    ) => void;
  }
}

export {};
