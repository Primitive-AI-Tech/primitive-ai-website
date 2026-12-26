import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { useCopy } from "@/i18n/useCopy";
import { getPreference, measurementId, setPreference, subscribePreference } from "./tracker";
import "./preferences.css";

export default function AnalyticsPreferences() {
  const preference = useSyncExternalStore(subscribePreference, getPreference, () => "unset");
  const [editing, setEditing] = useState(false);
  const t = useCopy();
  if (!measurementId) return null;
  const open = editing || preference === "unset";
  return <>
    <button type="button" className="analytics-settings" onClick={() => setEditing(value => !value)} aria-expanded={open}>
      {t("analytics.settings", "Analytics preferences")}
    </button>
    {open && <aside className="analytics-consent" role="region" aria-label={t("analytics.settings", "Analytics preferences")} data-no-analytics>
      <h2>{t("analytics.title", "Help us improve this website")}</h2>
      <p>{t("analytics.description", "With your permission, Google Analytics measures pages, viewed sections and interactions. We do not send your inquiry contents. You can change your choice anytime.")} <Link to="/privacy">{t("Website Policy")}</Link></p>
      <div className="analytics-consent-actions">
        <button type="button" onClick={() => { setPreference("denied"); setEditing(false); }}>{t("analytics.decline", "Decline")}</button>
        <button type="button" onClick={() => { setPreference("granted"); setEditing(false); }}>{t("analytics.allow", "Allow analytics")}</button>
      </div>
    </aside>}
  </>;
}
