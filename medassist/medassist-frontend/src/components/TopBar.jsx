/**
 * TopBar Component - Alert and announcement banner
 * Displays important system information
 */
export default function TopBar() {
  return (
    <div
      className="top-bar"
      role="status"
      aria-live="polite"
      aria-label="Emergency system notice"
    >
      <div className="top-bar-content">
        <span className="alert-icon" aria-hidden="true">🚨</span>
        <span className="alert-text">
          24/7 Emergency Response System | Immediate Medical Assistance
        </span>
      </div>
    </div>
  );
}
