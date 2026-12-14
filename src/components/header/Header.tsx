import { Link } from "react-router-dom";
import logo from "../../assets/img/Background+Shadow (1) copy.svg";
import './Header.css';

export default function Header() {
    return (
        <header className="home_cabecalho">
            <div className="home_container cabecalho_container">
                <input type="search" className="busca" placeholder="Buscar produtos..." />
                <nav className="nav_cabecalho">
                    <Link to="/">Início</Link>
                    <Link to="/produtos">Produtos</Link>
                    <Link to="https://www.instagram.com/petscompaniion?bqrl=MXNkMng2a2pqbWN0NA%3D%3D&utm_source=qr" target="_blank">Contato</Link>
                </nav>
                <Link to='/Login'><img src={logo} alt="logo Pet's Companion" /></Link>
            </div>
        </header>
    );
}