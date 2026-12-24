import { useRegisterSW } from "virtual:pwa-register/react";

// Lab 10 B4: vite-plugin-pwa registers the service worker for us.
function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  function close() {
    setOfflineReady(false);
    setNeedRefresh(false);
  }

  if (!offlineReady && !needRefresh) return null;

  return (
    <div className="reload-prompt" role="status">
      {needRefresh ? (
        <>
          <span>A new version is available.</span>
          <button
            type="button"
            className="btn"
            onClick={() => updateServiceWorker(true)}
          >
            Reload
          </button>
        </>
      ) : (
        <span>CampusEats is ready to work offline.</span>
      )}
      <button type="button" className="btn btn-outline" onClick={close}>
        Close
      </button>
    </div>
  );
}

export default ReloadPrompt;
