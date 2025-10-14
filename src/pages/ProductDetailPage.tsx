import { useParams, Link } from 'react-router-dom';
import { useProducts } from '@/contexts/ProductContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ArrowLeft } from 'lucide-react';
import NotFound from './NotFound';

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { products } = useProducts();
  const { addToCart } = useCart();

  const product = products.find(p => p.id === id);

  if (!product) {
    return <NotFound />;
  }

  const averageRating = product.ratings.length > 0
    ? (product.ratings.reduce((a, b) => a + b, 0) / product.ratings.length).toFixed(1)
    : 'N/A';
  
  const isOutOfStock = product.stock === 0;

  return (
    <div className="container mx-auto py-8 px-6">
      <Button asChild variant="outline" className="mb-6">
        <Link to="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Menu
        </Link>
      </Button>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="relative">
            <img src={product.image} alt={product.name} className="w-full rounded-lg shadow-lg aspect-square object-cover" />
            {isOutOfStock && <Badge variant="destructive" className="absolute top-4 right-4">Habis</Badge>}
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
          <Badge variant="secondary">{product.category}</Badge>
          <p className="text-3xl font-semibold my-4">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}
          </p>
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            <span className="font-semibold">{averageRating}</span>
            <span className="text-muted-foreground">({product.ratings.length} rating)</span>
          </div>
          <p className="text-muted-foreground mb-6">{product.description}</p>
          <Button size="lg" className="w-full" onClick={() => addToCart(product)} disabled={isOutOfStock}>
            {isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
          </Button>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Ulasan Pelanggan ({product.reviews.length})</h2>
        <div className="space-y-4">
          {product.reviews.length > 0 ? (
            product.reviews.map(review => (
              <Card key={review.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{review.user}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{review.comment}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground">Belum ada ulasan untuk produk ini.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;