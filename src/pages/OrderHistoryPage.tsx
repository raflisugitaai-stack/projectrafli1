import { useState, useEffect } from 'react';
import { SavedOrder } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ClipboardList } from 'lucide-react';

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<SavedOrder[]>([]);

  useEffect(() => {
    const storedOrders = localStorage.getItem('order_history');
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    }
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="container mx-auto py-8 px-6">
      <h1 className="text-3xl font-bold mb-6">Riwayat Pemesanan</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16 border rounded-lg">
          <ClipboardList className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Belum ada riwayat pesanan</h2>
          <p className="mt-2 text-muted-foreground">Semua pesananmu akan muncul di sini.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Pesanan #{order.id}</CardTitle>
                    <CardDescription>{formatDate(order.createdAt)}</CardDescription>
                  </div>
                  <Badge>{order.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="item-1">
                    <AccordionTrigger>Lihat Detail Pesanan</AccordionTrigger>
                    <AccordionContent>
                      {order.customer && (
                        <div className="mb-4 p-3 bg-muted/50 rounded-md">
                          <h4 className="font-semibold mb-2">Detail Pengiriman:</h4>
                          <p className="text-sm"><strong>Nama:</strong> {order.customer.name}</p>
                          <p className="text-sm"><strong>No. HP:</strong> {order.customer.phone}</p>
                          <p className="text-sm"><strong>Alamat:</strong> {order.customer.address}</p>
                        </div>
                      )}
                      <ul className="space-y-2">
                        {order.items.map(item => (
                          <li key={item.id} className="flex justify-between">
                            <span>{item.name} x {item.quantity}</span>
                            <span>{formatCurrency(item.price * item.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <div className="text-right font-bold text-lg mt-4">
                  Total: {formatCurrency(order.total)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;