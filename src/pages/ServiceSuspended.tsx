import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const ServiceSuspended = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg border-border">
        <CardContent className="p-8 md:p-12">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="w-8 h-8 text-primary" />
            </div>
          </div>

          {/* English Section */}
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
              Service Temporarily Suspended
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              This application service is currently suspended. Access is restricted due to a pending administrative update or license renewal. If you are a user from Orascom, please contact your primary service provider or technical vendor to resolve this status.
            </p>
          </div>

          <Separator className="my-8" />

          {/* Arabic Section */}
          <div className="text-center mb-8" dir="rtl">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
              الخدمة معلقة مؤقتاً
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              تم تعليق العمل بهذا النظام مؤقتاً. الوصول مقيد حالياً لإجراء تحديثات إدارية أو لتجديد تراخيص الاستخدام. إذا كنت مستخدماً من طرف شركة أوراسكوم، يرجى التواصل مع المورد الفني المسؤول عن النظام لمعالجة حالة الوصول.
            </p>
          </div>

          {/* Status Code */}
          <div className="text-center pt-4 border-t border-border">
            <code className="text-xs font-mono text-muted-foreground tracking-wider">
              Status Code: ADMIN_SUSP_01
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceSuspended;
