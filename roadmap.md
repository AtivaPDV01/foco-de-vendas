# Roadmap

## Correções de segurança selecionadas
- [x] Impedir privilégios automáticos no cadastro e restringir consultas de papéis ao próprio usuário
- [x] Fotos com endereços versionados e descarte ao substituir/remover; testes e tela verificados
- [x] Atualizar somente os achados selecionados: 3 grupos corrigidos e 2 públicos intencionais desconsiderados
- [ ] Confirmar com o dono o grupo sobre desempenho público por produto; aguarda aprovação para desconsiderar sem esconder o recurso

## Aline Franciele no ranking geral
- [x] Somar as três lojas em uma única linha somente no ranking geral de vendedores
- [x] Exibir a observação pequena "Vendas de Itupeva, Eloy e Jacaré somadas"
- [x] Manter Letícia, Maria Clara, Luana da Silva, visões por loja e ranking das lojas separados
- [x] Validar totais reais de dezembro, filtros e 68 testes automatizados

## Pausa noturna do Mercaflow
- [x] Ajustar e conferir os agendamentos: a cada 5 minutos de 07:45 a 20:40 (Brasília), pausa de 20:45 a 07:45; sincronização manual preservada

## Pódio e homenagem de novembro
- [x] Pódio geral e pódio da loja mostram as 3 primeiras posições, com teste próprio
- [x] Somente a homenagem com fotos mantém apenas 2º e 3º lugares

## Ajuste da homenagem de novembro
- [x] Retirar Gabriela, ajustar título e verificar navegação entre Dayse e Ana no celular e computador

## Meta diária flexível
- [x] Meta automática com ajuste por data no Admin e leitura pública (toda a rede)
- [x] Card abaixo do título, progresso motivador e confetes ao atingir a meta
- [x] Simplificar a meta geral sem alterar a visão Minha Loja
- [x] Testar cálculo, permissões e percurso real no celular e computador

## Agenda do Treinador (dez/2026)

- [x] Base privada: lojas existentes, visitas com checklist, pendências, materiais e arquivos
- [x] Admin: área Agenda do treinador + área Vendas e campanhas; atalhos públicos renomeados
- [x] Hoje: visitas, pendências, prioridades e roteiro sugerido
- [x] Lojas: lista por prioridade, ficha, visitas, pendências e evolução pós-treino
- [x] Calendário mensal e agendamento de visitas
- [x] Materiais com links, anotações e arquivos de até 20 MB
- [x] Resumo da visita para WhatsApp do gerente
- [x] 50 testes e percurso autenticado no computador e celular, incluindo upload e persistência
- [ ] Publicar no endereço oficial (aguardando seu comando)

## Entregas anteriores (nov/2026)

- [x] Homenagem Top 3 Novembro: fotos confirmadas, título animado, leque automático, primeiro acesso e opção de rever; verificada no celular e computador.

- [x] 1. Ranking de vendedores: Top 10 + "Ver mais" (+10/clique), busca com/sem acento (nome e loja), posição real na busca
- [x] 2. Variação de posição: tabela ranking_snapshot, cron 00:05, ▲▼=/NOVO nos rankings
- [x] 3. Progresso pessoal no Meu extrato (posição + variação, próximo à frente, vantagem, comissão)
- [x] 4. WhatsApp diário p/ gerentes (Z-API): tabela gerentes, tela /admin, cron 08:00, logs + reenviar
- [ ] Pendente do usuário: configurar segredos Z-API (ZAPI_INSTANCE_ID, ZAPI_INSTANCE_TOKEN, ZAPI_CLIENT_TOKEN) e publicar o site
