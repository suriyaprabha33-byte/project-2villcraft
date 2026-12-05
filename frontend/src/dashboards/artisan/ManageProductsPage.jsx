import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Trash2 } from 'lucide-react';
import api, { resolveMediaUrl } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

export default function ManageProductsPage() {
  const [products, setProducts] = useState([]);

  const load = () => {
    api.get('/artisans/products').then((res) => setProducts(res.data.products || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStock = async (product, delta) => {
    const newStock = Math.max(0, product.stock + delta);
    await api.put(`/artisans/products/${product._id}`, { stock: newStock });
    load();
  };

  const toggleActive = async (product) => {
    await api.put(`/artisans/products/${product._id}`, { isActive: !product.isActive });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/artisans/products/${id}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-forest">Manage Products &amp; Inventory</h2>
        <Link
          to="/dashboard/artisan/add-product"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta text-white text-sm font-semibold"
        >
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-beige overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Sold</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={resolveMediaUrl(p.images?.[0])}
                    alt={p.name}
                    className="w-11 h-11 rounded-lg object-cover bg-beige/40"
                  />
                  <span className="font-semibold text-stone-900">{p.name}</span>
                </td>
                <td className="p-4 text-xs text-stone-600">{p.categoryName}</td>
                <td className="p-4 font-semibold text-forest">{formatCurrency(p.price)}</td>
                <td className="p-4">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateStock(p, -1)}
                      className="px-2 py-0.5 rounded bg-stone-100 font-bold"
                    >
                      -
                    </button>
                    <span>{p.stock}</span>
                    <button
                      type="button"
                      onClick={() => updateStock(p, 1)}
                      className="px-2 py-0.5 rounded bg-stone-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="p-4">{p.totalSold}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleActive(p)}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Hidden'}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => remove(p._id)}
                    className="p-1.5 text-stone-400 hover:text-red-600"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
