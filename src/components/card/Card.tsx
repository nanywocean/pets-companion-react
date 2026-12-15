import { Link } from 'react-router-dom';
import './Card.css';

type CardProps = {
    id: number;
    imagem: string;
    nome: string;
    descricao: string;
    preco: number;
    precoOriginal: number;
    avaliacao: number;
};

export default function Card({
    id,
    imagem,
    nome,
    descricao,
    preco,
    precoOriginal,
    avaliacao
}: CardProps) {
    const precoFormatado = (preco ?? 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    const precoOriginalFormatado = precoOriginal != null
        ? precoOriginal.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })
        : null;
    return (


        <div className="card_produto">
            <img
                src={imagem}
                alt={nome}
            />

            <span className="estrelas">{'★'.repeat(Math.min(5, Math.max(0, Math.round(avaliacao || 0))))}</span>

            <h3>{nome}</h3>
            <p>{descricao}</p>
            <small className="preco_antigo">{precoOriginalFormatado}</small>
            <span className="preco">{precoFormatado}</span>
            <Link to={`/detalhesProduto/${id}`}>Comprar</Link>
        </div>
    );
}