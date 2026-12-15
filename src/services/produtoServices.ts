import { api } from './api';
import type { Produto, ProdutoRequest } from '../types/Produto';

type ProdutoApi = Partial<Produto> & { precoPorKg?: number };

function normalizarProduto(item: ProdutoApi): Produto {
    const preco = Number(item.preco ?? item.precoPorKg ?? 0);
    return {
        id: Number(item.id ?? 0),
        nome: item.nome ?? '',
        descricaoCurta: item.descricaoCurta ?? '',
        descricaoLonga: item.descricaoLonga ?? '',
        precoOriginal: item.precoOriginal != null ? Number(item.precoOriginal) : preco,
        preco,
        avaliacao: Number(item.avaliacao ?? 0),
        ativo: Boolean(item.ativo),
        imagem: item.imagem ?? '',
        categoriaIds: Array.isArray(item.categoriaIds) ? item.categoriaIds : [],
    };
}

const produtoService = {
    async listar(): Promise<Produto[]> {
        const resposta = await api.get<ProdutoApi[]>('/produtos');
        return Array.isArray(resposta.data) ? resposta.data.map(normalizarProduto) : [];
    },

    async buscar(id: number): Promise<Produto> {
        const resposta = await api.get<ProdutoApi>(`/produtos/${id}`);
        return normalizarProduto(resposta.data);
    },

    async cadastrar(dados: ProdutoRequest, arquivo?: File): Promise<Produto> {
        if (arquivo) {
            const formData = new FormData();
            formData.append('nome', dados.nome);
            formData.append('descricaoCurta', dados.descricaoCurta);
            formData.append('descricaoLonga', dados.descricaoLonga);
            formData.append('precoOriginal', String(dados.precoOriginal));
            formData.append('preco', String(dados.preco));
            formData.append('precoPorKg', String(dados.preco));
            formData.append('avaliacao', String(dados.avaliacao));
            formData.append('ativo', String(dados.ativo));
            formData.append('categoriaIds', JSON.stringify(dados.categoriaIds));
            formData.append('imagem', arquivo);

            const resposta = await api.post<ProdutoApi>('/produtos', formData);
            return normalizarProduto(resposta.data);
        }

        const resposta = await api.post<ProdutoApi>('/produtos', dados);
        return normalizarProduto(resposta.data);
    },

    async atualizar(id: number, dados: ProdutoRequest, arquivo?: File): Promise<Produto> {
        if (arquivo) {
            const formData = new FormData();
            formData.append('nome', dados.nome);
            formData.append('descricaoCurta', dados.descricaoCurta);
            formData.append('descricaoLonga', dados.descricaoLonga);
            formData.append('precoOriginal', String(dados.precoOriginal));
            formData.append('preco', String(dados.preco));
            formData.append('precoPorKg', String(dados.preco));
            formData.append('avaliacao', String(dados.avaliacao));
            formData.append('ativo', String(dados.ativo));
            formData.append('categoriaIds', JSON.stringify(dados.categoriaIds));
            formData.append('imagem', arquivo);

            const resposta = await api.put<ProdutoApi>(`/produtos/${id}`, formData);
            return normalizarProduto(resposta.data);
        }

        const resposta = await api.put<ProdutoApi>(`/produtos/${id}`, dados);
        return normalizarProduto(resposta.data);
    },

    async excluir(id: number): Promise<void> {
        await api.delete(`/produtos/${id}`);
    },
};

export default produtoService;