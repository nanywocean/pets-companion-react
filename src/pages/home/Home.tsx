import './Home.css'

import cachorroBanho from '../../assets/img/banho2.0.jpeg'
import gatoBanho from '../../assets/img/screen 67.png'
import produtoService from '../../services/produtoServices';
import { useEffect, useState } from 'react';
import type { Produto } from '../../types/Produto';
import { URL_API } from '../../services/api';
import Card from '../../components/card/Card';
import { Link } from 'react-router-dom';
import { Carrot, StarCheck, TruckElectric, UserRoundCheck } from 'lucide-react';

export default function Home() {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mostrarGato, setMostrarGato] = useState(false);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setMostrarGato((atual) => !atual);
        }, 4000);

        return () => clearInterval(intervalo);
    }, []);

    useEffect(() => {

        let ativo = true;

        produtoService.listar()
            .then((dados) => {
                if (ativo) {
                    console.log(dados)
                    setProdutos(dados.filter((produto) => produto.ativo));
                }
            })
            .catch(() => {
                if (ativo) {
                    setErro('Não foi possível carregar os produtos.');
                }
            })
            .finally(() => {
                if (ativo) {
                    setCarregando(false);
                }
            });

        return () => {
            ativo = false;
        };
    }, []);

    return (
        <main>
            <h1>Página inicial Pet's Companion</h1>
            <section className="home_banner">
                <div className="home_container banner_container">
                    <div className="box_texto_banner">
                        <h2>
                            Cuidado premium, carinho infinito e tudo o que seu pet ama em um só
                            lugar.
                        </h2>
                    </div>
                    <div className="box_img_banner">
                        <img
                            src={cachorroBanho}
                            alt="atendentes com cachorro"
                            className={!mostrarGato ? 'ativa' : ''}
                        />
                        <img
                            src={gatoBanho}
                            alt="gato no banho e tosa"
                            className={mostrarGato ? 'ativa' : ''}
                        />
                    </div>
                </div>
            </section>
            <section className="home_curiosidades">
                <h2>Tudo que seu pet precisa está aqui</h2>
                <div className="box_beneficios">
                    <div className='card_beneficios'>
                        <TruckElectric className='icon_lucide' />
                        <div>

                            <h3>  Entrega rápida</h3>
                            <p>Receba em casa com agilidade.</p>
                        </div>
                    </div>
                    <div className='card_beneficios'>
                        <StarCheck className='icon_lucide' />
                        <div>
                            <h3>Qualidade premium</h3>
                            <p>Produtos selecionados.</p>
                        </div>
                    </div>
                    <div className='card_beneficios'>
                        <Carrot className='icon_lucide' />
                        <div>
                            <h3>Cosméticos orgânicos</h3>
                            <p>Fórmulas suaves para o pet.</p>
                        </div>
                    </div>
                    <div className='card_beneficios'>
                        <UserRoundCheck className='icon_lucide' />
                        <div>
                            <h3>4,9 / 5,0</h3>
                            <p>Avaliação dos clientes.</p>
                        </div>
                    </div>
                </div>

            </section>
            <section className="home_container home_produtos">
                <h2>Produtos Selecionados para o Bem-Estar do Seu Pet</h2>
                {carregando && <p>Carregando produtos...</p>}
                {erro && <p role="alert">{erro}</p>}
                <div className="container_produtos">
                    {produtos.slice(0, 3).map((produto) => (
                        <Card
                            id={produto.id}
                            key={produto.id}
                            imagem={`${URL_API}${produto.imagem}`}
                            nome={produto.nome}
                            descricao={produto.descricaoCurta}
                            preco={produto.preco}
                            precoOriginal={produto.precoOriginal}
                            avaliacao={produto.avaliacao}
                        />
                    ))}
                </div>
                <Link to='/produtos' className="link_todos">
                    Ver todos os produtos
                </Link>
            </section>
        </main>

    )
}