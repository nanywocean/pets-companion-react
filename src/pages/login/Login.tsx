import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

import pataDireita from '../../assets/img/t 2.png'
import pataEsquerda from '../../assets/img/t 1.png'
import { useState, type FormEvent } from 'react';
import authService from '../../services/authService';

export default function Login() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [enviando, setEnviando] = useState(false);

    const navigate = useNavigate();

    async function entrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setMensagem('');
        setEnviando(true);
        try {
            await authService.logar(email, senha);
            navigate('/admProdutos');
        } catch {
            setErro('Não foi possível entrar. Confira o e-mail, a senha e a API.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="login_container">
            {/* Lado esquerdo: boas-vindas */}
            <section className="login_boasvindas">
                <Link to='/' className="voltar" aria-label="Voltar">
                    ←
                </Link>
                {/* Pata decorativa (topo direito) */}
                <div className="pata_direita">
                    <img src={pataDireita} alt="" />
                </div>
                <div className="texto_boasvindas">
                    <h1>Seja bem-vindo ao Pet´s Companion!</h1>
                    <p>Crie uma conta para iniciar ou entre com uma conta existente.</p>
                </div>
                {/* Pata decorativa (canto inferior esquerdo) */}
                <div className="pata_esquerda">
                    <img src={pataEsquerda} alt="" />
                </div>
            </section>
            {/* Lado direito: formulário */}
            <section className="login_formulario">
                <h2>Login</h2>
                <form className='form-login' onSubmit={entrar}>
                    <input
                        type="text"
                        placeholder="Nome de usuário ou e-mail"
                        value={email}
                        onChange={(evento) => setEmail(evento.target.value)}
                        required
                    />
                    <input
                        type="password"
                        name="senha"
                        placeholder="Senha"
                        value={senha}
                        onChange={(evento) => setSenha(evento.target.value)}
                        required />
                    {erro && <p role="alert" className="login_erro">{erro}</p>}
                    {mensagem && <p role="status" className="login_sucesso">{mensagem}</p>}
                    <button type="submit" disabled={enviando}>
                        {enviando ? 'Conectando...' : 'Conectar'}
                    </button>
                </form>
            </section>
        </main>

    )
}