import { useEffect, useState } from 'react';
import produtoService from '../../services/produtoServices';
import './Produtos.css'
import type { Produto } from '../../types/Produto';
import { URL_API } from '../../services/api';
import Card from '../../components/card/Card';

export default function Produtos() {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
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
            <section className="home_container pagina_produtos">
                <h1>Produtos e alimentos de alta qualidade.</h1>
                <h1>Produtos e alimentos de alta qualidade.</h1>
                {carregando && <p role="status">Carregando produtos...</p>}
                {erro && <p role="alert">{erro}</p>}
                <div className="lista_produtos"></div>
                <div className="lista_produtos">
                    {produtos.map((produto) => (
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
            </section>
        </main>

    )
}