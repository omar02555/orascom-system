import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const ServiceSuspended = () => {
  // Custom red palette from reference
  const colors = {
    lightest: "hsl(359, 100%, 46%)", // #ec0003
    light: "hsl(359, 100%, 43%)",    // #db0003
    medium: "hsl(359, 100%, 40%)",   // #cb0003
    dark: "hsl(359, 100%, 37%)",     // #ba0002
    darkest: "hsl(359, 100%, 33%)",  // #aa0002
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: colors.darkest }}
    >
      <Card 
        className="w-full max-w-2xl shadow-2xl border-2"
        style={{ 
          borderColor: colors.lightest,
          backgroundColor: "hsl(0, 0%, 100%)"
        }}
      >
        <CardContent className="p-8 md:p-12">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${colors.lightest}20` }}
            >
              <AlertTriangle 
                className="w-10 h-10" 
                style={{ color: colors.lightest }}
              />
            </div>
          </div>

          {/* English Section */}
          <div className="text-center mb-8">
            <h1 
              className="text-2xl md:text-3xl font-bold mb-4 uppercase tracking-wide"
              style={{ color: colors.medium }}
            >
              SYSTEM SUSPENDED - LEGAL NOTICE
            </h1>
            <p className="text-foreground leading-relaxed">
              Access to this platform has been terminated by the Intellectual Property Owner.
              This application is operating under an unauthorized license. The vendor responsible for providing this software has failed to comply with the Transfer of Ownership agreement.
              <br /><br />
              Action Required: Please contact your project vendor immediately to resolve this dispute.
            </p>
          </div>

          <Separator 
            className="my-8" 
            style={{ backgroundColor: `${colors.light}40` }}
          />

          {/* Arabic Section */}
          <div className="text-center mb-8" dir="rtl">
            <h2 
              className="text-2xl md:text-3xl font-bold mb-4"
              style={{ color: colors.medium }}
            >
              إشعار قانوني: تم إيقاف الخدمة
            </h2>
            <p className="text-foreground leading-relaxed">
              تم تعليق الوصول إلى هذا النظام بواسطة المالك الأصلي لحقوق الملكية الفكرية.
              هذا التطبيق يعمل حالياً بموجب ترخيص غير صالح، حيث لم يلتزم الطرف المورد (Vendor) بشروط اتفاقية نقل الملكية وحقوق الاستخدام.
              <br /><br />
              إجراء مطلوب: يرجى الرجوع فوراً إلى الجهة الموردة للنظام لتسوية هذا النزاع القانوني.
            </p>
          </div>

          {/* Status Code */}
          <div 
            className="text-center pt-4 border-t"
            style={{ borderColor: `${colors.light}30` }}
          >
            <code 
              className="text-sm font-mono tracking-wider"
              style={{ color: colors.dark }}
            >
              Status Code: ADMIN_SUSP_01
              <br />
              Code: IP_VIOLATION_403
            </code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServiceSuspended;
