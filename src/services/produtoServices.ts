import { api } from './api';
import type { Produto, ProdutoRequest } from '../types/Produto';

const produtoService = {
    async listar(): Promise<Produto[]> {
        const resposta = await api.get<Produto[]>('/produtos');
        return resposta.data;
    },

    async buscar(id: number): Promise<Produto> {
        const resposta = await api.get<Produto>(`/produtos/${id}`);
        return resposta.data;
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

            const resposta = await api.post<Produto>('/produtos', formData);
            return resposta.data;
        }

        const resposta = await api.post<Produto>('/produtos', dados);
        return resposta.data;
    },

    async atualizar(id: number, dados: ProdutoRequest): Promise<Produto> {
        const resposta = await api.put<Produto>(`/produtos/${id}`, dados);
        return resposta.data;
    },

    async excluir(id: number): Promise<void> {
        await api.delete(`/produtos/${id}`);
    },
};

export default produtoService;