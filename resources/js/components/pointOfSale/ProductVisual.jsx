import React from 'react';
import { Shirt } from 'lucide-react';

export default function ProductVisual({ item, small = false }) {
    const imageUrl = item.image_url || item.product_image_url;
    const sizeClass = small ? 'h-9 w-9' : 'h-28 sm:h-32';

    if (imageUrl) {
        return (
            <div className={`${sizeClass} flex items-center justify-center overflow-hidden rounded-md bg-white`}>
                <img src={imageUrl} alt="" className="h-full w-full object-contain" />
            </div>
        );
    }

    return (
        <div className={`${sizeClass} flex items-center justify-center rounded-md bg-white`}>
            <div className={`${small ? 'h-7 w-6' : 'h-20 w-16'} rounded-b-md rounded-t-lg bg-[#E2E8F0] shadow-[0_8px_12px_rgba(15,23,42,0.10)]`}>
                <div className="mx-auto flex h-5 w-8 items-center justify-center rounded-b-full bg-white/50 text-[#64748B]">
                    <Shirt size={small ? 10 : 13} />
                </div>
            </div>
        </div>
    );
}
