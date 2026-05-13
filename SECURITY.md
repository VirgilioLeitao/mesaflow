# Modelo de Segurança do MesaFlow

Esta versão é apenas uma demo frontend. As regras atuais ajudam a demonstrar o produto, mas a segurança real precisa ser aplicada no backend.

## Dados importantes

- Restaurantes e respetivas mesas.
- Pedidos, itens, preços, impostos e contas.
- Funcionários, funções e permissões.
- Histórico de cozinha e fecho de conta.
- Auditoria de ações sensíveis.

## Limites de confiança

- Browser para API.
- Utilizador autenticado para sessão.
- Restaurante para restaurante.
- Empregado, cozinha, gerente e administrador.
- Aplicação para gateway de pagamentos.

## Controlos obrigatórios no backend

- Autenticação server-side com sessões seguras.
- Cookies `HttpOnly`, `Secure` e `SameSite`.
- Rotação/expiração de sessão.
- RBAC em todas as rotas da API.
- Isolamento por restaurante/tenant em todas as queries.
- Nunca confiar no preço, total, IVA, desconto, função ou restaurante vindos do cliente.
- Validação de inputs com schemas no servidor.
- Queries parametrizadas ou ORM seguro.
- Hash forte para passwords/PINs.
- Rate limit em login e ações sensíveis.
- Auditoria real para login, falhas de login, edição de pedidos, descontos, fecho de conta, reembolsos e bloqueios de permissão.
- Segredos fora do repositório.
- CSP, HSTS, CORS restrito e proteção CSRF quando forem usadas sessões por cookie.
- Webhooks de pagamento com validação de assinatura.

## Notas da demo

- Os PINs de demo não são autenticação real.
- As permissões no `src/App.jsx` são apenas proteção de interface.
- Os dados estão em memória e reiniciam ao atualizar a página.
- A demo não guarda dados pessoais nem pagamentos.
- Não há `dangerouslySetInnerHTML` nem renderização direta de HTML vindo do utilizador.
