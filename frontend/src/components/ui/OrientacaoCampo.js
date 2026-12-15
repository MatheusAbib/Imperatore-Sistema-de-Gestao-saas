import React from 'react';
import { FiInfo } from 'react-icons/fi';
import './OrientacaoCampo.css';

export default function OrientacaoCampo({ titulo, children }) {
    return (
        <div className="imp-orientacao-campo">
            <FiInfo size={18} aria-hidden="true" />
            <div>
                {titulo && <strong>{titulo}</strong>}
                <span>{children}</span>
            </div>
        </div>
    );
}
