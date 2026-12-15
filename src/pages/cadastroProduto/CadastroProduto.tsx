import { useEffect, useRef, useState, type FormEvent } from 'react';
import './CadastroProduto.css';
import type { Categoria } from '../../types/Categoria';
import type { ProdutoRequest } from '../../types/Produto';
import categoriaService from '../../services/categoriaService';
import produtoService from '../../services/produtoServices';

// Estado inicial limpo do formulário de produto
const formularioInicial: ProdutoRequest = {
    nome: '',
    descricaoCurta: '',
    descricaoLonga: '',
    precoOriginal: 0,
    preco: 0,
    avaliacao: 5,
    ativo: true,
    imagem: '',
    categoriaIds: [],
};

export default function CadastroProduto() {
    // Estados dos campos do formulário e do arquivo de imagem
    const [formulario, setFormulario] = useState<ProdutoRequest>(formularioInicial);
    const [arquivo, setArquivo] = useState<File | null>(null);

    // Lista de categorias vindas da API
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    // Estados de feedback para o usuário
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');

    // Referência para limpar o input de arquivo após o envio
    const inputImagemRef = useRef<HTMLInputElement | null>(null);

    // Busca as categorias disponíveis na API ao abrir a tela
    useEffect(() => {
        let ativo = true;

        categoriaService
            .listar()
            .then((dados) => {
                if (ativo) {
                    setCategorias(dados);
                }
            })
            .catch(() => {
                if (ativo) {
                    setErro('Não foi possível carregar as categorias da API.');
                }
            });

        // Evita atualizar o estado se o componente for desmontado antes da resposta
        return () => {
            ativo = false;
        };
    }, []);

    // Marca ou desmarca uma categoria selecionada no formulário
    function alternarCategoria(id: number) {
        setFormulario((atual) => ({
            ...atual,
            categoriaIds: atual.categoriaIds.includes(id)
                ? atual.categoriaIds.filter((categoriaId) => categoriaId !== id)
                : [...atual.categoriaIds, id],
        }));
    }

    // Envia os dados e a imagem do novo produto para a API
    async function cadastrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setMensagem('');

        // Validações mínimas antes da requisição
        if (formulario.categoriaIds.length === 0) {
            setErro('Selecione pelo menos uma categoria.');
            return;
        }

        if (!arquivo) {
            setErro('Selecione uma imagem para o produto.');
            return;
        }

        setEnviando(true);

        try {
            // Monta o payload removendo espaços extras dos textos
            const dados: ProdutoRequest = {
                ...formulario,
                nome: formulario.nome.trim(),
                descricaoCurta: formulario.descricaoCurta.trim(),
                descricaoLonga: formulario.descricaoLonga.trim(),
            };

            // Consome POST /produtos enviando os campos e o arquivo via FormData
            await produtoService.cadastrar(dados, arquivo);

            // Limpa o formulário após o cadastro bem-sucedido
            setFormulario(formularioInicial);
            setArquivo(null);
            if (inputImagemRef.current) {
                inputImagemRef.current.value = '';
            }
            setMensagem('Produto cadastrado com sucesso!');
        } catch {
            setErro('Não foi possível cadastrar o produto. Confira o login e a API.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <main className="cadastro_produto_pagina">
            <section className="home_container cadastro_produto_container">
                <div className="cadastro_produto_card">
                    {/* Cabeçalho do card seguindo a paleta azul escura do projeto */}
                    <h2>Cadastrar Produto</h2>


                    <form className="cadastro_produto_form" onSubmit={cadastrar}>
                        {/* Nome do produto */}
                        <div className="cadastro_campo">
                            <label htmlFor="nome">Nome do produto</label>
                            <input
                                id="nome"
                                type="text"
                                placeholder="Ex.: Ração Natural"
                                value={formulario.nome}
                                onChange={(e) =>
                                    setFormulario((atual) => ({ ...atual, nome: e.target.value }))
                                }
                                required
                            />
                        </div>

                        {/* Descrição curta exibida nos cards */}
                        <div className="cadastro_campo">
                            <label htmlFor="descricaoCurta">Descrição curta</label>
                            <input
                                id="descricaoCurta"
                                type="text"
                                placeholder="Resumo do produto"
                                value={formulario.descricaoCurta}
                                onChange={(e) =>
                                    setFormulario((atual) => ({
                                        ...atual,
                                        descricaoCurta: e.target.value,
                                    }))
                                }
                                required
                            />
                        </div>

                        {/* Preços lado a lado */}
                        <div className="cadastro_linha_dupla">
                            <div className="cadastro_campo">
                                <label htmlFor="preco">Preço (R$)</label>
                                <input
                                    id="preco"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    value={formulario.preco}
                                    onChange={(e) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            preco: Number(e.target.value),
                                        }))
                                    }
                                    required
                                />
                            </div>

                            <div className="cadastro_campo">
                                <label htmlFor="precoOriginal">Preço original (R$)</label>
                                <input
                                    id="precoOriginal"
                                    type="number"
                                    step="0.01"
                                    min={0}
                                    value={formulario.precoOriginal}
                                    onChange={(e) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            precoOriginal: Number(e.target.value),
                                        }))
                                    }
                                />
                            </div>
                        </div>

                        {/* Avaliação média do produto */}
                        <div className="cadastro_campo">
                            <label htmlFor="avaliacao">Avaliação (1 a 5)</label>
                            <input
                                id="avaliacao"
                                type="number"
                                min={1}
                                max={5}
                                step="0.5"
                                value={formulario.avaliacao}
                                onChange={(e) =>
                                    setFormulario((atual) => ({
                                        ...atual,
                                        avaliacao: Number(e.target.value),
                                    }))
                                }
                            />
                        </div>

                        {/* Categorias carregadas da API */}
                        <div className="cadastro_campo">
                            <span className="cadastro_rotulo">Categorias</span>
                            <div className="cadastro_categorias">
                                {categorias.map((categoria) => (
                                    <label key={categoria.id} className="cadastro_categoria_item">
                                        <input
                                            type="checkbox"
                                            checked={formulario.categoriaIds.includes(categoria.id)}
                                            onChange={() => alternarCategoria(categoria.id)}
                                        />
                                        <span>{categoria.nome}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Descrição completa */}
                        <div className="cadastro_campo">
                            <label htmlFor="descricaoLonga">Descrição detalhada</label>
                            <textarea
                                id="descricaoLonga"
                                rows={4}
                                placeholder="Detalhes, ingredientes e benefícios..."
                                value={formulario.descricaoLonga}
                                onChange={(e) =>
                                    setFormulario((atual) => ({
                                        ...atual,
                                        descricaoLonga: e.target.value,
                                    }))
                                }
                                required
                            />
                        </div>

                        {/* Upload da imagem do produto */}
                        <div className="cadastro_campo">
                            <label htmlFor="imagemProduto">Imagem do produto</label>
                            <input
                                ref={inputImagemRef}
                                id="imagemProduto"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setArquivo(e.target.files?.[0] ?? null)}
                                required
                            />
                        </div>

                        {/* Mensagens de erro ou sucesso */}
                        {erro && (
                            <p role="alert" className="cadastro_erro">
                                {erro}
                            </p>
                        )}
                        {mensagem && (
                            <p role="status" className="cadastro_sucesso">
                                {mensagem}
                            </p>
                        )}

                        {/* Botão de envio */}
                        <button type="submit" className="cadastro_botao" disabled={enviando}>
                            {enviando ? 'Cadastrando...' : 'Cadastrar produto'}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}
