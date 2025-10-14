import { Product } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useCart } from '@/contexts/CartContext';
import { useProducts } from '@/contexts/ProductContext';
import StarRating from './StarRating';
import { Textarea } from './ui/textarea';
import { useState } from 'react';
import { Star } from 'lucide-react';
import { Badge } from './ui/badge';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const { addRating, addReview } = useProducts();
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');

  const averageRating = product.ratings.length > 0
    ? product.ratings.reduce((a, b) => a + b, 0) / product.ratings.length
    : 0;

  const handleReviewSubmit = () => {
    if (newRating > 0) addRating(product.id, newRating);
    if (newComment) addReview(product.id, { user: 'Pembeli', comment: newComment, productId: product.id, productName: product.name });
    setNewRating(0);
    setNewComment('');
  };

  const isOutOfStock = product.stock === 0;

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="relative">
          <img src={product.image} alt={product.name} className="rounded-md aspect-video object-cover" />
          {isOutOfStock && <Badge variant="destructive" className="absolute top-2 right-2">Habis</Badge>}
        </div>
        <CardTitle className="pt-4">{product.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground">{product.description}</p>
        <p className="text-lg font-semibold mt-2">
          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
          <span>{averageRating.toFixed(1)} ({product.ratings.length} rating)</span>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4">
        <div className="w-full">
          <h4 className="font-semibold mb-2">Beri Rating & Review</h4>
          <StarRating rating={newRating} onRating={setNewRating} />
          <Textarea
            placeholder="Tulis komentarmu..."
            className="mt-2"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <Button className="mt-2 w-full" onClick={handleReviewSubmit}>Kirim Review</Button>
        </div>
        <Button className="w-full" onClick={() => addToCart(product)} disabled={isOutOfStock}>
          {isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;