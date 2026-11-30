import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getUserProfile } from "../../api/user";
import { getToken } from "../../utils/token";

type Access = "checking" | "allowed" | "denied" | "error";

/** Solo deja pasar a administradores; el rol se confirma con el backend. */
export default function AdminRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const hasToken = Boolean(getToken());
  const [access, setAccess] = useState<Access>("checking");

  const checkAccess = useCallback(() => {
    if (!getToken()) return;
    getUserProfile()
      .then((profile) => setAccess(profile.role === "ADMINISTRADOR" ? "allowed" : "denied"))
      .catch(() => setAccess("error"));
  }, []);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  if (access === "allowed") return <>{children}</>;
  if (!hasToken) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (access === "denied") return <Navigate to="/user-profile" replace />;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--Primary_0)] p-6 text-center">
      {access === "checking" ? (
        <p className="text-gray-600">Verificando permisos...</p>
      ) : (
        <>
          <p className="text-red-700">No se pudo verificar tu acceso.</p>
          <button
            type="button"
            onClick={() => {
              setAccess("checking");
              checkAccess();
            }}
            className="px-4 py-2 rounded-md bg-[var(--Primary_5)] text-white cursor-pointer"
          >
            Reintentar
          </button>
        </>
      )}
    </main>
  );
}
