import { Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/footer/Footer";
import Header from "./components/header/Header";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Produtos from "./pages/produtos/Produtos";
import DetProdutos from "./pages/detProdutos/detProdutos";
import AdmProdutos from "./pages/admProdutos/AdmProdutos";
import CadastroProduto from "./pages/cadastroProduto/CadastroProduto";

export default function App() {
    const { pathname } = useLocation();
    const rotaAtual = pathname.toLowerCase().replace(/\/+$/, "");
    const esconderFooter = rotaAtual === "/login";

    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/produtos" element={<Produtos />} />
                <Route path="/detalhesProduto/:id" element={<DetProdutos />} />
                <Route path="/admProdutos" element={<AdmProdutos />} />
                <Route path="/cadastroProduto" element={<CadastroProduto />} />
            </Routes>
            {!esconderFooter && <Footer />}
        </>
    );
}