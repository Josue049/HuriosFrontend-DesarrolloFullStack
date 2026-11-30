import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";

const SLOW_AFTER_MS = 4000;

/** Avisa cuando el servidor tarda en responder (por ejemplo, al arrancar tras estar inactivo). */
export default function ServerWakeNotice() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setSlow(true);
    }, SLOW_AFTER_MS);

    fetch(`${API_BASE_URL}/health-public`)
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(timer);
        if (active) setSlow(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (!slow) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 right-24 sm:right-auto sm:max-w-sm z-[9998] bg-amber-50 border border-amber-300 text-amber-900 text-sm rounded-lg shadow-lg px-4 py-3"
    >
      El servidor está arrancando. La primera carga puede tardar uno o dos minutos.
    </div>
  );
}
