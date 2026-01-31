declare module '../services/gee' {
  export function initializeEarthEngine(): Promise<void>;
  export function getEE(): any;
  export function isInitialized(): boolean;
}
