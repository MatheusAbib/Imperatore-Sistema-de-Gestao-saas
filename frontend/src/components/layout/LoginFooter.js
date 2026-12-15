import '../../assets/css/TooltipSocial.css';
import React from 'react';
import {
    FiInfo,
    FiArrowUpRight,
    FiMail,
    FiMessageCircle
} from 'react-icons/fi';
import '../../assets/css/LoginFooter.css';

function LoginFooter({ onSobre, onCopiarEmail }) {
    return (
        <footer className="il-footer">
            <div className="il-footer-brand">
                <strong>Imperatore</strong>
                <span className="il-footer-separator" />
                <span>Sistema de Gestão de Estabelecimentos</span>
            </div>

            <div className="il-footer-actions">
                <button data-tooltip="matheus.abib.ma@gmail.com"
                    type="button"
                    onClick={onCopiarEmail}
                    className="il-footer-link imp-social-tooltip"
                >
                    <FiMail size={16} />
                    <span>E-mail</span>
                </button>

                <a data-tooltip="(11) 97507-2008"
                    href="https://wa.me/5511975072008"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="il-footer-link imp-social-tooltip"
                >
                    <FiMessageCircle size={16} />
                    <span>Contato</span>
                </a>

                <button
                    type="button"
                    className="il-footer-about"
                    onClick={onSobre}
                    aria-haspopup="dialog"
                >
                    <FiInfo size={16} />
                    <span>Sobre o projeto</span>
                    <FiArrowUpRight size={15} />
                </button>
            </div>
        </footer>
    );
}

export default LoginFooter;


