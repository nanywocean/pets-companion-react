import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
    return (
        <footer>
            <div className="home_container footer_container">
                {/* <img src="../img/Background+Shadow (1).svg" alt="logo Pet's Companion"> */}
                <span>© 2026 Pet's Companion. Cuidado e carinho para o seu pet.</span>
                <nav className="nav_footer">
                    {/* <a href="">Sobre nós</a> */}
                    <Link to="https://www.instagram.com/petscompaniion?bqrl=MXNkMng2a2pqbWN0NA%3D%3D&utm_source=qr" target='_blank'>Contato</Link>
                </nav>
            </div>
        </footer>

    )
}