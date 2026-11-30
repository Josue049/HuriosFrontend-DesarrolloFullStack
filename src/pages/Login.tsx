import { Input } from "../components/ui/Input";
import { useEffect, useState } from "react";
import { loginUser } from "../api/auth";
import { clearToken, consumeAuthMessage, saveRole, saveToken } from "../utils/token";
import { useNavigate, useLocation, Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import ButtonShowPsd from "../components/ui/ButtonShowPwd";

export function Login() {
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [verContra, setVerContra] = useState(false);

  useEffect(() => {
    const authMessage = consumeAuthMessage() || location.state?.message;
    if (authMessage) {
      setError(authMessage);
    }
  }, [location.state]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await loginUser({ email: correo, password: clave });
      clearToken();
      saveToken(res.token);
      saveRole(res.role);
      const from: unknown = location.state?.from;
      // Solo rutas internas
      const returnTo = typeof from === "string" && /^\/(?!\/)/.test(from) ? from : null;
      if (res.role === "ADMINISTRADOR") {
        const adminRoutes = ["/admin-profile", "/inventario", "/boletas-facturas"];
        navigate(returnTo && adminRoutes.includes(returnTo) ? returnTo : "/admin-profile");
      } else {
        navigate(returnTo || "/");
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Error al iniciar sesión");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  const isPasswordMatch = clave.length >= 8;
  const isFormValid = isEmailValid && isPasswordMatch;

  return (
    <>
      <Navbar />
      <main className="login-page">
        <div className="relative z-10 w-full max-w-md px-4">
          <div className="login-card">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-[var(--Primary_7)] mb-2">
                Bienvenido de vuelta
              </h1>
              <p className="text-gray-600 text-sm">
                Inicia sesión en tu cuenta
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-4">
                  <Input
                    label="Correo electrónico"
                    type="email"
                    placeholder="ejemplo@gmail.com"
                    onChange={(e) => setCorreo(e.target.value)}
                  />
                  <Input
                    label="Contraseña"
                    type={verContra ? "text" : "password"}
                    placeholder="********"
                    onChange={(e) => setClave(e.target.value)}
                    rightIcon={
                      <ButtonShowPsd
                        onClick={() => setVerContra((prev) => !prev)}
                        aria-label={verContra ? "Ocultar contraseña" : "Ver contraseña"}
                        className="bg-transparent border-0 cursor-pointer text-inherit p-0 flex items-center"
                      >
                        <span className="material-symbols-outlined" translate="no">
                          {verContra ? "visibility" : "visibility_off"}
                        </span>
                      </ButtonShowPsd>
                    }
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                    {error.includes("no está verificado") && (
                      <Link
                        to={`/verify-email?email=${encodeURIComponent(correo)}`}
                        className="block mt-2 font-semibold underline"
                      >
                        Verificar mi cuenta
                      </Link>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  <button
                    type="submit"
                    disabled={!isFormValid || isSubmitting}
                    className="btn-primary w-full py-3 disabled:opacity-70 disabled:cursor-default"
                  >
                    {isSubmitting ? "Verificando..." : "Iniciar sesión"}
                  </button>

                </div>

                <div className="flex flex-col items-center gap-3 text-sm">
                  <Link to="/reset-password" className="text-[var(--accent-soft)] hover:underline">
                    ¿Olvidaste tu contraseña?
                  </Link>
                  <p className="text-gray-600">
                    ¿No tienes cuenta?{" "}
                    <Link to="/register" className="font-semibold text-[var(--accent-soft)] hover:underline">
                      Crear cuenta
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </div>

        </div>
      </main>
    </>
  );
}
