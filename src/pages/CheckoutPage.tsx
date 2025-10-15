import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useNavigate } from 'react-router-dom';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { supabase } from '@/integrations/supabase/client';

const CheckoutPage = () => {
  const { cartItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const loadingToast = showLoading('Memproses pesanan...');

    try {
      // 1. Buat atau cari pelanggan
      let customerId;
      const { data: existingCustomer, error: findError } = await supabase
        .from('pelanggan')
        .select('id')
        .eq('no_hp', customerPhone)
        .single();

      if (findError && findError.code !== 'PGRST116') { // PGRST116 = no rows found
        throw findError;
      }

      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        const { data: newCustomer, error: insertError } = await supabase
          .from('pelanggan')
          .insert({ nama: customerName, no_hp: customerPhone, alamat: customerAddress })
          .select('id')
          .single();
        if (insertError) throw insertError;
        customerId = newCustomer.id;
      }

      // 2. Buat pesanan
      const { data: orderData, error: orderError } = await supabase
        .from('pesanan')
        .insert({ id_pelanggan: customerId, total: totalPrice })
        .select('id')
        .single();
      if (orderError) throw orderError;
      const orderId = orderData.id;

      // 3. Masukkan item pesanan
      const orderItems = cartItems.map(item => ({
        id_pesanan: orderId,
        id_kopi: item.id,
        jumlah: item.quantity,
        harga_saat_pesan: item.price,
      }));
      const { error: itemsError } = await supabase.from('item_pesanan').insert(orderItems);
      if (itemsError) throw itemsError;

      dismissToast(loadingToast);
      showSuccess('Pesanan berhasil dibuat! Terima kasih.');
      clearCart();
      navigate('/');
    } catch (error: any) {
      dismissToast(loadingToast);
      showError(`Gagal membuat pesanan: ${error.message}`);
      console.error(error);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto py-8 px-6 text-center">
        <h1 className="text-2xl font-bold">Keranjang Anda kosong.</h1>
        <p className="text-muted-foreground mt-2">Silakan tambahkan item ke keranjang sebelum checkout.</p>
        <Button onClick={() => navigate('/')} className="mt-4">Kembali ke Menu</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-6">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Pengiriman</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nama Lengkap</Label>
                <Input id="name" placeholder="John Doe" required value={customerName} onChange={e => setCustomerName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Nomor WhatsApp</Label>
                <Input id="phone" type="tel" placeholder="081234567890" required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Alamat (opsional)</Label>
                <Textarea id="address" placeholder="Jl. Kopi Senja No. 1" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} />
              </div>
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
                  <span>{item.name} <span className="text-muted-foreground">x{item.quantity}</span></span>
                  <span>{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
            </CardContent>
            <div className="p-6 pt-0">
              <Button type="submit" className="w-full">Konfirmasi Pesanan</Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;