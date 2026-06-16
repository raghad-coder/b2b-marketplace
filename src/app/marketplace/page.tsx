// src/app/marketplace/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Product } from "@/types/product";

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // States الخاصة بالفلاتر
  const [search, setSearch] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("https://fakestoreapi.com/products");
        const data = await response.json();
        setProducts(data);
        setFilteredProducts(data); // في البداية بنعرض كل المنتجات
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // useEffect مراقبة الفلاتر: كل ما أي فلتر يتغير، بنعيد تصفية الداتا فوراً تلقائياً
  useEffect(() => {
    let result = [...products];

    // 1. فلترة بالبحث (العنوان)
    if (search) {
      result = result.filter((product) =>
        product.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    // 2. فلترة بالتصنيف
    if (selectedCategory) {
      result = result.filter((product) => product.category === selectedCategory);
    }

    // 3. الترتيب حسب السعر
    if (sortBy === "low-to-high") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "high-to-low") {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [search, selectedCategory, sortBy, products]);

  // استخراج التصنيفات المتاحة بشكل ديناميكي بدون تكرار
  const categories = Array.from(new Set(products.map((p) => p.category)));

  if (loading) {
    return <div className="p-10 text-center font-bold text-xl">جاري تحميل سوق الموردين...</div>;
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen" dir="rtl">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-right">سوق الموردين (B2B Marketplace)</h1>

      {/* شريط الفلاتر والبحث */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* إنبوت البحث */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ابحث عن منتج</label>
          <input
            type="text"
            placeholder="اكتب اسم المنتج هنا..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* فلتر التصنيف */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">تصنيف البضاعة</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">كل التصنيفات</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* فلتر الترتيب حسب السعر */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ترتيب الأسعار</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">بدون ترتيب</option>
            <option value="low-to-high">من الأقل إلى الأعلى سعرًا</option>
            <option value="high-to-low">من الأعلى إلى الأقل سعرًا</option>
          </select>
        </div>
      </div>

      {/* عدد المنتجات المتاحة بناءً على الفلتر */}
      <p className="text-sm text-gray-500 mb-4 text-right">تم العثور على ({filteredProducts.length}) منتج</p>

      {/* شبكة عرض المنتجات */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition">
            <img src={product.image} alt={product.title} className="h-48 w-full object-contain mb-4" />
            <div>
              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">{product.category}</span>
              <h2 className="text-sm font-semibold text-gray-700 mt-2 line-clamp-2 text-right">{product.title}</h2>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3">
              <span className="text-lg font-bold text-green-600">${product.price}</span>
              <button className="bg-blue-600 text-white text-xs px-3 py-2 rounded-lg hover:bg-blue-700 transition">
                طلب كمية (جملة)
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}