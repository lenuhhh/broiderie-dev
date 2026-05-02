import React, { useRef, useEffect, useState } from 'react';
import { useReviews } from '@/hooks/useReviews';

const SLIDE_WIDTH = 370; // px, ширина одного отзыва (адаптируйте под ваш дизайн)
const GAP = 24; // px, отступ между отзывами
const AUTO_SCROLL_SPEED = 0.5; // px per frame

const ReviewsSlider: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [dragStartX, setDragStartX] = useState<number | null>(null);

  // Получаем отзывы из БД
  const { reviews, loading, error } = useReviews(12);
  const realReviews = reviews.filter(r => Boolean(r.user_id));
  const shouldAutoScroll = realReviews.length > 4;
  // Дублируем только когда нужен бесконечный эффект
  const extendedReviews = shouldAutoScroll ? [...realReviews, ...realReviews] : realReviews;
  const totalSlides = extendedReviews.length;
  const totalWidth = totalSlides * (SLIDE_WIDTH + GAP);

  // Автопрокрутка
  useEffect(() => {
    if (!shouldAutoScroll) return;

    let frame: number;
    const scroll = () => {
      if (shouldAutoScroll && !isPaused && containerRef.current) {
        let newScrollLeft = containerRef.current.scrollLeft + AUTO_SCROLL_SPEED;
        if (newScrollLeft >= totalWidth / 2) {
          // Сброс к началу (loop)
          newScrollLeft = 0;
        }
        containerRef.current.scrollLeft = newScrollLeft;
      }
      frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [isPaused, totalWidth, shouldAutoScroll]);

  // Drag/Swipe
  const onPointerDown = (e: React.PointerEvent) => {
    if (!shouldAutoScroll) return;
    setIsPaused(true);
    setDragStartX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStartX !== null && containerRef.current && shouldAutoScroll) {
      const dx = dragStartX - e.clientX;
      let newScrollLeft = containerRef.current.scrollLeft + dx;
      if (newScrollLeft < 0) newScrollLeft = totalWidth / 2 + newScrollLeft;
      if (newScrollLeft >= totalWidth / 2) newScrollLeft = newScrollLeft - totalWidth / 2;
      containerRef.current.scrollLeft = newScrollLeft;
      setDragStartX(e.clientX);
    }
  };
  const onPointerUp = () => {
    if (!shouldAutoScroll) return;
    setIsPaused(false);
    setDragStartX(null);
  };

  if (loading) return <div className="py-12 text-center text-[#b3a98f]">Завантаження відгуків…</div>;
  if (error) return <div className="py-12 text-center text-red-400">Помилка: {error}</div>;
  if (!realReviews.length) return <div className="py-12 text-center text-[#b3a98f]">Поки що немає відгуків від авторизованих користувачів.</div>;

  return (
    <div className="page-wrap py-8">
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => shouldAutoScroll && setIsPaused(true)}
        onMouseLeave={() => shouldAutoScroll && setIsPaused(false)}
      >
        <div
          ref={containerRef}
          className={`flex gap-6 select-none ${shouldAutoScroll ? 'cursor-grab' : 'justify-center flex-wrap'}`}
          style={{
            width: '100%',
            overflowX: shouldAutoScroll ? 'auto' : 'visible',
            scrollBehavior: 'auto',
            scrollbarWidth: 'none',
          }}
          onPointerDown={onPointerDown}
          onPointerMove={dragStartX !== null && shouldAutoScroll ? onPointerMove : undefined}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          {extendedReviews.map((review, idx) => (
            <div
              key={review.id ? `${review.id}-${idx}` : idx}
              className="rounded-lg p-8 min-w-[370px] max-w-[370px] flex-shrink-0 flex flex-col justify-between shadow-lg"
              style={{
                width: SLIDE_WIDTH,
                background: 'linear-gradient(180deg, var(--b0) 0%, var(--b1) 100%)',
                border: '1px solid var(--bd)',
              }}
            >
              <div className="mb-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < review.rating ? "text-yellow-400 text-lg" : "text-[#b3a98f] text-lg"}>★</span>
                  ))}
                </div>
                <div className="italic text-lg" style={{ color: 'var(--t0)' }}>"{review.text}"</div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-10 h-10 rounded-full bg-[#cbb279] flex items-center justify-center text-[#181611] font-bold text-lg">
                  {review.author?.split(' ').map(w => w[0]).join('')}
                </div>
                <div>
                  <div className="font-medium" style={{ color: 'var(--t0)' }}>{review.author}</div>
                  <div className="text-sm" style={{ color: 'var(--t2)' }}>{review.created_at?.slice(0, 10)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReviewsSlider;
