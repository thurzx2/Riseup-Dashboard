# Riseup-Dashboard 

O EDUCA+ é um painel acadêmico que reúne notas, frequência, atividades, horários e comunicados escolares. O projeto foi desenvolvido para facilitar o acompanhamento da vida escolar por alunos e responsáveis. A página inicial concentra os principais serviços em seis cartões, permitindo acessar cada tela diretamente.

## Como executar

1. Abra a pasta `Riseup-Dashboard` no VS Code.
2. Se estiver usando a extensão Live Server, clique com o botão direito em `Projeto/index.html` e selecione **Open with Live Server**.
3. Na tela de acesso, clique no botão de entrada para abrir o painel demonstrativo.

Para explorar diretamente os cartões, abra [pages/inicio.html](pages/inicio.html). Algumas páginas carregam fontes, ícones e estilos pela internet.

## Funcionalidades

| Tela | O que o usuário pode fazer |
| --- | --- |
| [Início](pages/inicio.html) | Acessar os seis cartões do painel: Notas, Horários, Faltas, Fale Conosco, Atividades e Mural de Avisos. |
| [Notas](pages/notas.html) | Consultar o desempenho por disciplina e comparar as notas com a média da turma em cada bimestre. |
| [Horários](pages/horarios.html) | Selecionar um dia da semana e consultar aulas, salas, professores, intervalo e próximos eventos. |
| [Faltas](pages/faltas.html) | Acompanhar a frequência por disciplina, consultar registros de ausência e simular uma contestação. |
| [Fale Conosco](pages/fale-conosco.html) | Registrar uma mensagem demonstrativa, receber um protocolo e consultar o histórico local. |
| [Atividades](pages/atividades.html) | Filtrar tarefas, consultar critérios de avaliação, marcar atividades como concluídas e simular uma entrega. |
| [Mural de Avisos](pages/mural-avisos.html) | Pesquisar comunicados, filtrar por categoria e marcar avisos como lidos. As categorias possuem identificação visual nos temas claro e escuro. |
| [Notificações](pages/notificacoes.html) | Consultar notificações, acompanhar a quantidade de itens pendentes e marcar uma ou todas como lidas. |
| [Matrícula](pages/matricula.html) | Preencher o cadastro em etapas, revisar as informações e gerar uma matrícula demonstrativa. |
| [Configurações](pages/configuraçoes.html) | Ajustar a apresentação do perfil, alternar o tema e acessar os controles demonstrativos de conta. |

## Organização do projeto

| Caminho | Conteúdo |
| --- | --- |
| [Projeto/index.html](Projeto/index.html) | Tela de acesso ao EDUCA+. |
| [pages/](pages/) | Páginas internas do painel. |
| [css/style.css](css/style.css) | Estilos compartilhados da interface. |
| [css/academico.css](css/academico.css) | Estilos das telas acadêmicas, componentes, temas e adaptações para diferentes tamanhos de tela. |
| [mainjs/academico.js](mainjs/academico.js) | Interações de atividades, horários, faltas, notas, notificações e menu móvel. |
| [mainjs/theme.js](mainjs/theme.js) | Aplicação e armazenamento da preferência de tema. |
| [mainjs/](mainjs/) | Scripts de acesso, matrícula, mural, contato e configurações. |
| [assets/](assets/) | Logo, ícones e imagens dos cartões. |

## Tecnologias

O projeto utiliza **HTML** para estruturar as páginas, **CSS** para organizar a interface e **JavaScript** para tratar cliques, validar formulários, filtrar conteúdos e atualizar os dados exibidos. Algumas telas também utilizam Tailwind CSS, Phosphor Icons, Font Awesome e Google Fonts.

O navegador guarda algumas preferências e interações com `localStorage` e `sessionStorage`. Por exemplo, uma atividade marcada como concluída pode continuar nesse estado após atualizar a página no mesmo navegador.

## Regras da demonstração

- **Notas e faltas:** o aluno está no 2º bimestre. O 1º e o 2º exibem dados ilustrativos. No 3º e no 4º, os nomes das disciplinas permanecem visíveis e os valores ficam em branco. Um campo vazio indica que aquele dado ainda não está disponível.
- **Atividades:** marcar uma tarefa como concluída atualiza seu estado local. A seleção de arquivo simula a entrega, sem transmitir o documento à escola.
- **Horários:** o destaque da aula em andamento representa o horário do exemplo apresentado.
- **Conta e comunicação:** login, matrícula, recuperação de senha, mensagens e contestações fazem parte de um protótipo de front-end. Para testar os formulários, utilize dados fictícios.

## Acessibilidade e navegação

As telas incluem recursos como foco visível para navegação por teclado, atalhos para o conteúdo principal, identificação de controles para leitores de tela e ajustes para usuários que preferem movimento reduzido.

## Como conferir o fluxo principal

1. Entre no painel e abra **Horários** pelo cartão da página inicial. Alterne entre os dias e confira a grade.
2. Volte ao **Início**, abra **Atividades** e marque uma tarefa pendente como concluída. Confira se ela aparece no filtro correspondente.
3. Abra **Faltas** ou **Notas** e alterne entre o 2º e o 3º bimestres. Confira se as disciplinas permanecem visíveis e se os valores reaparecem ao voltar ao 2º.