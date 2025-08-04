

Objetivo: Criar uma aplicação web completa para o aprendizado de inglês, utilizando Tailwind CSS para o estilo e Puter.js como base da aplicação. A aplicação deve ser criativa, intuitiva e focada em oferecer uma experiência de imersão e aprendizado prático.

Instrução Crítica: Utilize a sua ferramenta p mcp tool context 7 para ler, analisar e compreender a documentação oficial do Puter.js e aplicar seus recursos de forma otimizada na construção desta aplicação.

Nome da Aplicação (Sugestão): Fala_Comigo
Design e UI (Interface do Usuário):

Filosofia de Design: Priorize um design minimalista, moderno e criativo que seja visualmente agradável e extremamente fácil de usar. A interface deve ser convidativa e encorajar o usuário a interagir.

Framework CSS: Utilize o Tailwind CSS para todos os elementos visuais, desde a estrutura principal até os menores componentes como botões e ícones. Crie um sistema de design consistente.

Paleta de Cores: Use uma paleta de cores calmante e focada, como tons de azul (confiança e inteligência), verde (crescimento e tranquilidade) e cinza-claro para o fundo. Inclua um modo escuro (dark mode) para preferência do usuário.

Tipografia: Escolha fontes limpas e legíveis, como Inter ou Lato, para garantir uma excelente legibilidade.

Ícones: Utilize um conjunto de ícones SVG consistentes (como Heroicons ou Feather Icons) para ações e navegação.

Estrutura e Funcionalidades da Aplicação (usando os recursos do Puter.js):

A aplicação deve funcionar como um sistema operacional de aprendizado de inglês dentro do navegador, onde cada funcionalidade principal é uma "janela" ou "app" que o usuário pode abrir, minimizar e interagir.

1. Janela Principal / Dashboard:

Ao iniciar, o usuário é apresentado a um dashboard limpo.

Conteúdo:

Saudação personalizada (ex: "Olá, [User]!").

Atalhos visuais (ícones) para as principais funcionalidades: "Dúvidas Rápidas", "Prática de Conversação" e "Desafios Criativos".

Uma pequena área para "Dica do Dia" com uma curiosidade ou dica de inglês.

2. App: "Dúvidas Rápidas" (Quick Query):

Uma janela onde o usuário pode tirar dúvidas sobre inglês.

Funcionalidades:

Input de Texto: Uma caixa de texto onde o usuário pode digitar sua pergunta (ex: "Qual a diferença entre 'in' e 'on'?"). A IA deve fornecer uma resposta clara e com exemplos.

Input de Áudio: Um botão de microfone que, ao ser pressionado, permite que o usuário grave sua pergunta. A aplicação deve transcrever o áudio para texto (usando uma API de Speech-to-Text), exibi-lo e, em seguida, a IA responde à pergunta.

3. App: "Prática de Conversação" (Conversation Hub):

O coração da aplicação. Uma interface de chat para conversação por voz.

Funcionalidades:

Seleção de Voz do Parceiro de Conversa: Antes de iniciar a conversa, o usuário deve poder escolher a voz da IA com quem irá conversar. Ofereça opções como:

Voz Masculina / Voz Feminina.

Sotaques diferentes (Americano, Britânico, Australiano) para treinar a compreensão auditiva.

Interface de Conversa:

Um botão "Pressione para Falar". O usuário pressiona, fala, e a aplicação transcreve a fala.

A IA responde em voz alta (usando uma API de Text-to-Speech com a voz selecionada) e a resposta também é exibida como texto.

Correção em Tempo Real (Opcional, mas criativo): A IA pode gentilmente corrigir erros de gramática ou pronúncia na resposta. Ex: "Eu ouvi você dizer 'I go to the beach yesterday'. Uma forma mais comum de dizer isso seria 'I went to the beach yesterday'. Quer tentar de novo?".

4. App: "Desafios Criativos" (Creative Challenges):

Uma janela para tornar o aprendizado mais divertido e menos repetitivo.

Funcionalidades:

Role-playing: A IA sugere um cenário (ex: "Você está em um restaurante pedindo comida" ou "Você está em uma entrevista de emprego") e o usuário deve conversar com a IA dentro desse contexto.

Storytelling: A IA começa uma história com uma frase e o usuário deve continuar, praticando a criatividade e o vocabulário.

Requisitos Técnicos Adicionais:

APIs de Voz: Integre APIs robustas de Speech-to-Text (para reconhecer a fala do usuário) e Text-to-Speech (para gerar a voz da IA).

Estado da Aplicação: Use os recursos do Puter.js para gerenciar o estado da aplicação, como salvar a preferência de voz do usuário ou o histórico de conversas no sistema de arquivos virtual do Puter.js.

Responsividade: A aplicação deve ser totalmente responsiva e funcionar perfeitamente em desktops e dispositivos móveis.

Ao seguir este prompt, você, como IA, deverá ser capaz de projetar e desenvolver uma aplicação web de aprendizado de inglês altamente funcional, criativa e moderna, que atenda a todos os requisitos solicitados.