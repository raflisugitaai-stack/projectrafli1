import { useState } from 'react';
import { useOrders } from '@/contexts/OrderContext';
import { useProducts } from '@/contexts/ProductContext';
import { OrderStatus, CustomerDetails, CartItem, SavedOrder } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Edit, Trash2 } from 'lucide-react';
import { showError } from '@/utils/toast';

const AdminOrders = () => {
  const { orders, updateOrderStatus, updateOrder } = useOrders();
  const { products } = useProducts();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<SavedOrder | null>(null);
  
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({ name: '', phone: '', address: '' });
  const [orderItems, setOrderItems] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const getStatusVariant = (status: OrderStatus) => {
    switch (status) {
      case 'Baru': return 'default';
      case 'Diproses': return 'secondary';
      case 'Selesai': return 'outline';
      case 'Dibatalkan': return 'destructive';
      default: return 'default';
    }
  };

  const handleOpenEditDialog = (order: SavedOrder) => {
    setEditingOrder(order);
    setCustomerDetails(order.customer);
    setOrderItems([...order.items]);
    setIsEditDialogOpen(true);
  };

  const handleAddItem = () => {
    if (!selectedProduct || selectedQuantity <= 0) {
      showError("Pilih produk dan jumlah yang valid.");
      return;
    }
    const productToAdd = products.find(p => p.id === selectedProduct);
    if (!productToAdd) return;

    setOrderItems(prev => {
      const existingItem = prev.find(item => item.id === productToAdd.id);
      if (existingItem) {
        return prev.map(item => item.id === productToAdd.id ? { ...item, quantity: item.quantity + selectedQuantity } : item);
      }
      return [...prev, { ...productToAdd, quantity: selectedQuantity }];
    });
  };

  const handleRemoveItem = (productId: string) => {
    setOrderItems(prev => prev.filter(item => item.id !== productId));
  };

  const handleSaveChanges = () => {
    if (!editingOrder) return;
    if (!customerDetails.name || !customerDetails.phone) {
      showError("Nama dan No. HP pelanggan harus diisi.");
      return;
    }
    if (orderItems.length === 0) {
      showError("Pesanan harus memiliki setidaknya satu item.");
      return;
    }

    updateOrder(editingOrder.id, { customer: customerDetails, items: orderItems });
    setIsEditDialogOpen(false);
    setEditingOrder(null);
  };

  const totalEditedOrder = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Manajemen Pesanan</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pesanan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID Pesanan</TableHead>
                  <TableHead>Pelanggan</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length > 0 ? orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id}</TableCell>
                    <TableCell>{order.customer.name}</TableCell>
                    <TableCell>{formatDate(order.createdAt)}</TableCell>
                    <TableCell>{formatCurrency(order.total)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right flex items-center justify-end gap-2">
                      <Select
                        value={order.status}
                        onValueChange={(value) => updateOrderStatus(order.id, value as OrderStatus)}
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue placeholder="Ubah Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Baru">Baru</SelectItem>
                          <SelectItem value="Diproses">Diproses</SelectItem>
                          <SelectItem value="Selesai">Selesai</SelectItem>
                          <SelectItem value="Dibatalkan">Dibatalkan</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEditDialog(order)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">Belum ada pesanan.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Pesanan #{editingOrder?.id.split('-')[1]}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <h3 className="font-semibold">Detail Pelanggan</h3>
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input id="name" value={customerDetails.name} onChange={(e) => setCustomerDetails({...customerDetails, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">No. HP</Label>
                <Input id="phone" value={customerDetails.phone} onChange={(e) => setCustomerDetails({...customerDetails, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Alamat</Label>
                <Textarea id="address" value={customerDetails.address} onChange={(e) => setCustomerDetails({...customerDetails, address: e.target.value})} />
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-semibold">Item Pesanan</h3>
              <div className="flex items-end gap-2">
                <div className="flex-grow">
                  <Label>Produk</Label>
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                    <SelectContent>
                      {products.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-20">
                  <Label>Jumlah</Label>
                  <Input type="number" value={selectedQuantity} onChange={(e) => setSelectedQuantity(Number(e.target.value))} min={1} />
                </div>
                <Button onClick={handleAddItem}>Tambah</Button>
              </div>
              <div className="space-y-2 border rounded-md p-2 h-40 overflow-y-auto">
                {orderItems.length > 0 ? orderItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <span>{item.name} x {item.quantity}</span>
                    <div className="flex items-center gap-2">
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveItem(item.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                )) : <p className="text-sm text-muted-foreground text-center pt-4">Belum ada item.</p>}
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>{formatCurrency(totalEditedOrder)}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSaveChanges}>Simpan Perubahan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;