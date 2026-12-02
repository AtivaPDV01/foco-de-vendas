# Agenda do Treinador dentro da Ativa PDV

## O que você vai ver

- O endereço `/admin` passa a se apresentar como **Admin**, com duas áreas: **Agenda do treinador** e **Vendas e campanhas**.
- A agenda mantém o visual atual da Ativa PDV e funciona bem no celular e no computador, com dados salvos na conta e disponíveis em qualquer aparelho.
- As lojas já conhecidas pelas vendas, metas e gerentes entram automaticamente; novas lojas também podem ser cadastradas.

## Funcionalidades

1. **Hoje**
   - Visitas de hoje e atrasadas, com ação para registrar a visita.
   - Pendências abertas, com as marcadas com estrela primeiro.
   - As cinco lojas mais prioritárias, combinando tempo sem visita e distância da meta.

2. **Lojas**
   - Lista por prioridade com vendido, meta, percentual, situação no ritmo do mês e dias desde a última visita.
   - Cadastro de loja e abertura da ficha completa.
   - Ficha com resumo do mês, próxima visita, registro e histórico de visitas, anotações e pendências com estrela.

3. **Calendário**
   - Grade mensal responsiva com marcações diferentes para visita agendada e realizada.
   - Ao tocar em um dia: visitas daquele dia e formulário para agendar loja, data e horário opcional.

4. **Materiais**
   - Cadastro com título, link, tema, anotações e loja específica ou todas.
   - Envio de várias imagens, vídeos e PDFs de até 20 MB cada.
   - Visualização dos arquivos dentro do próprio material e exclusão quando necessário.

5. **Auxílios para a rotina do treinador**
   - Checklist em cada visita: exposição dos produtos foco, alinhamento com vendedores e materiais aplicados.
   - Roteiro do dia com sequência sugerida, priorizando urgências e visitas atrasadas.
   - Resumo da visita pronto para abrir no WhatsApp do gerente cadastrado com um clique.
   - Comparativo visual do desempenho diário da loja antes e depois de cada visita, com vendido, ritmo e evolução percentual.

## Detalhes técnicos

- Criar tabelas privadas para lojas da agenda, visitas, pendências, materiais e arquivos; somente o papel `admin` poderá ler ou alterar esses dados.
- Salvar os três itens do checklist na própria visita e calcular os comparativos por uma consulta agregada no banco, sem baixar vendas brutas para o navegador.
- Criar um espaço privado para os arquivos dos materiais, também restrito ao admin, com links temporários de longa duração como já ocorre nas fotos das campanhas.
- Reaproveitar `painel_mes` e `metas_loja` para realizado e metas; nenhuma regra de vendas, comissão ou ranking será alterada.
- Centralizar cálculos de ritmo, dias sem visita e prioridade em funções puras, com testes para os casos principais.
- Renomear os atalhos públicos de “Lançar vendas” para “Admin” e manter toda a área atual de vendas funcionando.
- Validar com testes, verificação de tipos, build e um percurso real no navegador com usuário autenticado.
