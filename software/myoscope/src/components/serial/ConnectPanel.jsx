import { useSerial } from '../../context/SerialContext.jsx'

export default function ConnectPanel() {
  const {
    webSerialSupported,
    serialConnected,
    mockActive,
    activeSource,
    error,
    connectSerial,
    disconnectSerial,
    toggleMock,
  } = useSerial()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={serialConnected ? disconnectSerial : connectSerial}
          disabled={!webSerialSupported}
          className="rounded-lg bg-accent px-4 py-2 font-display text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {serialConnected ? 'Disconnect board' : 'Connect board'}
        </button>

        <button
          type="button"
          onClick={toggleMock}
          className={`rounded-lg px-4 py-2 font-display text-sm font-semibold border transition ${
            mockActive
              ? 'border-accent/40 bg-accent/10 text-accent'
              : 'border-border bg-surface text-fg hover:border-accent/40'
          }`}
        >
          {mockActive ? 'Stop mock stream' : 'Start mock stream'}
        </button>

        <span className="font-mono text-xs text-muted">
          Source:{' '}
          <span className="text-accent">{activeSource ?? 'none'}</span>
          {!webSerialSupported && ' · Web Serial unavailable'}
        </span>
      </div>

      {error && (
        <p className="font-mono text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      <p className="max-w-xl text-sm leading-relaxed text-muted">
        Mock mode emits the same CSV contract as firmware (
        <code className="text-subtle">timestamp_ms,ch1,ch2,gesture_id,confidence</code>
        ) at 1000&nbsp;Hz so you can build and test without hardware.
      </p>
    </div>
  )
}
