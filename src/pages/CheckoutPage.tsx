import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError } from '@/utils/toast';
import { SavedOrder, CustomerDetails } from '@/types';

const CheckoutPage = () => {
  const { cartItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    name: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/');
    }
    // Pre-fill from profile if available
    const storedProfile = localStorage.getItem('user_profile');
    if (storedProfile) {
      const profile = JSON.parse(storedProfile);
      setCustomerDetails({
        name: profile.namaLengkap || '',
        phone: profile.noHp || '',
        address: profile.alamat || '',
      });
    }
  }, [cartItems, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setCustomerDetails(prev => ({ ...prev, [id]: value }));
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerDetails.name || !customerDetails.phone || !customerDetails.address) {
      showError('Harap lengkapi semua data pemesanan.');
      return;
    }

    const newOrder: SavedOrder = {
      id: `KS-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items: cartItems,
      total: totalPrice,
      status: 'Baru',
      customer: customerDetails,
    };

    const orderHistory = JSON.parse(localStorage.getItem('order_history') || '[]');
    orderHistory.unshift(newOrder);
    localStorage.setItem('order_history', JSON.stringify(orderHistory));

    clearCart();
    showSuccess('Pesanan Anda berhasil dibuat!');
    navigate('/history');
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
  };

  return (
    <div className="container mx-auto py-8 px-6">
      <h1 className="text-3xl font-bold mb-6">Form Pemesanan</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Pengiriman</CardTitle>
            </CardHeader>
            <CardContent>
              <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input id="name" value={customerDetails.name} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">No. HP</Label>
                  <Input id="phone" type="tel" value={customerDetails.phone} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Alamat</Label>
                  <Textarea id="address" value={customerDetails.address} onChange={handleInputChange} required />
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cartItems.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.name} x {item.quantity}</span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
            </CardContent>
          </Card>
          <Button type="submit" form="checkout-form" className="w-full mt-4">
            Konfirmasi Pesanan
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;