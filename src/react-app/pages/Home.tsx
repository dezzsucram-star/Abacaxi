import { Link } from "react-router";
import { Package, FileText, QrCode, User, LogIn } from "lucide-react";
import { useAuth } from "@getmocha/users-service/react";
import { useUserRole } from "@/react-app/hooks/useUserRole";

export default function Home() {
  const { user, redirectToLogin } = useAuth();
  const { isSeller } = useUserRole();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div></div>
          {user ? (
            <Link
              to="/profile"
              className="flex items-center gap-2 px-6 py-3 bg-white rounded-xl shadow-md hover:shadow-lg transition-all border-2 border-orange-200 hover:border-orange-300"
            >
              {user.google_user_data.picture ? (
                <img
                  src={user.google_user_data.picture}
                  alt={user.google_user_data.name || "User"}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <User className="w-5 h-5 text-orange-600" />
              )}
              <span className="font-semibold text-gray-800">Meu Perfil</span>
            </Link>
          ) : (
            <button
              onClick={redirectToLogin}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <LogIn className="w-5 h-5" />
              Entrar
            </button>
          )}
        </div>

        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-orange-900 mb-4">
            Espeto Manager
          </h1>
          <p className="text-xl text-orange-700">
            Sistema de gerenciamento de comandas
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {isSeller && (
            <Link
              to="/products"
              className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-orange-100 hover:border-orange-300"
            >
              <div className="bg-gradient-to-br from-orange-500 to-amber-500 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Package className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Produtos</h2>
              <p className="text-gray-600">
                Cadastre e gerencie seu cardápio de espetinhos e bebidas
              </p>
            </Link>
          )}

          <Link
            to="/tabs"
            className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-orange-100 hover:border-orange-300"
          >
            <div className="bg-gradient-to-br from-amber-500 to-yellow-500 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">
              {isSeller ? "Comandas" : "Minhas Comandas"}
            </h2>
            <p className="text-gray-600">
              {isSeller
                ? "Gerencie as comandas abertas e fechadas das mesas"
                : "Visualize suas comandas abertas e fechadas"}
            </p>
          </Link>

          {isSeller && (
            <Link
              to="/scan"
              className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border-2 border-orange-100 hover:border-orange-300"
            >
              <div className="bg-gradient-to-br from-yellow-500 to-orange-400 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <QrCode className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Escanear QR</h2>
              <p className="text-gray-600">
                Escaneie o QR code da mesa para abrir ou acessar a comanda
              </p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
