import { Product } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useCart } from '@/contexts/CartContext';
import { Star } from 'lucide-react';
import { Badge } from './ui/badge';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();

  const averageRating = product.reviews.length > 0
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;

  const isOutOfStock = product.stock === 0;

  return (
    <Card className="flex flex-col overflow-hidden">
      <Link to={`/product/${product.id}`} className="flex-grow">
        <CardHeader className="p-0">
          <div className="relative">
            <img src={product.image} alt={product.name} className="aspect-video object-cover" />
            {isOutOfStock && <Badge variant="destructive" className="absolute top-2 right-2">Habis</Badge>}
          </div>
          <div className="p-6 pb-2">
            <CardTitle>{product.name}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-6 pt-2">
          <p className="text-muted-foreground text-sm line-clamp-2">{product.description}</p>
          <p className="text-lg font-semibold mt-2">
            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            <span>{averageRating.toFixed(1)} ({product.reviews.length} rating)</span>
          </div>
        </CardContent>
      </Link>
      <CardFooter className="p-6 pt-0">
        <Button className="w-full" onClick={(e) => { e.stopPropagation(); addToCart(product); }} disabled={isOutOfStock}>
          {isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;