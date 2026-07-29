# Workflow n8n

O workflow real nao foi incluido porque o export original do n8n nao foi fornecido nesta conversa.

## Onde colocar o workflow real

1. Abra o n8n.
2. Entre no workflow **Autod Finance AI**.
3. Clique no menu do workflow.
4. Use **Download** ou **Export**.
5. Salve o arquivo nesta pasta com o nome:

```text
workflow/autod-finance-ai.json
```

## Importante

Antes de commitar, abra o JSON exportado e confirme que nao ha:

- API keys;
- tokens;
- client secrets;
- headers com `Authorization`;
- senhas;
- credenciais embutidas.

O arquivo `.gitignore` deste repositorio ignora `workflow/autod-finance-ai.json` por seguranca. Se voce quiser publicar o workflow real, revise cuidadosamente antes e remova qualquer dado sensivel.

## Modelo de Referencia

O arquivo `autod-finance-ai.example.json` e apenas um placeholder documentado. Ele nao e o workflow real.
