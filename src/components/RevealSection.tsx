import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RevealSectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
}

export function RevealSection({ id, children, className = '' }: RevealSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`reveal-section scroll-mt-24 ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}
