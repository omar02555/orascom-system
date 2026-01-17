import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const ServiceSuspended = () => {
  return (
    <div className="min-h-screen bg-destructive/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl border-destructive/30 border-2">
        <CardContent className="p-8 md:p-12">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-destructive/15 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-destructive" />
            </div>
          </div>

          {/* English Section */}
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-destructive mb-4 uppercase tracking-wide">
              Service Temporarily Suspended
            </h1>
            <p className="text-foreground leading-relaxed">
              This application service is currently suspended. Access is restricted due to a pending administrative update or license renewal. If you are a user from Orascom, please contact your primary service provider or technical vendor to resolve this status.
            </p>
          </div>

          <Separator className="my-8 bg-destructive/20" />

          {/* Arabic Section */}
          <div className="text-center mb-8" dir="rtl">
            <h2 className="text-2xl md:text-3xl font-bold text-destructive mb-4">
              الخدمة معلقة مؤقتاً
            </h2>
            <p className="text-foreground leading-relaxed">
              تم تعليق العمل بهذا النظام مؤقتاً. الوصول مقيد حالياً لإجراء تحديثات إدارية أو لتجديد تراخيص الاستخدام. إذا كنت مستخدماً من طرف شركة أوراسكوم، يرجى التواصل مع المورد الفني المسؤول عن النظام لمعالجة حالة الوصول.
            </p>
          </div>

          {/* Status Code */}
          <div className="text-center pt-4 border-t border-destructive/20">
            <code className="text-sm font-mono text-destructive/80 tracking-wider">
              Status Code: ADMIN_SUSP_01
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceSuspended;
