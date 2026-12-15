import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './AdmProdutos.css';
import type { Produto, ProdutoRequest } from '../../types/Produto';
import type { Categoria } from '../../types/Categoria';
import produtoService from '../../services/produtoServices';
import categoriaService from '../../services/categoriaService';
import { URL_API } from '../../services/api';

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

function AdmProdutos() {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [formulario, setFormulario] = useState<ProdutoRequest>(formularioInicial);
    const [arquivo, setArquivo] = useState<File | null>(null);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [excluindo, setExcluindo] = useState<Produto | null>(null);
    const [excluindoEmAndamento, setExcluindoEmAndamento] = useState(false);
    const [alterandoAtivo, setAlterandoAtivo] = useState<Produto | null>(null);
    const [atualizandoAtivo, setAtualizandoAtivo] = useState(false);
    const [erroLista, setErroLista] = useState('');
    const [mensagemLista, setMensagemLista] = useState('');
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [salvando, setSalvando] = useState(false);
    const formularioRef = useRef<HTMLDivElement | null>(null);

    function mensagemErroRequisicao(falha: unknown, padrao: string) {
        if (axios.isAxiosError(falha) && falha.response?.status === 401) {
            return 'Sua sessão expirou ou você não está autenticado. Faça login novamente.';
        }
        return padrao;
    }

    useEffect(() => {
        if (!sessionStorage.getItem('token')) return;
        Promise.all([produtoService.listar(), categoriaService.listar()])
            .then(([lista, categoriasAPI]) => {
                setProdutos(lista);
                setCategorias(categoriasAPI);
            })
            .catch(() => setErro('Não foi possível carregar os dados.'));
    }, []);

    const urlArquivo = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : ''), [arquivo]);

    useEffect(() => {
        if (!urlArquivo) return;
        return () => URL.revokeObjectURL(urlArquivo);
    }, [urlArquivo]);

    const previaImagem = urlArquivo || (formulario.imagem ? `${URL_API}${formulario.imagem}` : '');

    function alterarCategoria(id: number) {
        setFormulario((atual) => ({
            ...atual,
            categoriaIds: atual.categoriaIds.includes(id)
                ? atual.categoriaIds.filter((valor) => valor !== id)
                : [...atual.categoriaIds, id],
        }));
    }

    function limparFormulario() {
        setFormulario(formularioInicial);
        setArquivo(null);
        setEditandoId(null);
        const campoArquivo = document.getElementById('imagem') as HTMLInputElement | null;
        if (campoArquivo) campoArquivo.value = '';
    }

    function iniciarEdicao(produto: Produto) {
        const { id, ...dados } = produto;
        setEditandoId(id);
        setFormulario(dados);
        setArquivo(null);
        setAlterandoAtivo(null);
        setExcluindo(null);
        setErro('');
        setMensagem('');
        formularioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setMensagem('');

        if (formulario.categoriaIds.length === 0) {
            setErro('Selecione ao menos uma categoria.');
            return;
        }
        setSalvando(true);

        try {
            const dados: ProdutoRequest = {
                ...formulario,
                nome: formulario.nome.trim(),
                descricaoCurta: formulario.descricaoCurta.trim(),
                descricaoLonga: formulario.descricaoLonga.trim(),
                imagem: formulario.imagem.trim(),
            };

            if (editandoId === null) {
                if (!arquivo) {
                    setErro('Selecione uma imagem para cadastrar o produto.');
                    return;
                }
                const novo = await produtoService.cadastrar(dados, arquivo);
                setProdutos((anteriores) => [...anteriores, novo]);
                setMensagem('Produto cadastrado!');
            } else {
                const atualizado = await produtoService.atualizar(editandoId, dados, arquivo ?? undefined);
                setProdutos((anteriores) =>
                    anteriores.map((item) => (item.id === editandoId ? atualizado : item))
                );
                setMensagem('Produto atualizado!');
            }
            limparFormulario();
        } catch (falha) {
            setErro(mensagemErroRequisicao(falha, 'Não foi possível salvar o produto!'));
        } finally {
            setSalvando(false);
        }
    }

    async function excluir() {
        if (!excluindo || excluindoEmAndamento) return;
        setExcluindoEmAndamento(true);
        setErroLista('');
        setMensagemLista('');
        try {
            await produtoService.excluir(excluindo.id);
            setProdutos((anteriores) => anteriores.filter((item) => item.id !== excluindo.id));
            if (editandoId === excluindo.id) limparFormulario();
            setMensagemLista('Produto excluído com sucesso.');
        } catch (falha) {
            setErroLista(mensagemErroRequisicao(falha, 'Não foi possível excluir o produto.'));
        } finally {
            setExcluindoEmAndamento(false);
            setExcluindo(null);
        }
    }

    async function confirmarAlteracaoAtivo() {
        if (!alterandoAtivo || atualizandoAtivo) return;
        const { id, ...dados } = alterandoAtivo;
        setAtualizandoAtivo(true);
        setErroLista('');
        setMensagemLista('');
        try {
            const atualizado = await produtoService.atualizar(id, { ...dados, ativo: !dados.ativo });
            setProdutos((anteriores) =>
                anteriores.map((item) => (item.id === id ? atualizado : item))
            );
            setMensagemLista(`Produto ${atualizado.ativo ? 'ativado' : 'inativado'} com sucesso.`);
        } catch (falha) {
            setErroLista(mensagemErroRequisicao(falha, 'Não foi possível alterar o status do produto.'));
        } finally {
            setAtualizandoAtivo(false);
            setAlterandoAtivo(null);
        }
    }

    const quantidadeEstrelas = Math.min(5, Math.max(0, Math.round(formulario.avaliacao || 0)));

    return (
        <main className="main-admProdutos">
            <h1 className="titulo_oculto">Página de cadastro de produtos</h1>
            <section className="cadastro_container">
                {/* CAMINHO DE NAVEGAÇÃO */}
                <nav className="cadastro_caminho">
                    <Link to="/">Início</Link> / <span>Administração</span> / <span>Cadastro</span>
                </nav>
                <div ref={formularioRef} className="cadastro_card">
                    <div className="cadastro_cabecalho">
                        <h2>{editandoId === null ? 'Cadastrar Novo Produto' : 'Editar Produto'}</h2>
                    </div>
                    <form className="cadastro_form" onSubmit={salvar}>
                        {/* COLUNA DA IMAGEM */}
                        <div className="coluna_imagem">
                            <span className="rotulo"></span>
                            <label htmlFor="imagem" className="caixa_imagem">
                                {previaImagem ? (
                                    <img
                                        id="previa"
                                        src={previaImagem}
                                        alt="Prévia da imagem do produto"
                                    />
                                ) : (
                                    <svg
                                        id="icone_camera"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 640 640"
                                    >
                                        <path d="M213.1 128.8L202.7 160L128 160C92.7 160 64 188.7 64 224L64 480C64 515.3 92.7 544 128 544L512 544C547.3 544 576 515.3 576 480L576 224C576 188.7 547.3 160 512 160L437.3 160L426.9 128.8C420.4 109.2 402.1 96 381.4 96L258.6 96C237.9 96 219.6 109.2 213.2 128.8zM320 256C373 256 416 299 416 352C416 405 373 448 320 448C267 448 224 405 224 352C224 299 267 256 320 256z" />
                                    </svg>
                                )}
                            </label>
                            <input
                                type="file"
                                id="imagem"
                                name="imagem"
                                accept="image/*"
                                onChange={(evento) => setArquivo(evento.target.files?.[0] ?? null)}
                                hidden
                            />
                            <label htmlFor="imagem" className="texto_imagem">
                                {arquivo ? arquivo.name : 'Adicionar imagem'}
                            </label>
                        </div>
                        {/* COLUNA DOS CAMPOS */}
                        <div className="coluna_campos">
                            <div className="campo">
                                <label htmlFor="nome">Nome do Produto</label>
                                <input
                                    type="text"
                                    id="nome"
                                    name="nome"
                                    placeholder="Ração Natural..."
                                    value={formulario.nome}
                                    onChange={(evento) =>
                                        setFormulario((atual) => ({ ...atual, nome: evento.target.value }))
                                    }
                                    required
                                />
                            </div>
                            <div className="campo">
                                <label htmlFor="descricaoCurta">Descrição Curta</label>
                                <input
                                    type="text"
                                    id="descricaoCurta"
                                    name="descricaoCurta"
                                    placeholder="Resumo exibido no card do produto..."
                                    value={formulario.descricaoCurta}
                                    onChange={(evento) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            descricaoCurta: evento.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <div className="campo">
                                <label htmlFor="preco">Preço (R$)</label>
                                <input
                                    type="number"
                                    id="preco"
                                    name="preco"
                                    placeholder="0,00"
                                    step="0.01"
                                    min={0}
                                    value={formulario.preco}
                                    onChange={(evento) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            preco: Number(evento.target.value),
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <div className="campo">
                                <label htmlFor="precoOriginal">Preço Original (R$)</label>
                                <input
                                    type="number"
                                    id="precoOriginal"
                                    name="precoOriginal"
                                    placeholder="0,00"
                                    step="0.01"
                                    min={0}
                                    value={formulario.precoOriginal}
                                    onChange={(evento) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            precoOriginal: Number(evento.target.value),
                                        }))
                                    }
                                />
                            </div>
                            <div className="campo">
                                <span className="rotulo">Categorias</span>
                                <div className="lista_categorias">
                                    {categorias.map((categoria) => (
                                        <label key={categoria.id} className="categoria_opcao">
                                            <input
                                                type="checkbox"
                                                checked={formulario.categoriaIds.includes(categoria.id)}
                                                onChange={() => alterarCategoria(categoria.id)}
                                            />
                                            <span>{categoria.nome}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="campo">
                                <label htmlFor="descricao">Descrição Detalhada</label>
                                <textarea
                                    id="descricao"
                                    name="descricao"
                                    rows={8}
                                    placeholder="Ingredientes selecionados: ...&#10;Alta digestibilidade: ...&#10;Rico em Ômega 3 e 6: ...&#10;Sem corantes: ..."
                                    value={formulario.descricaoLonga}
                                    onChange={(evento) =>
                                        setFormulario((atual) => ({
                                            ...atual,
                                            descricaoLonga: evento.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>
                            <div className="avaliacao">
                                <span className="estrelas">{'★'.repeat(quantidadeEstrelas)}</span>
                                <div className="avaliacao_linha">
                                    <label htmlFor="avaliacao">
                                        Atribuir Avaliação Média (Opcional)
                                    </label>
                                    <input
                                        type="number"
                                        id="avaliacao"
                                        name="avaliacao"
                                        placeholder="5"
                                        min={0}
                                        max={5}
                                        step="0.5"
                                        value={formulario.avaliacao}
                                        onChange={(evento) =>
                                            setFormulario((atual) => ({
                                                ...atual,
                                                avaliacao: Number(evento.target.value),
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            {erro && (
                                <p role="alert" className="mensagem_erro">
                                    {erro}
                                </p>
                            )}
                            {mensagem && (
                                <p role="status" className="mensagem_sucesso">
                                    {mensagem}
                                </p>
                            )}

                            <div className="acoes_formulario">
                                <button type="submit" className="botao_salvar" disabled={salvando}>
                                    {salvando
                                        ? 'Salvando...'
                                        : editandoId === null
                                            ? 'salvar cadastro'
                                            : 'atualizar produto'}
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                                        <path d="M128 128L128 512L512 512L512 237.3L402.7 128L128 128zM96 128C96 110.3 110.3 96 128 96L402.7 96C411.2 96 419.3 99.4 425.3 105.4L534.6 214.7C540.6 220.7 544 228.8 544 237.3L544 512C544 529.7 529.7 544 512 544L128 544C110.3 544 96 529.7 96 512L96 128zM192 128L192 224L384 224L384 128L192 128zM320 288C364.2 288 400 323.8 400 368C400 412.2 364.2 448 320 448C275.8 448 240 412.2 240 368C240 323.8 275.8 288 320 288zM320 320C293.5 320 272 341.5 272 368C272 394.5 293.5 416 320 416C346.5 416 368 394.5 368 368C368 341.5 346.5 320 320 320z" />
                                    </svg>
                                </button>
                                {editandoId !== null && (
                                    <button
                                        type="button"
                                        className="botao_secundario"
                                        onClick={limparFormulario}
                                    >
                                        Cancelar edição
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                </div>

                {/* LISTA DE PRODUTOS CADASTRADOS */}
                <div className="lista_adm_card">
                    <h3>Produtos Cadastrados</h3>
                    {erroLista && (
                        <p role="alert" className="mensagem_erro">
                            {erroLista}
                        </p>
                    )}
                    {mensagemLista && (
                        <p role="status" className="mensagem_sucesso">
                            {mensagemLista}
                        </p>
                    )}
                    {alterandoAtivo && (
                        <div
                            className="modal_overlay"
                            onClick={() => !atualizandoAtivo && setAlterandoAtivo(null)}
                        >
                            <div
                                className="confirmacao_box"
                                role="dialog"
                                aria-modal="true"
                                onClick={(evento) => evento.stopPropagation()}
                            >
                                <p>
                                    Deseja {alterandoAtivo.ativo ? 'inativar' : 'ativar'} o produto{' '}
                                    <strong>{alterandoAtivo.nome}</strong>?
                                </p>
                                <div className="confirmacao_acoes">
                                    <button
                                        type="button"
                                        className="botao_primario"
                                        onClick={confirmarAlteracaoAtivo}
                                        disabled={atualizandoAtivo}
                                    >
                                        {atualizandoAtivo ? 'Atualizando...' : 'Confirmar'}
                                    </button>
                                    <button
                                        type="button"
                                        className="botao_secundario"
                                        onClick={() => setAlterandoAtivo(null)}
                                        disabled={atualizandoAtivo}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {excluindo && (
                        <div
                            className="modal_overlay"
                            onClick={() => !excluindoEmAndamento && setExcluindo(null)}
                        >
                            <div
                                className="confirmacao_box"
                                role="dialog"
                                aria-modal="true"
                                onClick={(evento) => evento.stopPropagation()}
                            >
                                <p>
                                    Tem certeza que deseja excluir o produto{' '}
                                    <strong>{excluindo.nome}</strong>?
                                </p>
                                <div className="confirmacao_acoes">
                                    <button
                                        type="button"
                                        className="botao_perigo"
                                        onClick={excluir}
                                        disabled={excluindoEmAndamento}
                                    >
                                        {excluindoEmAndamento ? 'Excluindo...' : 'Confirmar exclusão'}
                                    </button>
                                    <button
                                        type="button"
                                        className="botao_secundario"
                                        onClick={() => setExcluindo(null)}
                                        disabled={excluindoEmAndamento}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {produtos.length === 0 ? (
                        <p className="sem_produtos">Nenhum produto carregado.</p>
                    ) : (
                        <ul className="lista_adm_produtos">
                            {produtos.map((produto) => (
                                <li
                                    key={produto.id}
                                    className={`item_adm_produto ${editandoId === produto.id ? 'em_edicao' : ''}`}
                                >
                                    <img
                                        src={`${URL_API}${produto.imagem}`}
                                        alt={produto.nome}
                                        className="miniatura_adm"
                                    />
                                    <div className="info_adm_produto">
                                        <strong>{produto.nome}</strong>
                                        <span>
                                            {(produto.preco ?? 0).toLocaleString('pt-BR', {
                                                style: 'currency',
                                                currency: 'BRL',
                                            })}{' '}
                                            • {produto.ativo ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </div>
                                    <div className="botoes_adm_produto">
                                        <button
                                            type="button"
                                            className="botao_secundario"
                                            onClick={() => iniciarEdicao(produto)}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            className="botao_secundario"
                                            onClick={() => {
                                                setExcluindo(null);
                                                setAlterandoAtivo(produto);
                                            }}
                                        >
                                            {produto.ativo ? 'Inativar' : 'Ativar'}
                                        </button>
                                        <button
                                            type="button"
                                            className="botao_perigo"
                                            onClick={() => {
                                                setAlterandoAtivo(null);
                                                setExcluindo(produto);
                                            }}
                                        >
                                            Excluir
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </main>
    );
}

export default AdmProdutos;
