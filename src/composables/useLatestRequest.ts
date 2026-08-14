export function useLatestRequest() {
  let latestRequestId = 0;

  const beginRequest = () => ++latestRequestId;
  const getCurrentRequestId = () => latestRequestId;
  const isLatestRequest = (requestId: number) => requestId === latestRequestId;
  const invalidateRequest = () => {
    latestRequestId += 1;
  };

  return {
    beginRequest,
    getCurrentRequestId,
    isLatestRequest,
    invalidateRequest,
  };
}
