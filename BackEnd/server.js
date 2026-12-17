import express from "express";
import cors from "cors";
import "dotenv/config";
import routes from "./routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    console.log("Acessaram a rota inicial!");

    res.send("Backend do PlanoLeve funcionando!");
});

app.use(routes);

app.use((req, res) => {
    return res.status(404).json({
        erro: "Rota não encontrada"
    });
});

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
