# Prospecção MT/AT – Transformadores e Subestações

Sistema web de prospecção B2B para fornecimento, montagem, instalação, testes e comissionamento de
transformadores (linha Romagnole), subestações abrigadas e blindadas e reguladores de tensão, com
foco inicial no Estado do Pará (mineração, metalurgia, óleo e gás, frigoríficos, agronegócio,
data centers, obras públicas e EPCistas).

## Funcionalidades

| Tela | O que faz |
|---|---|
| **Painel** | Indicadores, classes A/B/C, metas do mês, contas prioritárias, funil e contas por segmento |
| **Contas-alvo** | Base de prospecção com todas as colunas da planilha, filtros, busca e exportação CSV (Excel) |
| **Ficha da conta** | Dados, necessidades, qualificação por pontos (5/4/3/2/1), contatos técnico e de compras, histórico, tarefas e links de pesquisa (Google e LinkedIn) |
| **Funil** | Kanban arrastável: Prospect → Qualificado → Reunião técnica → Proposta → Negociação → Ganho/Perdido |
| **Agenda** | Ações atrasadas, de hoje e da semana; registrar interações; cadência automática (dias 1, 3, 7, 14, 30 e 90) |
| **Pesquisa** | Buscas prontas de expansões e projetos no Pará, PNCP por palavra-chave, decisores no LinkedIn, sinais de necessidade |
| **Portais** | Portais de fornecedores (Vale, Petrobras/Petronect, Alcoa, MRN, Hydro) e de licitações, com situação do cadastro |
| **Abordagem** | Modelos de e-mail, LinkedIn, ligação e WhatsApp preenchidos com a conta/contato; copiar, abrir no e-mail ou WhatsApp; perguntas de diagnóstico |
| **Rotina semanal** | Checklist de segunda a sexta, que recomeça a cada semana |
| **Kit comercial** | Checklist do material comercial |
| **Configurações** | Perfil (usado nos modelos), metas mensais, backup/restauração JSON e exportação CSV |

### Regras de qualificação

- Pontos: projeto/licitação anunciado (5), expansão confirmada (4), contato técnico (3), empresa cadastrando fornecedores (2), compatibilidade (1). Priorize **≥ 7 pontos**.
- Classe **A**: projeto ou expansão + contato técnico + prazo da próxima ação definido. **B**: contato técnico sem projeto confirmado. **C**: só compatibilidade.

### Lista inicial

O sistema vem com 32 contas-alvo no Pará (Alcoa, MRN, Vale, Hydro, Petrobras, JBS, Cargill, Equatorial etc.)
marcadas como **"a verificar"**: confirme unidade, município, projetos e contatos antes de abordar.
Os endereços dos portais também devem ser conferidos e podem ser editados na tela Portais.

## Dados

Os dados ficam salvos no navegador (localStorage) de quem usa. Use **Configurações → Baixar backup**
regularmente e **Importar backup** para levar os dados a outro computador.

## Desenvolvimento

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Publicação na Vercel

1. Em vercel.com, clique em **Add New → Project** e importe este repositório do GitHub.
2. A Vercel detecta Vite automaticamente (build `npm run build`, saída `dist`). Clique em **Deploy**.
3. Cada `git push` na branch principal publica uma nova versão.
