import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '@/contexts/ProductContext';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ArrowLeft } from 'lucide-react';
import NotFound from './NotFound';
import StarRating from '@/components/StarRating';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { showSuccess } from '@/utils/toast';

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addRating, addReview } = useProducts();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');

  const product = products.find(p => p.id === id);

  if (!product) {
    return <NotFound />;
  }

  const averageRating = product.ratings.length > 0
    ? (product.ratings.reduce((a, b) => a + b, 0) / product.ratings.length).toFixed(1)
    : 'N/A';
  
  const isOutOfStock = product.stock === 0;

  const handleSubmitReview = () => {
    if (!id || !user) return;
    if (newRating === 0) {
      alert('Harap berikan rating bintang.');
      return;
    }
    if (newComment.trim() === '') {
      alert('Harap tulis komentar review Anda.');
      return;
    }

    addRating(id, newRating);
    addReview(id, { user: user.username, comment: newComment });
    
    showSuccess('Terima kasih atas ulasan Anda!');
    setNewRating(0);
    setNewComment('');
  };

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

      <div className="mt-12 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Ulasan Pelanggan ({product.reviews.length})</h2>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-4">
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
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Tulis Ulasan Anda</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Rating Anda</Label>
                <StarRating rating={newRating} setRating={setNewRating} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Komentar</Label>
                <Textarea 
                  id="comment" 
                  placeholder="Bagaimana pendapatmu tentang kopi ini?" 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
              </div>
              <Button onClick={handleSubmitReview} className="w-full">Kirim Ulasan</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;