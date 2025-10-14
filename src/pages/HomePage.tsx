import { useState } from 'react';
import ProductCard from '@/components/ProductCard';
import PromoBanner from '@/components/user/PromoBanner';
import { useProducts } from '@/contexts/ProductContext';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PRODUCT_CATEGORIES, ProductCategory } from '@/types';

const HomePage = () => {
  const { products } = useProducts();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Semua'>('Semua');

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto py-8 px-6">
      <h2 className="text-3xl font-bold mb-2">Selamat datang, {user?.username || 'Sobat Senja'}!</h2>
      <p className="text-muted-foreground mb-6">Mau ngopi apa hari ini?</p>
      
      <PromoBanner />

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <Input
          placeholder="Cari menu favoritmu..."
          className="flex-grow"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as ProductCategory | 'Semua')}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Filter Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Semua">Semua Kategori</SelectItem>
            {PRODUCT_CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="col-span-full text-center text-muted-foreground">Menu yang kamu cari tidak ditemukan.</p>
        )}
      </div>
    </div>
  );
};

export default HomePage;