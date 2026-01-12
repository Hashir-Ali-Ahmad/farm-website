import clsx from "clsx";

export default function FloatingElement({ 
  children, 
  className, 
  delay = 0 
}: { 
  children: React.ReactNode; 
  className?: string; 
  delay?: number;
}) {
  return (
    <div 
      className={clsx("absolute pointer-events-none", className)}
      style={{ 
        animationDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
