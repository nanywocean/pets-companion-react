import './detProdutos.css'
import logo from '../../assets/img/Background+Shadow (1) copy.svg'
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { Produto } from '../../types/Produto';
import produtoService from '../../services/produtoServices';
import { URL_API } from '../../services/api';

export default function DetProdutos() {
    const { id } = useParams();
    const produtoId = Number(id);
    const [produto, setProduto] = useState<Produto | null>(null);
    const [erro, setErro] = useState('');

    useEffect(() => {
        if (!Number.isInteger(produtoId) || produtoId < 1) return;
        let ativo = true;

        produtoService.buscar(produtoId)
            .then((item) => {
                if (ativo) setProduto(item);
            })
            .catch(() => {
                if (ativo) setErro('Produto não encontrado ou API indisponível.');
            });

        return () => {
            ativo = false;
        };
    }, [produtoId]);

    if (!Number.isInteger(produtoId) || produtoId < 1) {
        return (
            <main className="container">
                <p>Produto inválido.</p>
            </main>
        );
    }

    if (!produto) {
        return (
            <main className="container">
                <p role="status">{erro || 'Carregando produto...'}</p>
            </main>
        );
    }

    const precoFormatado = produto.preco.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    const parcelado = produto.preco / 3

    const precoParcelado = produto.preco != null
        ? parcelado.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })
        : null;

    return (
        <main>
            <header className="header">
                <div className="container_header">
                    <div className="logo">
                        <img src={logo} alt="logo" />
                        <strong>Pet's Companion</strong>
                    </div>
                    <nav className="nav">
                        <Link to='/produtos' className="nav-link active">
                            Produtos
                        </Link>
                    </nav>
                </div>
            </header>
            <h1 className="titulo_oculto">
                Página do produto {produto.nome}
            </h1>
            {/* PRODUTO */}
            <section className="produto_container produto">
                <img
                    className="produto_imagem"
                    src={`${URL_API}${produto.imagem}`}
                    alt={produto.nome}
                />
                <div className="produto_info">
                    <h2>{produto.nome}</h2>
                    <div className="produto_estrelas">
                        <span className="estrelas">
                            {'★'.repeat(Math.min(5, Math.max(0, Math.round(produto.avaliacao || 0))))}
                        </span>
                    </div>
                    <p className="produto_preco">{precoFormatado}</p>
                    <p className="produto_parcelas">
                        ou 3x de <strong>{precoParcelado}</strong>
                    </p>
                    <p className="produto_descricao">
                        {produto.descricaoLonga}
                    </p>
                    <a href="" className="botao_carrinho">
                        adicionar ao carrinho
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                            <path d="M24 48C10.7 48 0 58.7 0 72C0 85.3 10.7 96 24 96L69.3 96C73.2 96 76.5 98.8 77.2 102.6L129.3 388.9C135.5 423.1 165.3 448 200.1 448L456 448C469.3 448 480 437.3 480 424C480 410.7 469.3 400 456 400L200.1 400C188.5 400 178.6 391.7 176.5 380.3L171.4 352L475 352C505.8 352 532.2 330.1 537.9 299.8L568.9 133.9C572.6 114.2 557.5 96 537.4 96L124.7 96L124.3 94C119.5 67.4 96.3 48 69.3 48L24 48zM208 496C181.5 496 160 517.5 160 544C160 570.5 181.5 592 208 592C234.5 592 256 570.5 256 544C256 517.5 234.5 496 208 496zM432 496C405.5 496 384 517.5 384 544C384 570.5 405.5 592 432 592C458.5 592 480 570.5 480 544C480 517.5 458.5 496 432 496z" />
                        </svg>
                    </a>
                </div>
            </section>
        </main>

    )
}