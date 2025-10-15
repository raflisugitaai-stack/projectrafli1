import { useState, useMemo } from 'react';
import ProductCard from '@/components/ProductCard';
import PromoBanner from '@/components/user/PromoBanner';
import { useProducts } from '@/contexts/ProductContext';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProductCategory } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

const HomePage = () => {
  const { products } = useProducts();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Semua'>('Semua');
  const [sortBy, setSortBy] = useState('popular');

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    switch (sortBy) {
      case 'price-asc':
        return filtered.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return filtered.sort((a, b) => b.price - a.price);
      case 'rating-desc':
        return filtered.sort((a, b) => {
          const ratingA = a.reviews.length > 0 ? a.reviews.reduce((x, y) => x + y.rating, 0) / a.reviews.length : 0;
          const ratingB = b.reviews.length > 0 ? b.reviews.reduce((x, y) => x + y.rating, 0) / b.reviews.length : 0;
          return ratingB - ratingA;
        });
      default: // 'popular'
        return filtered;
    }
  }, [products, searchTerm, selectedCategory, sortBy]);

  const filterCategories: ProductCategory[] = ['Signature', 'Manual Brew'];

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
        <div className="flex gap-4">
          <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as ProductCategory | 'Semua')}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Kategori</SelectItem>
              {filterCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Urutkan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Populer</SelectItem>
              <SelectItem value="price-asc">Harga Terendah</SelectItem>
              <SelectItem value="price-desc">Harga Tertinggi</SelectItem>
              <SelectItem value="rating-desc">Rating Tertinggi</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredAndSortedProducts.length > 0 ? (
          filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="col-span-full text-center text-muted-foreground">Menu yang kamu cari tidak ditemukan.</p>
        )}
      </div>

      <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6">
        <Button size="lg" className="rounded-full shadow-lg">
          <MessageCircle className="mr-2 h-5 w-5" />
          Hubungi via WhatsApp
        </Button>
      </a>
    </div>
  );
};

export default HomePage;