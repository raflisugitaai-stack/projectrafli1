import { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '@/contexts/ProductContext';
import { useCart } from '@/contexts/CartContext';
import { useSession } from '@/contexts/SessionContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, ArrowLeft, Edit, Trash2 } from 'lucide-react';
import NotFound from './NotFound';
import StarRating from '@/components/StarRating';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { showSuccess, showError } from '@/utils/toast';
import { Review } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addReview, updateReview, deleteReview } = useProducts();
  const { addToCart } = useCart();
  const { profile, user } = useSession();
  const reviewFormRef = useRef<HTMLDivElement>(null);

  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const product = products.find(p => p.id === id);

  if (!product) {
    return <NotFound />;
  }

  const averageRating = product.reviews.length > 0
    ? (product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length).toFixed(1)
    : 'N/A';
  
  const isOutOfStock = product.stock === 0;
  const reviewerName = profile?.nama || user?.email;
  const userHasReviewed = reviewerName && product.reviews.some(r => r.user === reviewerName);

  const handleEditClick = (review: Review) => {
    setEditingReview(review);
    setNewRating(review.rating);
    setNewComment(review.comment);
    reviewFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setNewRating(0);
    setNewComment('');
  };

  const handleSubmitReview = () => {
    if (!id || !reviewerName) return;
    if (newRating === 0) {
      showError('Harap berikan rating bintang.');
      return;
    }
    if (newComment.trim() === '') {
      showError('Harap tulis komentar review Anda.');
      return;
    }

    if (editingReview) {
      const updatedReview = { ...editingReview, rating: newRating, comment: newComment };
      updateReview(id, updatedReview);
      showSuccess('Ulasan Anda berhasil diperbarui!');
    } else {
      addReview(id, { user: reviewerName, comment: newComment, rating: newRating });
      showSuccess('Terima kasih atas ulasan Anda!');
    }
    
    handleCancelEdit();
  };

  const handleDeleteReview = (reviewId: string) => {
    deleteReview(reviewId);
    showSuccess('Ulasan Anda berhasil dihapus!');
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
            <span className="text-muted-foreground">({product.reviews.length} rating)</span>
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
                  <CardHeader className="flex flex-row justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{review.user}</CardTitle>
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </div>
                    {reviewerName === review.user && (
                      <div className="flex">
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(review)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tindakan ini tidak dapat dibatalkan. Ini akan menghapus ulasan Anda secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteReview(review.id)}>
                                Hapus
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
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
        <div ref={reviewFormRef}>
          {(!userHasReviewed || editingReview) && (
            <Card>
              <CardHeader>
                <CardTitle>{editingReview ? 'Edit Ulasan Anda' : 'Tulis Ulasan Anda'}</CardTitle>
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
                <div className="flex gap-2">
                  {editingReview && (
                    <Button variant="outline" onClick={handleCancelEdit} className="w-full">Batal</Button>
                  )}
                  <Button onClick={handleSubmitReview} className="w-full">
                    {editingReview ? 'Update Ulasan' : 'Kirim Ulasan'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;