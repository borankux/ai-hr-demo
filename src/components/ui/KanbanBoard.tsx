import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ChevronRight } from 'lucide-react';
import GlowBadge from './GlowBadge';

gsap.registerPlugin(useGSAP);

interface KanbanColumn<T = unknown> {
  id: string;
  title: string;
  items: T[];
}

interface KanbanBoardProps<T = unknown> {
  columns: KanbanColumn<T>[];
  renderCard: (item: T) => ReactNode;
  onMoveCard?: (itemId: string, fromCol: string, toCol: string) => void;
  getItemId?: (item: T) => string;
}

export default function KanbanBoard<T>({
  columns,
  renderCard,
  onMoveCard,
  getItemId,
}: KanbanBoardProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      const cols = containerRef.current.querySelectorAll('.kanban-column');
      gsap.fromTo(
        cols,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.1,
          duration: 0.5,
          ease: 'power2.out',
        }
      );

      const cards = containerRef.current.querySelectorAll('.kanban-card');
      gsap.fromTo(
        cards,
        { autoAlpha: 0, scale: 0.95 },
        {
          autoAlpha: 1,
          scale: 1,
          stagger: 0.03,
          duration: 0.3,
          ease: 'power2.out',
          delay: 0.3,
        }
      );
    },
    { scope: containerRef, dependencies: [columns] }
  );

  return (
    <div ref={containerRef} className="flex gap-4 overflow-x-auto pb-4 snap-x">
      {columns.map((col, colIdx) => {
        const nextCol = columns[colIdx + 1];

        return (
          <div
            key={col.id}
            className="kanban-column flex-shrink-0 w-72 snap-start"
          >
            {/* Column header */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white">{col.title}</h3>
                <GlowBadge variant="blue" size="sm">
                  {col.items.length}
                </GlowBadge>
              </div>
            </div>

            {/* Cards */}
            <div className="space-y-2 min-h-[100px]">
              {col.items.map((item, cardIdx) => {
                const itemId = getItemId ? getItemId(item) : cardIdx;

                return (
                  <div
                    key={itemId}
                    className="kanban-card group relative"
                  >
                    <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] p-3 hover:bg-white/[0.07] hover:border-white/10 transition-colors duration-200 cursor-pointer">
                      {renderCard(item)}

                      {/* Move to next column button */}
                      {onMoveCard && nextCol && getItemId && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveCard(getItemId(item), col.id, nextCol.id);
                          }}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded-md bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-200"
                          title={`Move to ${nextCol.title}`}
                        >
                          <ChevronRight size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {col.items.length === 0 && (
                <div className="rounded-xl border border-dashed border-white/10 py-8 text-center text-xs text-gray-600">
                  No items
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
