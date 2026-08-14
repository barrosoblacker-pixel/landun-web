import { request } from '@/utils/request';
import { useUserStore } from '@/store/userStore';
import { TABLE_MODE_CODES } from './tableMode';

function safeParseJson(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    console.error('JSON parse failed', error);
    return null;
  }
}

function normalizeConfigResponse(response) {
  let payload = safeParseJson(response);
  if (!payload || typeof payload !== 'object') return {};

  if (payload.code !== undefined && Object.prototype.hasOwnProperty.call(payload, 'data')) {
    payload = safeParseJson(payload.data);
  }

  if (!payload || typeof payload !== 'object') return {};

  if (Object.prototype.hasOwnProperty.call(payload, 'tableConfig')) {
    payload = safeParseJson(payload.tableConfig);
  }

  if (payload?.code !== undefined && Object.prototype.hasOwnProperty.call(payload, 'data')) {
    payload = safeParseJson(payload.data);
  }

  return payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {};
}

const CONFIG_MAP = Object.fromEntries(TABLE_MODE_CODES.map((modeCode) => [modeCode, { modeCode }]));

function getTableMode(tableName) {
  const lookupKey = tableName || '';
  return CONFIG_MAP[lookupKey] || CONFIG_MAP[lookupKey.toUpperCase()] || CONFIG_MAP[lookupKey.toLowerCase()] || { modeCode: lookupKey };
}

export async function getTableConfigService(tableName) {
  const userStore = useUserStore();
  const identityId = userStore.userIdentity?.id || '';
  const { modeCode } = getTableMode(tableName);

  try {
    const { data } = await request({
      url: '/identity/habit/getConfig',
      method: 'post',
      data: {
        identityId,
        modeCode,
      },
    });

    return { data: normalizeConfigResponse(data) };
  } catch (error) {
    console.error('Failed to get table config', error);
    return { data: {} };
  }
}

export async function saveTableConfigService(tableName, configData) {
  const userStore = useUserStore();
  const identityId = userStore.userIdentity?.id || '';
  const { modeCode } = getTableMode(tableName);

  const { data } = await request({
    url: '/identity/habit/save',
    method: 'post',
    data: {
      identityId,
      modeCode,
      tableConfig: configData || {},
    },
  });

  return data;
}
