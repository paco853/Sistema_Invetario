import React from 'react';
import Card from '../../components/common/Card';

export default function Configuracion() {
    return (
        <Card
            title="Configuracion"
            description="Opciones generales del sistema y preferencias de la tienda."
        >
            <div className="rounded-md border border-[#FFE0C5] bg-[#FFE0C5] p-4 text-sm text-[#007979]">
                Aqui ubicaremos los ajustes principales del sistema.
            </div>
        </Card>
    );
}

