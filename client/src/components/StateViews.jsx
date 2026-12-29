export function Loading({ label = "Loading HelpDesk AI…" }) {
  return <div className="state"><div className="spinner" aria-hidden="true" /><p>{label}</p></div>;
}
export function ErrorState({ message, onRetry }) {
  return (<div className="state error" role="alert"><h2>Something went wrong</h2><p>{message}</p>
    {onRetry && <button className="btn primary" onClick={onRetry}>Try again</button>}</div>);
}
export function Empty({ title, hint }) {
  return <div className="state empty"><h3>{title}</h3>{hint && <p>{hint}</p>}</div>;
}
