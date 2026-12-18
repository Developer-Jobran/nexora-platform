import React from 'react';
import { cn } from '../../utils/format';
import iphoneFrameUrl from '../../assets/images/iphone-frame-clean.png';

/**
 * إطار iPhone الحقيقي الشفاف المرفق من المستخدم (1024x1024 RGBA)
 * تم قياس حدوده بدقة البكسل:
 * - الإطار الخارجي: x=[288..735] (448px), y=[52..971] (920px)
 * - الشاشة الداخلية: x=[306..717] (411px), y=[68..955] (887px)
 * صفر معالجة Canvas، دقة Retina نقية 100%، ولا يوجد أي خروج خارج الإطار.
 */
export const RealIphoneMockup: React.FC<{
  children: React.ReactNode;
  className?: string;
  screenClassName?: string;
}> = ({ children, className, screenClassName }) => {
  return (
    <div
      className={cn(
        'relative w-full max-w-[330px] select-none drop-shadow-[0_32px_60px_rgba(0,0,0,0.48)]',
        className
      )}
      style={{ aspectRatio: '448 / 920' }}
    >
      {/* الشاشة الداخلية تحت الإطار الشفاف بالضبط */}
      <div
        className={cn('absolute overflow-hidden bg-white', screenClassName)}
        style={{
          top: '1.35%',
          bottom: '1.35%',
          left: '3.2%',
          right: '3.2%',
          borderRadius: '14.2% / 6.7%',
        }}
      >
        {children}
      </div>

      {/* صورة الإطار الشفاف PNG بدقتها الأصلية فوق الشاشة */}
      <img
        src={iphoneFrameUrl}
        alt="iPhone"
        draggable={false}
        className="absolute z-10 max-w-none pointer-events-none"
        style={{
          width: `${(1024 / 448) * 100}%`,
          height: `${(1024 / 920) * 100}%`,
          left: `${-(288 / 448) * 100}%`,
          top: `${-(52 / 920) * 100}%`,
        }}
      />
    </div>
  );
};
