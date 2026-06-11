import React from 'react';

export default function Card({ title, description, children }) {
    return (
        <section className="rounded-xl bg-white p-6 shadow-sm border border-card-soft">
            {(title || description) && (
                <div className="mb-5">
                    {title && (
                        <h1 className="text-2xl font-bold text-text-strong">
                            {title}
                        </h1>
                    )}
                    {description && (
                        <p className="mt-2 text-sm text-text-strong/70">
                            {description}
                        </p>
                    )}
                </div>
            )}

            {children}
        </section>
    );
}
