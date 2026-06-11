import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const initialPanelPosition = (initialPosition, width) => {
    if (typeof window === 'undefined') {
        return initialPosition;
    }

    return {
        x: initialPosition.x > 0
            ? initialPosition.x
            : Math.max(16, window.innerWidth - width - 20),
        y: initialPosition.y,
    };
};

export default function DraggableFloatingPanel({
    title,
    icon: Icon,
    showTitle = true,
    children,
    onClose,
    initialPosition = { x: 0, y: 80 },
    width = 520,
}) {
    const panelRef = useRef(null);
    const dragRef = useRef(null);
    const [position, setPosition] = useState(() => initialPanelPosition(initialPosition, width));

    const startDrag = (event) => {
        if (event.button !== 0) {
            return;
        }

        const rect = panelRef.current?.getBoundingClientRect();
        if (!rect) {
            return;
        }

        dragRef.current = {
            offsetX: event.clientX - rect.left,
            offsetY: event.clientY - rect.top,
        };

        document.body.style.userSelect = 'none';
        window.addEventListener('mousemove', movePanel);
        window.addEventListener('mouseup', stopDrag);
    };

    const movePanel = (event) => {
        const drag = dragRef.current;
        const panel = panelRef.current;

        if (!drag || !panel) {
            return;
        }

        const rect = panel.getBoundingClientRect();
        const maxX = window.innerWidth - rect.width - 8;
        const maxY = window.innerHeight - 72;

        setPosition({
            x: clamp(event.clientX - drag.offsetX, 8, maxX),
            y: clamp(event.clientY - drag.offsetY, 8, maxY),
        });
    };

    const stopDrag = () => {
        dragRef.current = null;
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', movePanel);
        window.removeEventListener('mouseup', stopDrag);
    };

    useEffect(() => () => stopDrag(), []);

    return (
        <div
            ref={panelRef}
            className="fixed z-50 overflow-hidden rounded-lg border border-[#FFE0C5] bg-white shadow-2xl"
            style={{
                left: position.x,
                top: position.y,
                width: `min(calc(100vw - 24px), ${width}px)`,
            }}
        >
            <div
                role="presentation"
                onMouseDown={startDrag}
                className="flex cursor-move items-center justify-between border-b border-[#FFE0C5] px-4 py-3"
            >
                {showTitle ? (
                    <h2 className="inline-flex items-center gap-2 text-sm font-black text-[#112D4E]">
                        {Icon && <Icon size={17} className="text-[#24B1B1]" strokeWidth={2.35} />}
                        {title}
                    </h2>
                ) : (
                    <span className="h-7" aria-hidden="true" />
                )}
                <button
                    type="button"
                    aria-label="Cerrar"
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={onClose}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#24B1B1] transition hover:bg-[#FFF8F2]"
                >
                    <X size={17} />
                </button>
            </div>
            <div className="max-h-[calc(100vh-160px)] overflow-y-auto p-3">
                {children}
            </div>
        </div>
    );
}
