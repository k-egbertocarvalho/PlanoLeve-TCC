import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({ erro: "Token não informado" });
    }

    const [tipo, token] = authorization.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ erro: "Token inválido" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = Number(decoded.sub);

        next();
    } catch {
        return res.status(401).json({ erro: "Token inválido ou expirado" });
    }
}
