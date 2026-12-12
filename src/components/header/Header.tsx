import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/img/Background+Shadow (1) copy.svg";
import './Header.css';

export default function Header() {
    const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 768px)').matches);
    const [menuAberto, setMenuAberto] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 768px)');
        const atualizarTamanho = (evento: MediaQueryListEvent) => {
            setIsMobile(evento.matches);
            if (!evento.matches) {
                setMenuAberto(false);
            }
        };

        mediaQuery.addEventListener('change', atualizarTamanho);
        return () => mediaQuery.removeEventListener('change', atualizarTamanho);
    }, []);

    return (
        <header className="home_cabecalho">
            <div className="home_container cabecalho_container">
                <input type="search" className="busca" placeholder="Buscar produtos..." />

                {isMobile && menuAberto && (
                    <div
                        className="menu_overlay"
                        aria-hidden="true"
                        onClick={() => setMenuAberto(false)}
                    />
                )}

                <nav className={`nav_cabecalho ${menuAberto ? 'ativo' : ''}`}>
                    <Link to="/" onClick={() => setMenuAberto(false)}>Início</Link>
                    <Link to="/produtos" onClick={() => setMenuAberto(false)}>Produtos</Link>
                    <Link
                        to="https://www.instagram.com/petscompaniion?bqrl=MXNkMng2a2pqbWN0NA%3D%3D&utm_source=qr"
                        target="_blank"
                        onClick={() => setMenuAberto(false)}
                    >
                        Contato
                    </Link>
                    {isMobile && menuAberto && (
                        <Link to="/Login" onClick={() => setMenuAberto(false)}>Login</Link>
                    )}
                </nav>

                {isMobile ? (
                    <button
                        type="button"
                        className={`btn_hamburguer ${menuAberto ? 'aberto' : ''}`}
                        aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
                        aria-expanded={menuAberto}
                        onClick={() => setMenuAberto((aberto) => !aberto)}
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                ) : (
                    <Link to='/Login'>
                        <img src={logo} alt="logo Pet's Companion" />
                    </Link>
                )}

            </div>
        </header>

    );
}