import { useState } from "react";
import { Link } from "react-router";
import { Plus, ArrowLeft, Edit2, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { useProducts } from "@/react-app/hooks/useProducts";
import ProductModal from "@/react-app/components/ProductModal";
import type { Product } from "@/shared/types";

export default function Products() {
  const { products, loading, refetch } = useProducts();
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    
    try {
      await fetch(`/api/products/${id}`, { method: "DELETE" });
      refetch();
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await fetch(`/api/products/${id}/toggle`, { method: "PATCH" });
      refetch();
    } catch (error) {
      console.error("Error toggling product:", error);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    refetch();
  };

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const categorizedProducts = categories.length > 0
    ? categories.map(cat => ({
        category: cat,
        items: products.filter(p => p.category === cat)
      }))
    : [{ category: null, items: products }];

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
            <h1 className="text-3xl font-bold text-orange-900">Produtos</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Produto
          </button>
        </div>

        <div className="space-y-8">
          {categorizedProducts.map(({ category, items }) => (
            <div key={category || "uncategorized"}>
              {category && (
                <h2 className="text-2xl font-bold text-orange-800 mb-4 uppercase tracking-wide">
                  {category}
                </h2>
              )}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((product) => (
                  <div
                    key={product.id}
                    className={`bg-white rounded-xl shadow-md overflow-hidden border-2 transition-all ${
                      product.is_available
                        ? "border-orange-100 hover:border-orange-300 hover:shadow-lg"
                        : "border-gray-200 opacity-60"
                    }`}
                  >
                    {product.image_url && (
                      <div className="h-48 bg-gradient-to-br from-orange-100 to-amber-100 overflow-hidden">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-gray-800">
                          {product.name}
                        </h3>
                        <button
                          onClick={() => handleToggle(product.id)}
                          className="text-gray-400 hover:text-orange-500 transition-colors"
                        >
                          {product.is_available ? (
                            <ToggleRight className="w-6 h-6 text-green-500" />
                          ) : (
                            <ToggleLeft className="w-6 h-6" />
                          )}
                        </button>
                      </div>
                      {product.description && (
                        <p className="text-gray-600 mb-4 text-sm">
                          {product.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-orange-600">
                          R$ {product.price.toFixed(2)}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="p-2 hover:bg-orange-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-5 h-5 text-orange-600" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              Nenhum produto cadastrado ainda.
            </p>
          </div>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={editingProduct}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
