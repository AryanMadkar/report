const PREFIX = '[Report3D]';
const IS_DEV = process.env.NODE_ENV !== 'production';

function timestamp() {
  return new Date().toISOString().split('T')[1].slice(0, 12);
}

export function logInfo(scope, message, data) {
  if (!IS_DEV || typeof window === 'undefined') return;
  if (data !== undefined) {
    console.info(`${PREFIX} ${timestamp()} [${scope}] ${message}`, data);
  } else {
    console.info(`${PREFIX} ${timestamp()} [${scope}] ${message}`);
  }
}

export function logPerf(scope, message, data) {
  if (!IS_DEV || typeof window === 'undefined') return;
  if (data !== undefined) {
    console.info(`${PREFIX} ${timestamp()} [PERF:${scope}] ${message}`, data);
  } else {
    console.info(`${PREFIX} ${timestamp()} [PERF:${scope}] ${message}`);
  }
}

export function logWarn(scope, message, data) {
  if (typeof window === 'undefined') return;
  if (data !== undefined) {
    console.warn(`${PREFIX} ${timestamp()} [${scope}] ${message}`, data);
  } else {
    console.warn(`${PREFIX} ${timestamp()} [${scope}] ${message}`);
  }
}

export function logError(scope, message, error) {
  if (typeof window === 'undefined') return;
  console.error(`${PREFIX} ${timestamp()} [${scope}] ${message}`, error);
}
