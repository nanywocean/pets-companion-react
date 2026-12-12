import categoriaService from '../../services/categoriaService';
import { useEffect, useState, type FormEvent } from 'react'
import './AdmProdutos.css'
import type { Produto, ProdutoRequest } from '../../types/Produto'
import produtoService from '../../services/produtoServices'
import type { Categoria } from '../../types/Categoria';



function AdmProdutos() {
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [formulario, setFormulario] = useState<ProdutoRequest>(formularioInicial); 
    // const [formulario, setFormulario] = useState<ProdutoRequest>(formulario)
    const [arquivo, setArquivo] = useState<File | null>(null);
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [excluindo, setExcluindo] = useState<Produto | null>(null);
    const [alterandoAtivo, setAlterandoAtivo] = useState<Produto | null>(null);
    const [atualizandoAtivo, setAtualizandoAtivo] = useState(false);
    const [erroAtivo, setErroAtivo] = useState("");
    const [mensagemAtivo, setMensagemAtivo] = useState("");
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (!sessionStorage.getItem('token')) return;
        Promise.all([produtoService.listar(), categoriaService.listar()])
            .then(([lista, categoriasAPI]) => {
                setProdutos(lista);
                setCategorias(categoriasAPI);
            })
            .catch(() => setErro("Não foi possível carregar os dados."))
    }, [])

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
        setEditandoId(null)
        const campoArquivo = document.getElementById('imagem') as HTMLInputElement | null
        if (campoArquivo) campoArquivo.value = '';
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro('');
        setMensagem('');

        if (formulario.categoriaIds.length === 0) {
            setErro("Selecione ao menos um categoria.")
            return;
        }
        setSalvando(true);

        try {
            const dados = {
                ...formulario, nome: formulario.nome.trim(),
                descricaoCurta: formulario.descricaoCurta.trim(),
                descricaoLonga: formulario.descricaoLonga.trim(),
                imagem: formulario.imagem.trim()
            };

            if (editandoId === null) {
                if (!arquivo) {
                    setErro("Selecione uma imagem para cadastrar o produto");
                    return;
                }
                const novo = await produtoService.cadastrar(dados, arquivo);
                setProdutos(anteriores => [...anteriores, novo]);
                setMensagem('Produto Cadastrado!');
            }
            limparFormulario();
        } catch {
            setErro("Não foi possível salvar o produto!")
        } finally {
            setSalvando(false);
        }
    }

    async function excluir() {
        if (!excluindo) return;
        try {
            await produtoService.excluir(excluindo.id);
            setProdutos(anteriores => anteriores.filter(item => item.id !== excluindo.id))
            if (editandoId === excluindo.id) limparFormulario();
            setMensagem("Produto excluído.");
            setErro('')
        } catch {
            setErro("Não foi possível exluir o produto");
        } finally {
            setExcluindo(null);
        }
    }

    async function confirmarAlteracaoAtivo() {
        if (!alterandoAtivo || atualizandoAtivo) return;
        const { id, ...dados } = alterandoAtivo;
        setAtualizandoAtivo(true);
        setErroAtivo("");
        setMensagemAtivo("");
        try {
            const atualizado = await produtoService.atualizar(id, { ...dados, ativo: !dados.ativo })
            setProdutos(anteriores => anteriores.map(item => item.id === id ? atualizado : item))
            setMensagemAtivo(`Produto ${atualizado.ativo ? 'ativado' : 'inativado'}.`)
        } catch {
            setErroAtivo("Não foi possível alterar o status do produto.")
        } finally {
            setAtualizandoAtivo(false);
            setAlterandoAtivo(null);
        }
    }

    return (
        <main className='main-admProdutos'>
            <h1 className="titulo_oculto">Página de cadastro de produtos</h1>
           <section className="lista_adm_produtos">
    <h2>Produtos Cadastrados</h2>
    {erroAtivo && <p role="alert">{erroAtivo}</p>}
    {mensagemAtivo && <p role="status">{mensagemAtivo}</p>}

    {produtos.map((produto) => (
        <div key={produto.id}>
            <span>{produto.nome} ({produto.ativo ? 'Ativo' : 'Inativo'})</span>
            <button type="button" onClick={() => setAlterandoAtivo(produto)}>
                {produto.ativo ? 'Inativar' : 'Ativar'}
            </button>
            <button type="button" onClick={() => setExcluindo(produto)}>
                Excluir
            </button>
        </div>
    ))}

    {alterandoAtivo && (
        <div>
            <p>Confirmar alteração de status de "{alterandoAtivo.nome}"?</p>
            <button type="button" onClick={confirmarAlteracaoAtivo} disabled={atualizandoAtivo}>
                Confirmar
            </button>
            <button type="button" onClick={() => setAlterandoAtivo(null)}>
                Cancelar
            </button>
        </div>
    )}

    {excluindo && (
        <div>
            <p>Deseja excluir "{excluindo.nome}"?</p>
            <button type="button" onClick={excluir}>Confirmar exclusão</button>
            <button type="button" onClick={() => setExcluindo(null)}>Cancelar</button>
        </div>
    )}
</section>
        </main>

    )
}

export default AdmProdutos