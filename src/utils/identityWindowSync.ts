const CHANNEL_NAME = 'blueshield-identity-window-sync';
const STORAGE_KEY = 'blueshield:identity-window-sync';

type IdentityWindowMessage = {
  type: 'IDENTITY_CHANGED';
  sourceId: string;
  timestamp: number;
};

const currentWindowId = createWindowId();
let broadcastChannel: BroadcastChannel | null = null;
let isInitialized = false;

// 给每个浏览器窗口生成独立 id，避免收到自己发出的身份切换消息后误关当前窗口。
function createWindowId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isIdentityWindowMessage(value: unknown): value is IdentityWindowMessage {
  const message = value as Partial<IdentityWindowMessage>;
  return message?.type === 'IDENTITY_CHANGED' && typeof message.sourceId === 'string' && typeof message.timestamp === 'number';
}

function closeCurrentWindow() {
  window.close();
  // 部分浏览器不允许脚本关闭非脚本打开的窗口，跳转空白页作为降级处理，避免旧身份页面继续可用。
  setTimeout(() => {
    if (!window.closed) {
      window.location.replace('about:blank');
    }
  }, 100);
}

function handleMessage(message: unknown) {
  if (!isIdentityWindowMessage(message) || message.sourceId === currentWindowId) return;

  closeCurrentWindow();
}

export function initIdentityWindowSync() {
  if (typeof window === 'undefined' || isInitialized) return;

  isInitialized = true;

  // BroadcastChannel 用于同源窗口实时通信，localStorage storage 事件在下方作为兼容兜底。
  if ('BroadcastChannel' in window) {
    try {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
      broadcastChannel.addEventListener('message', (event) => {
        handleMessage(event.data);
      });
    } catch {
      broadcastChannel = null;
    }
  }

  // 兼容不支持 BroadcastChannel 或初始化失败的浏览器，多窗口仍可通过 storage 事件收到通知。
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;

    try {
      handleMessage(JSON.parse(event.newValue));
    } catch {
      // ignore invalid messages from the same localStorage key
    }
  });

  window.addEventListener('beforeunload', () => {
    broadcastChannel?.close();
    broadcastChannel = null;
  });
}

export function notifyIdentityChanged() {
  if (typeof window === 'undefined') return;

  const message: IdentityWindowMessage = {
    type: 'IDENTITY_CHANGED',
    sourceId: currentWindowId,
    timestamp: Date.now(),
  };

  broadcastChannel?.postMessage(message);

  // 写入 localStorage 会触发其它窗口的 storage 事件；当前窗口不会收到该事件。
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(message));
  } catch {
    // ignore storage errors so identity switching is not blocked
  }
}
