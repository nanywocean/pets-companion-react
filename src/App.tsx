import { Route, Routes } from "react-router-dom";
import Footer from "./components/footer/Footer";
import Header from "./components/header/Header";
import Home from "./pages/home/Home";
import Login from "./pages/login/Login";
import Produtos from "./pages/produtos/Produtos";
import DetProdutos from "./pages/detProdutos/detProdutos";
import AdmProdutos from "./pages/admProdutos/AdmProdutos";

export default function App() {
    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<Home/>}/>
                <Route path="/login" element={<Login/>}/>
                <Route path="/produtos" element={<Produtos/>}/>
                <Route path="/detalhesProduto/:id" element={<DetProdutos/>}/>
                <Route path="/admProdutos" element={<AdmProdutos/>}/>
            </Routes>
            <Footer />
        </>
    );
}

