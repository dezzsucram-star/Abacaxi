import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, LogOut, User, Phone, Mail, Shield } from "lucide-react";
import { useAuth } from "@getmocha/users-service/react";

interface UserProfile {
  user_id: string;
  role: "seller" | "client" | null;
  phone: string | null;
  email: string;
  name: string;
  picture: string;
}

export default function Profile() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    role: "client" as "seller" | "client",
    phone: "",
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile");
      const data = await response.json();
      setProfile(data);
      setFormData({
        role: data.role || "client",
        phone: data.phone || "",
      });
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      setProfile(data);
      setEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Erro ao atualizar perfil");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-orange-700" />
            </Link>
            <h1 className="text-3xl font-bold text-orange-900">Meu Perfil</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sair
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-8 text-white">
            <div className="flex items-center gap-6">
              {profile.picture ? (
                <img
                  src={profile.picture}
                  alt={profile.name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white bg-white/20 flex items-center justify-center">
                  <User className="w-12 h-12" />
                </div>
              )}
              <div>
                <h2 className="text-3xl font-bold">{profile.name}</h2>
                <p className="text-orange-100 mt-1">{profile.email}</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b">
              <h3 className="text-xl font-bold text-gray-800">Informações do Perfil</h3>
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Editar
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        role: profile.role || "client",
                        phone: profile.phone || "",
                      });
                    }}
                    className="px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Salvar
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Mail className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">
                    Email
                  </label>
                  <p className="text-gray-800">{profile.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Shield className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">
                    Tipo de Perfil
                  </label>
                  {!editing ? (
                    <p className="text-gray-800">
                      {profile.role === "seller" ? "Vendedor" : profile.role === "client" ? "Cliente" : "Não definido"}
                    </p>
                  ) : (
                    <select
                      value={formData.role}
                      onChange={(e) =>
                        setFormData({ ...formData, role: e.target.value as "seller" | "client" })
                      }
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                    >
                      <option value="client">Cliente</option>
                      <option value="seller">Vendedor</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Phone className="w-6 h-6 text-orange-600" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">
                    Telefone
                  </label>
                  {!editing ? (
                    <p className="text-gray-800">{profile.phone || "Não informado"}</p>
                  ) : (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="(00) 00000-0000"
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                    />
                  )}
                </div>
              </div>
            </div>

            {profile.role === "seller" && (
              <div className="mt-8 pt-6 border-t">
                <h4 className="font-semibold text-gray-800 mb-4">Acesso de Vendedor</h4>
                <div className="grid gap-3">
                  <Link
                    to="/products"
                    className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                  >
                    <p className="font-semibold text-orange-900">Gerenciar Produtos</p>
                    <p className="text-sm text-orange-700">Cadastrar e editar produtos</p>
                  </Link>
                  <Link
                    to="/tabs"
                    className="p-4 bg-orange-50 border-2 border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                  >
                    <p className="font-semibold text-orange-900">Gerenciar Comandas</p>
                    <p className="text-sm text-orange-700">Visualizar e fechar comandas</p>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
