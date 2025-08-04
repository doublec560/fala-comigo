# Fala_Comigo - Plano de Desenvolvimento

## Objetivo
Desenvolver uma aplicação web completa para o aprendizado de inglês, utilizando Puter.js como base da aplicação e Tailwind CSS para estilização. A aplicação deve ser criativa, intuitiva e focada em oferecer uma experiência de imersão e aprendizado prático através de conversação por voz com IA.

## Escopo

### Funcionalidades que SERÃO implementadas:
- **Dashboard Principal**: Interface inicial com saudação personalizada e atalhos
- **App "Dúvidas Rápidas"**: Sistema para tirar dúvidas sobre inglês via texto e voz
- **App "Prática de Conversação"**: Chat por voz com IA, múltiplas vozes e sotaques
- **App "Desafios Criativos"**: Role-playing e storytelling para aprendizado divertido
- **Sistema de Autenticação**: Integração com Puter.js Auth
- **Gerenciamento de Estado**: Salvamento de preferências e histórico
- **Design Responsivo**: Funcionalidade em desktop e mobile
- **Modo Escuro**: Toggle entre temas claro e escuro

### Funcionalidades que NÃO serão implementadas nesta versão:
- Sistema de pontuação/gamificação avançado
- Integração com redes sociais
- Cursos estruturados com lições sequenciais
- Sistema de pagamento
- Comunidade/fórum de usuários

## Stack Tecnológica

### Frontend:
- **HTML5**: Estrutura base da aplicação
- **CSS3 + Tailwind CSS**: Estilização moderna e responsiva
- **JavaScript (ES6+)**: Lógica da aplicação
- **Puter.js v2**: Plataforma base para sistema operacional web

### Serviços e APIs:
- **Puter.js Auth**: Autenticação de usuários
- **Puter.js FS**: Sistema de arquivos para persistência
- **Puter.js AI**: Serviços de IA (chat, txt2speech, img2txt)
- **Puter.js UI**: Gerenciamento de janelas e interface
- **Web Speech API**: Speech-to-Text (fallback)
- **Web Audio API**: Manipulação de áudio

### Ferramentas de Desenvolvimento:
- **Heroicons**: Conjunto de ícones SVG
- **Google Fonts (Inter/Lato)**: Tipografia limpa e legível

## Etapas de Desenvolvimento

### 1. Configuração Inicial do Projeto ⏳
- [x] Criar estrutura de diretórios
- [x] Configurar arquivos de documentação (etapas.md, actualizacoes.md)
- [ ] Criar arquivo HTML principal (index.html)
- [ ] Configurar Tailwind CSS via CDN
- [ ] Integrar Puter.js v2
- [ ] Criar sistema de design base (cores, tipografia, componentes)

### 2. Implementar Dashboard Principal
- [ ] Criar layout principal da aplicação
- [ ] Implementar saudação personalizada
- [ ] Criar atalhos visuais para apps principais
- [ ] Adicionar área "Dica do Dia"
- [ ] Implementar navegação entre apps

### 3. Desenvolver App "Dúvidas Rápidas"
- [ ] Criar janela/modal para dúvidas
- [ ] Implementar input de texto para perguntas
- [ ] Adicionar botão de gravação de áudio
- [ ] Integrar Speech-to-Text
- [ ] Conectar com Puter.js AI para respostas
- [ ] Exibir respostas com exemplos práticos

### 4. Criar App "Prática de Conversação"
- [ ] Desenvolver interface de chat
- [ ] Implementar seleção de voz do parceiro IA
- [ ] Adicionar opções de sotaque (Americano, Britânico, Australiano)
- [ ] Criar sistema de "Pressione para Falar"
- [ ] Integrar Text-to-Speech com vozes selecionadas
- [ ] Implementar correção gentil em tempo real
- [ ] Salvar histórico de conversas

### 5. Implementar App "Desafios Criativos"
- [ ] Criar sistema de cenários de role-playing
- [ ] Implementar storytelling colaborativo
- [ ] Adicionar sugestões de contexto
- [ ] Criar variações de dificuldade
- [ ] Integrar com sistema de conversação

### 6. Integração com APIs de Voz
- [ ] Configurar Speech-to-Text robusto
- [ ] Implementar Text-to-Speech com múltiplas vozes
- [ ] Adicionar tratamento de erros de áudio
- [ ] Otimizar qualidade de áudio
- [ ] Implementar fallbacks para APIs

### 7. Sistema de Gerenciamento de Estado
- [ ] Usar Puter.js FS para persistência
- [ ] Salvar preferências de voz do usuário
- [ ] Armazenar histórico de conversas
- [ ] Implementar configurações de usuário
- [ ] Criar sistema de backup/restore

### 8. Design Responsivo e Modo Escuro
- [ ] Garantir responsividade em todas as telas
- [ ] Implementar breakpoints do Tailwind
- [ ] Criar toggle de modo escuro
- [ ] Ajustar paleta de cores para ambos os temas
- [ ] Testar em diferentes dispositivos

### 9. Testes e Refinamentos Finais
- [ ] Testar todas as funcionalidades
- [ ] Corrigir bugs identificados
- [ ] Otimizar performance
- [ ] Melhorar UX/UI baseado em testes
- [ ] Documentar código final

## Modelo de Dados

### Estrutura de Arquivos no Puter.js FS:
```
/fala_comigo/
├── user_preferences.json      # Preferências do usuário
├── conversation_history/      # Histórico de conversas
│   ├── 2024-01-01.json
│   └── 2024-01-02.json
├── voice_settings.json        # Configurações de voz
└── daily_tips.json           # Cache de dicas diárias
```

### Estrutura de Dados:
```javascript
// user_preferences.json
{
  "theme": "light|dark",
  "preferredVoice": "female|male",
  "preferredAccent": "american|british|australian",
  "userName": "string",
  "lastLogin": "timestamp"
}

// conversation_history/[date].json
{
  "date": "2024-01-01",
  "conversations": [
    {
      "timestamp": "timestamp",
      "app": "conversation|quick_query|creative",
      "messages": [
        {
          "sender": "user|ai",
          "content": "string",
          "timestamp": "timestamp",
          "corrections": ["string"]
        }
      ]
    }
  ]
}
```

## Cronograma Estimado
- **Semana 1**: Configuração inicial + Dashboard Principal
- **Semana 2**: App "Dúvidas Rápidas" + Integração de APIs
- **Semana 3**: App "Prática de Conversação" + Sistema de Estado
- **Semana 4**: App "Desafios Criativos" + Design Responsivo
- **Semana 5**: Testes, refinamentos e documentação final

## Critérios de Sucesso
1. ✅ Aplicação funciona como sistema operacional web usando Puter.js
2. ✅ Interface moderna e intuitiva com Tailwind CSS
3. ✅ Conversação por voz funcional com múltiplas opções
4. ✅ Sistema de dúvidas rápidas responsivo
5. ✅ Desafios criativos engajantes
6. ✅ Persistência de dados e preferências
7. ✅ Design responsivo e modo escuro
8. ✅ Código limpo e bem documentado
