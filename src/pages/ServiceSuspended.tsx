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
              SYSTEM SUSPENDED - LEGAL NOTICE
            </h1>
            <p className="text-foreground leading-relaxed">
              Access to this platform has been terminated by the Intellectual Property Owner.
This application is operating under an unauthorized license. The vendor responsible for providing this software has failed to comply with the Transfer of Ownership agreement.

Action Required: Please contact your project vendor immediately to resolve this dispute.
            </p>
          </div>

          <Separator className="my-8 bg-destructive/20" />

          {/* Arabic Section */}
          <div className="text-center mb-8" dir="rtl">
            <h2 className="text-2xl md:text-3xl font-bold text-destructive mb-4">
             إشعار قانوني: تم إيقاف الخدمة
            </h2>
            <p className="text-foreground leading-relaxed">
             تم تعليق الوصول إلى هذا النظام بواسطة المالك الأصلي لحقوق الملكية الفكرية.
هذا التطبيق يعمل حالياً بموجب ترخيص غير صالح، حيث لم يلتزم الطرف المورد (Vendor) بشروط اتفاقية نقل الملكية وحقوق الاستخدام.

إجراء مطلوب: يرجى الرجوع فوراً إلى الجهة الموردة للنظام لتسوية هذا النزاع القانوني.
            </p>
          </div>

          {/* Status Code */}
          <div className="text-center pt-4 border-t border-destructive/20">
            <code className="text-sm font-mono text-destructive/80 tracking-wider">
              Status Code: ADMIN_SUSP_01
              Code: IP_VIOLATION_403
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceSuspended;
