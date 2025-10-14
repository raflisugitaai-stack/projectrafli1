import { useProducts } from "@/contexts/ProductContext";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminReviews = () => {
  const { products, deleteReview } = useProducts();
  const allReviews = products.flatMap(p => p.reviews);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Manajemen Review</h1>
      <Card>
        <CardHeader>
          <CardTitle>Semua Review</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Komentar</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allReviews.length > 0 ? allReviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell className="font-medium">{review.productName}</TableCell>
                    <TableCell>{review.user}</TableCell>
                    <TableCell className="max-w-xs truncate">{review.comment}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => deleteReview(review.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">Belum ada review.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminReviews;