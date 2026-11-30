/**
 * Credenciais de administrador PUBLICADAS na documentação da Restful-Booker (não são segredo).
 * Podem ser trocadas por variável de ambiente para apontar a suíte para outra instância da API.
 */
export const ADMIN = {
  username: process.env.API_USUARIO ?? 'admin',
  password: process.env.API_SENHA ?? 'password123',
};

/** Header `Authorization: Basic`, a forma alternativa ao token documentada para PUT, PATCH e DELETE. */
export const basic = (username: string, password: string): Record<string, string> => ({
  Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`,
});

/** Cookie com o token devolvido por `POST /auth`, a forma principal de autenticação. */
export const comToken = (token: string): Record<string, string> => ({ Cookie: `token=${token}` });
