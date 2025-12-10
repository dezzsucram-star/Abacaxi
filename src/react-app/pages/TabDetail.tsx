import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import type { Tab, TabItemWithProduct, Product } from "@/shared/types";
import { useProducts } from "@/react-app/hooks/useProducts";

export default function TabDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab | null>(null);
  const [items, setItems] = useState<TabItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddItem, setShowAddItem] = useState(false);
  const { products } = useProducts();

  const fetchTab = async () => {
    try {
      const [tabRes, itemsRes] = await Promise.all([
        fetch(`/api/tabs/${id}`),
        fetch(`/api/tabs/${id}/items`),
      ]);
      const tabData = await tabRes.json();
      const itemsData = await itemsRes.json();
      setTab(tabData);
      setItems(itemsData);
    } catch (error) {
      console.error("Error fetching tab:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTab();
  }, [id]);

  const handleAddItem = async (productId: number, quantity: number) => {
    try {
      const response = await fetch(`/api/tabs/${id}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, quantity }),
      });
      const data = await response.json();
      setItems(data);
      setShowAddItem(false);
      fetchTab();
    } catch (error) {
      console.error("Error adding item:", error);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!confirm("Remover este item da comanda?")) return;
    
    try {
      await fetch(`/api/tabs/${id}/items/${itemId}`, { method: "DELETE" });
      fetchTab();
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  const handleCloseTab = async () => {
    if (!confirm("Fechar esta comanda?")) return;
    
    try {
      await fetch(`/api/tabs/${id}/close`, { method: "POST" });
      navigate("/tabs");
    } catch (error) {
      console.error("Error closing tab:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!tab) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex items-center justify-center">
        <p className="text-gray-600">Comanda não encontrada</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/tabs"
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-orange-700" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-orange-900">
                Mesa {tab.table_number}
              </h1>
              {tab.customer_name && (
                <p className="text-orange-700">{tab.customer_name}</p>
              )}
            </div>
          </div>
          <span
            className={`px-4 py-2 rounded-full font-semibold ${
              tab.is_open
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {tab.is_open ? "Aberta" : "Fechada"}
          </span>
        </div>

        {tab.is_open && (
          <button
            onClick={() => setShowAddItem(true)}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white px-6 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all mb-6 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Adicionar Item
          </button>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Itens</h2>
          {items.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Nenhum item adicionado ainda
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-orange-50 rounded-lg"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {item.product_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.quantity}x R$ {item.unit_price.toFixed(2)}
                    </p>
                    {item.notes && (
                      <p className="text-xs text-gray-500 mt-1">{item.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-orange-600">
                      R$ {item.subtotal.toFixed(2)}
                    </span>
                    {tab.is_open && (
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between text-2xl font-bold">
            <span className="text-gray-800">Total:</span>
            <span className="text-orange-600">R$ {tab.total.toFixed(2)}</span>
          </div>
        </div>

        {tab.is_open && (
          <button
            onClick={handleCloseTab}
            className="w-full bg-gradient-to-r from-red-500 to-orange-600 text-white px-6 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            Fechar Comanda
          </button>
        )}
      </div>

      {showAddItem && (
        <AddItemModal
          products={products.filter(p => p.is_available)}
          onAdd={handleAddItem}
          onClose={() => setShowAddItem(false)}
        />
      )}
    </div>
  );
}

function AddItemModal({
  products,
  onAdd,
  onClose,
}: {
  products: Product[];
  onAdd: (productId: number, quantity: number) => void;
  onClose: () => void;
}) {
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProduct) {
      onAdd(selectedProduct, quantity);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Adicionar Item</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Produto
            </label>
            <div className="grid gap-3">
              {products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProduct(product.id)}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    selectedProduct === product.id
                      ? "border-orange-500 bg-orange-50"
                      : "border-gray-200 hover:border-orange-300"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-sm text-gray-600">
                          {product.description}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-orange-600">
                      R$ {product.price.toFixed(2)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quantidade
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedProduct}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white px-6 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Adicionar
          </button>
        </form>
      </div>
    </div>
  );
}
