import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Plus, ArrowLeft, ExternalLink } from "lucide-react";
import { useTabs } from "@/react-app/hooks/useTabs";
import { useUserRole } from "@/react-app/hooks/useUserRole";
import CreateTabModal from "@/react-app/components/CreateTabModal";

export default function Tabs() {
  const [filter, setFilter] = useState<"all" | "open" | "closed">("open");
  const { tabs, loading, refetch } = useTabs(
    filter === "all" ? undefined : filter === "open"
  );
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const { isSeller } = useUserRole();

  const handleCloseModal = () => {
    setShowModal(false);
    refetch();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-orange-700" />
            </Link>
            <h1 className="text-3xl font-bold text-orange-900">
              {isSeller ? "Comandas" : "Minhas Comandas"}
            </h1>
          </div>
          {isSeller && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nova Comanda
            </button>
          )}
        </div>

        {isSeller && (
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setFilter("open")}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === "open"
                  ? "bg-orange-500 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-orange-50"
              }`}
            >
              Abertas
            </button>
            <button
              onClick={() => setFilter("closed")}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === "closed"
                  ? "bg-orange-500 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-orange-50"
              }`}
            >
              Fechadas
            </button>
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                filter === "all"
                  ? "bg-orange-500 text-white shadow-md"
                  : "bg-white text-gray-700 hover:bg-orange-50"
              }`}
            >
              Todas
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => navigate(`/tabs/${tab.id}`)}
              className={`bg-white rounded-xl shadow-md p-6 cursor-pointer transition-all hover:shadow-lg border-2 ${
                tab.is_open
                  ? "border-green-200 hover:border-green-400"
                  : "border-gray-200"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      tab.is_open
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {tab.is_open ? "Aberta" : "Fechada"}
                  </span>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </div>
              
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Mesa {tab.table_number}
              </h3>
              
              {tab.customer_name && (
                <p className="text-gray-600 mb-4">{tab.customer_name}</p>
              )}
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total:</span>
                  <span className="text-2xl font-bold text-orange-600">
                    R$ {tab.total.toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="mt-4 text-sm text-gray-500">
                Aberta: {new Date(tab.opened_at).toLocaleString("pt-BR")}
              </div>
            </div>
          ))}
        </div>

        {tabs.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              {filter === "open"
                ? "Nenhuma comanda aberta no momento."
                : filter === "closed"
                ? "Nenhuma comanda fechada."
                : "Nenhuma comanda cadastrada ainda."}
            </p>
          </div>
        )}
      </div>

      {showModal && <CreateTabModal onClose={handleCloseModal} />}
    </div>
  );
}
