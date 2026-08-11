# Validação de Requisições (zod)

Recomenda-se usar `zod` para validação de payloads no backend. O projeto inclui um middleware simples em `server/src/middleware/validate.ts`.

## Como usar
Exemplo de uso em rota:

```ts
import { z } from 'zod';
import { validateBody } from './middleware/validate';

const schema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
});

router.post('/products', authAdminMiddleware, validateBody(schema), (req, res) => {
  // req.body já está parseado e validado
});
```

## Recomendações
- Validar `body`, `query` e `params` quando aplicável.
- Manter schemas próximos aos controllers para facilitar leitura.
- Escrever testes unitários para casos de validação.

## Observações
`zod` deve ser adicionado ao `package.json` do `server` se ainda não estiver presente:

```bash
npm install zod
```
