import { Card, CardContent } from "@/components/ui/card";
import { Megaphone } from "lucide-react";

const PromoBanner = () => {
  return (
    <Card className="mb-8 bg-primary/10 border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Megaphone className="h-8 w-8 text-primary" />
          <div>
            <h3 className="font-bold text-lg">Promo Spesial Minggu Ini!</h3>
            <p className="text-muted-foreground">Dapatkan diskon 15% untuk semua minuman kategori Signature. Pesan sekarang!</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PromoBanner;