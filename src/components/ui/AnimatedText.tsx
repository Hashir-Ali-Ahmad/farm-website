import clsx from "clsx";

export default function AnimatedText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={clsx("inline-block overflow-hidden", className)}>
      <span 
        className="inline-block animate-fade-in-up"
        style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
      >
        {text}
      </span>
    </span>
  );
}
