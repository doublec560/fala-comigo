// Fala_Comigo - Aplicação de Aprendizado de Inglês
// Desenvolvido com Puter.js e Tailwind CSS

class FalaComigo {
    constructor() {
        this.currentUser = null;
        this.userPreferences = {
            theme: 'light',
            preferredVoice: 'female',
            preferredAccent: 'american',
            userName: 'Visitante'
        };
        this.isAuthenticated = false;
        this.dailyTips = [
            "Use 'a' antes de consoantes e 'an' antes de vogais: 'a book', 'an apple'",
            "Para formar o passado de verbos regulares, adicione '-ed': walk → walked",
            "Pratique a pronúncia do 'th': coloque a língua entre os dentes",
            "Use 'much' com substantivos incontáveis e 'many' com contáveis",
            "A ordem das palavras em inglês é: Sujeito + Verbo + Objeto",
            "Para perguntas, use 'Do/Does' no presente: 'Do you like coffee?'",
            "Use 'since' para um ponto no tempo e 'for' para duração",
            "Contrações são comuns na fala: 'I'm', 'you're', 'can't', 'won't'"
        ];
        
        this.init();
    }

    // Inicialização da aplicação
    async init() {
        try {
            console.log('🚀 Iniciando Fala_Comigo...');

            // Carregar tema do localStorage primeiro (para aplicação imediata)
            const savedTheme = localStorage.getItem('fala_comigo_theme');
            if (savedTheme) {
                this.userPreferences.theme = savedTheme;
                this.applyTheme();
            }

            // Verificar se o usuário está autenticado
            await this.checkAuthentication();

            // Carregar preferências do usuário
            await this.loadUserPreferences();

            // Carregar configurações de voz
            const voiceSettings = await this.loadVoiceSettings();
            if (voiceSettings && window.voiceAPI) {
                window.voiceAPI.updateVoiceSettings(voiceSettings);
            }

            // Aplicar tema novamente (caso tenha sido atualizado das preferências)
            this.applyTheme();
            
            // Configurar event listeners
            this.setupEventListeners();
            
            // Carregar dica do dia
            this.loadDailyTip();
            
            // Atualizar saudação
            this.updateGreeting();
            
            // Verificar suporte do navegador
            this.checkBrowserSupport();

            // Esconder loading e mostrar app
            this.showApp();

            console.log('✅ Fala_Comigo carregado com sucesso!');
            
        } catch (error) {
            console.error('❌ Erro ao inicializar aplicação:', error);
            this.showError('Erro ao carregar a aplicação. Tente recarregar a página.');
        }
    }

    // Verificar autenticação com Puter.js
    async checkAuthentication() {
        try {
            this.isAuthenticated = await puter.auth.isSignedIn();
            if (this.isAuthenticated) {
                this.currentUser = await puter.auth.getUser();
                this.userPreferences.userName = this.currentUser.username || 'Usuário';
                console.log('👤 Usuário autenticado:', this.currentUser.username);
            } else {
                console.log('👤 Usuário não autenticado');
            }
        } catch (error) {
            console.error('❌ Erro ao verificar autenticação:', error);
            this.isAuthenticated = false;
        }
    }

    // Carregar preferências do usuário do Puter.js FS
    async loadUserPreferences() {
        if (!this.isAuthenticated) return;
        
        try {
            const prefsFile = await puter.fs.read('/fala_comigo/user_preferences.json');
            const prefsText = await prefsFile.text();
            const savedPrefs = JSON.parse(prefsText);
            this.userPreferences = { ...this.userPreferences, ...savedPrefs };
            console.log('📁 Preferências carregadas:', this.userPreferences);
        } catch (error) {
            console.log('📁 Criando preferências padrão...');
            await this.saveUserPreferences();
        }
    }

    // Salvar preferências do usuário
    async saveUserPreferences() {
        if (!this.isAuthenticated) return;

        try {
            // Criar diretório se não existir
            try {
                await puter.fs.mkdir('/fala_comigo');
            } catch (e) {
                // Diretório já existe
            }

            // Adicionar timestamp da última atualização
            this.userPreferences.lastUpdated = new Date().toISOString();

            await puter.fs.write('/fala_comigo/user_preferences.json', JSON.stringify(this.userPreferences, null, 2));
            console.log('💾 Preferências salvas');
        } catch (error) {
            console.error('❌ Erro ao salvar preferências:', error);
        }
    }

    // Salvar histórico de conversa
    async saveConversationHistory(appType, messages) {
        if (!this.isAuthenticated) return;

        try {
            const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
            const timestamp = new Date().toISOString();

            // Criar diretório de histórico se não existir
            try {
                await puter.fs.mkdir('/fala_comigo/conversation_history');
            } catch (e) {
                // Diretório já existe
            }

            const conversationData = {
                date: today,
                timestamp: timestamp,
                app: appType,
                messages: messages,
                userId: this.currentUser.username
            };

            const filename = `/fala_comigo/conversation_history/${today}_${appType}.json`;

            // Tentar carregar histórico existente do dia
            let dailyHistory = [];
            try {
                const existingFile = await puter.fs.read(filename);
                const existingData = await existingFile.text();
                dailyHistory = JSON.parse(existingData);
            } catch (e) {
                // Arquivo não existe ainda
            }

            // Adicionar nova conversa
            dailyHistory.push(conversationData);

            // Salvar histórico atualizado
            await puter.fs.write(filename, JSON.stringify(dailyHistory, null, 2));
            console.log(`💬 Histórico de conversa salvo: ${appType} - ${today}`);

        } catch (error) {
            console.error('❌ Erro ao salvar histórico:', error);
        }
    }

    // Carregar histórico de conversas
    async loadConversationHistory(appType, date = null) {
        if (!this.isAuthenticated) return [];

        try {
            const targetDate = date || new Date().toISOString().split('T')[0];
            const filename = `/fala_comigo/conversation_history/${targetDate}_${appType}.json`;

            const historyFile = await puter.fs.read(filename);
            const historyData = await historyFile.text();
            const conversations = JSON.parse(historyData);

            console.log(`📖 Histórico carregado: ${conversations.length} conversas de ${targetDate}`);
            return conversations;

        } catch (error) {
            console.log(`📖 Nenhum histórico encontrado para ${appType} em ${date || 'hoje'}`);
            return [];
        }
    }

    // Salvar configurações de voz
    async saveVoiceSettings(settings) {
        if (!this.isAuthenticated) return;

        try {
            const voiceSettings = {
                ...settings,
                lastUpdated: new Date().toISOString(),
                userId: this.currentUser.username
            };

            await puter.fs.write('/fala_comigo/voice_settings.json', JSON.stringify(voiceSettings, null, 2));
            console.log('🎤 Configurações de voz salvas');

        } catch (error) {
            console.error('❌ Erro ao salvar configurações de voz:', error);
        }
    }

    // Carregar configurações de voz
    async loadVoiceSettings() {
        if (!this.isAuthenticated) return null;

        try {
            const voiceFile = await puter.fs.read('/fala_comigo/voice_settings.json');
            const voiceData = await voiceFile.text();
            const settings = JSON.parse(voiceData);

            console.log('🎤 Configurações de voz carregadas');
            return settings;

        } catch (error) {
            console.log('🎤 Usando configurações de voz padrão');
            return null;
        }
    }

    // Obter estatísticas de uso
    async getUsageStatistics() {
        if (!this.isAuthenticated) return null;

        try {
            // Listar arquivos de histórico
            const historyDir = await puter.fs.readdir('/fala_comigo/conversation_history');

            let totalConversations = 0;
            let appUsage = {
                quick_query: 0,
                conversation: 0,
                creative_challenges: 0
            };
            let dailyUsage = {};

            for (const file of historyDir) {
                if (file.name.endsWith('.json')) {
                    try {
                        const fileContent = await puter.fs.read(`/fala_comigo/conversation_history/${file.name}`);
                        const data = JSON.parse(await fileContent.text());

                        const [date, appType] = file.name.replace('.json', '').split('_');

                        totalConversations += data.length;
                        appUsage[appType] = (appUsage[appType] || 0) + data.length;
                        dailyUsage[date] = (dailyUsage[date] || 0) + data.length;

                    } catch (e) {
                        console.warn('Erro ao processar arquivo de histórico:', file.name);
                    }
                }
            }

            return {
                totalConversations,
                appUsage,
                dailyUsage,
                lastUpdated: new Date().toISOString()
            };

        } catch (error) {
            console.error('❌ Erro ao obter estatísticas:', error);
            return null;
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Toggle de tema
        const themeToggle = document.getElementById('theme-toggle');
        themeToggle.addEventListener('click', () => this.toggleTheme());

        // Clique no perfil do usuário para autenticação
        const userProfile = document.getElementById('user-profile');
        userProfile.addEventListener('click', () => this.handleUserProfileClick());
    }

    // Aplicar tema
    applyTheme() {
        const html = document.documentElement;
        const body = document.body;

        // Adicionar classe de transição temporariamente
        body.style.transition = 'background-color 0.3s ease, color 0.3s ease';

        // Aplicar tema
        if (this.userPreferences.theme === 'dark') {
            html.classList.add('dark');
            html.classList.remove('light');
        } else {
            html.classList.add('light');
            html.classList.remove('dark');
        }

        // Manter classe h-full
        html.classList.add('h-full');

        // Atualizar ícone do toggle
        const themeIcon = document.querySelector('#theme-toggle svg path');
        if (themeIcon) {
            if (this.userPreferences.theme === 'dark') {
                themeIcon.setAttribute('d', 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z');
            } else {
                themeIcon.setAttribute('d', 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z');
            }
        }

        // Remover transição após aplicar
        setTimeout(() => {
            body.style.transition = '';
        }, 300);

        // Salvar preferência no localStorage para persistência imediata
        localStorage.setItem('fala_comigo_theme', this.userPreferences.theme);
    }

    // Toggle tema claro/escuro
    async toggleTheme() {
        this.userPreferences.theme = this.userPreferences.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        await this.saveUserPreferences();
    }

    // Lidar com clique no perfil do usuário
    async handleUserProfileClick() {
        if (!this.isAuthenticated) {
            try {
                await puter.ui.authenticateWithPuter();
                await this.checkAuthentication();
                await this.loadUserPreferences();
                this.updateGreeting();
                this.updateUserProfile();
            } catch (error) {
                console.error('❌ Erro na autenticação:', error);
            }
        }
    }

    // Atualizar perfil do usuário na interface
    updateUserProfile() {
        const userInitial = document.getElementById('user-initial');
        const userName = document.getElementById('user-name');
        
        if (this.isAuthenticated && this.currentUser) {
            userInitial.textContent = this.currentUser.username.charAt(0).toUpperCase();
            userName.textContent = this.currentUser.username;
        } else {
            userInitial.textContent = '?';
            userName.textContent = 'Visitante';
        }
    }

    // Carregar dica do dia
    loadDailyTip() {
        const today = new Date().getDate();
        const tipIndex = today % this.dailyTips.length;
        const dailyTipElement = document.getElementById('daily-tip');
        dailyTipElement.textContent = this.dailyTips[tipIndex];
    }

    // Atualizar saudação personalizada
    updateGreeting() {
        const greeting = document.getElementById('greeting');
        const hour = new Date().getHours();
        let timeGreeting = '';
        
        if (hour < 12) {
            timeGreeting = 'Bom dia';
        } else if (hour < 18) {
            timeGreeting = 'Boa tarde';
        } else {
            timeGreeting = 'Boa noite';
        }
        
        const userName = this.userPreferences.userName;
        greeting.textContent = `${timeGreeting}, ${userName}! Bem-vindo ao Fala_Comigo`;
    }

    // Verificar suporte do navegador
    checkBrowserSupport() {
        const support = {
            speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
            speechSynthesis: 'speechSynthesis' in window,
            mediaRecorder: 'MediaRecorder' in window,
            getUserMedia: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices
        };

        const unsupported = Object.entries(support).filter(([, value]) => !value);

        if (unsupported.length > 0) {
            console.warn('⚠️ Algumas funcionalidades podem não estar disponíveis:', unsupported);

            // Mostrar aviso discreto
            setTimeout(() => {
                const warningDiv = document.createElement('div');
                warningDiv.className = 'fixed bottom-4 right-4 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 text-yellow-800 dark:text-yellow-300 px-4 py-2 rounded-lg shadow-lg z-50';
                warningDiv.innerHTML = `
                    <div class="flex items-center space-x-2">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                        </svg>
                        <span class="text-sm">Algumas funcionalidades de voz podem estar limitadas neste navegador</span>
                        <button onclick="this.parentElement.parentElement.remove()" class="ml-2 text-yellow-600 hover:text-yellow-800">×</button>
                    </div>
                `;
                document.body.appendChild(warningDiv);

                // Auto-remover após 10 segundos
                setTimeout(() => {
                    if (warningDiv.parentElement) {
                        warningDiv.remove();
                    }
                }, 10000);
            }, 2000);
        }
    }

    // Mostrar aplicação (esconder loading)
    showApp() {
        const loadingScreen = document.getElementById('loading-screen');
        const appContainer = document.getElementById('app-container');

        loadingScreen.classList.add('hidden');
        appContainer.classList.remove('hidden');

        // Atualizar perfil do usuário
        this.updateUserProfile();
    }

    // Mostrar erro
    showError(message) {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.innerHTML = `
            <div class="text-center">
                <div class="text-red-500 text-6xl mb-4">⚠️</div>
                <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">Ops! Algo deu errado</h2>
                <p class="text-gray-600 dark:text-gray-400 mb-4">${message}</p>
                <div class="space-y-2">
                    <button onclick="location.reload()" class="block mx-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        🔄 Tentar Novamente
                    </button>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        Verifique sua conexão com a internet e permissões do navegador
                    </p>
                </div>
            </div>
        `;
    }
}

// Funções globais para os apps
async function openQuickQuery() {
    console.log('🔍 Abrindo Dúvidas Rápidas...');

    try {
        const windowContent = `
            <div class="h-full bg-gradient-to-br from-blue-50 to-green-50 dark:from-slate-900 dark:to-slate-800 p-6">
                <div class="max-w-2xl mx-auto h-full flex flex-col">
                    <!-- Header -->
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                            🔍 Dúvidas Rápidas
                        </h2>
                        <p class="text-gray-600 dark:text-gray-400">
                            Tire suas dúvidas sobre inglês usando texto ou voz. Nossa IA está aqui para ajudar!
                        </p>
                    </div>

                    <!-- Input Area -->
                    <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 mb-4 border border-gray-200 dark:border-slate-700">
                        <div class="flex flex-col space-y-4">
                            <!-- Text Input -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Digite sua pergunta:
                                </label>
                                <textarea
                                    id="question-input"
                                    placeholder="Ex: Qual a diferença entre 'in' e 'on'?"
                                    class="w-full h-24 px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 resize-none"
                                ></textarea>
                            </div>

                            <!-- Audio Input -->
                            <div class="flex items-center space-x-4">
                                <div class="flex-1">
                                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Ou grave sua pergunta:
                                    </label>
                                    <div class="flex items-center space-x-3">
                                        <button
                                            id="record-btn"
                                            class="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                                            onclick="toggleRecording()"
                                        >
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                                            </svg>
                                            <span id="record-text">Gravar</span>
                                        </button>
                                        <div id="recording-status" class="text-sm text-gray-500 dark:text-gray-400 hidden">
                                            🔴 Gravando... Clique novamente para parar
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Submit Button -->
                            <button
                                id="submit-question"
                                onclick="submitQuestion()"
                                class="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
                            >
                                Enviar Pergunta
                            </button>
                        </div>
                    </div>

                    <!-- Response Area -->
                    <div class="flex-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700 overflow-hidden">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Resposta:</h3>
                        <div id="response-area" class="h-full overflow-y-auto">
                            <div class="text-gray-500 dark:text-gray-400 text-center py-8">
                                <svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <p>Faça uma pergunta para receber uma resposta detalhada!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <script>
                let isRecording = false;
                let mediaRecorder = null;
                let audioChunks = [];

                // Função para alternar gravação
                async function toggleRecording() {
                    const recordBtn = document.getElementById('record-btn');
                    const recordText = document.getElementById('record-text');
                    const recordingStatus = document.getElementById('recording-status');

                    if (!isRecording) {
                        try {
                            isRecording = true;

                            recordBtn.className = 'flex items-center space-x-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors';
                            recordText.textContent = 'Ouvindo...';
                            recordingStatus.classList.remove('hidden');

                            // Usar API de reconhecimento de voz
                            const result = await window.voiceAPI.listenForSpeech({
                                language: 'en-US',
                                timeout: 15000
                            });

                            // Processar resultado
                            const questionInput = document.getElementById('question-input');
                            questionInput.value = result.transcript;

                            const responseArea = document.getElementById('response-area');
                            responseArea.innerHTML = '<div class="text-green-600 dark:text-green-400 text-center py-4">✅ Pergunta gravada: "' + result.transcript + '"<br>Clique em "Enviar Pergunta" para obter a resposta.</div>';

                        } catch (error) {
                            console.error('Erro ao gravar:', error);
                            const responseArea = document.getElementById('response-area');
                            responseArea.innerHTML = '<div class="text-red-600 dark:text-red-400 text-center py-4">❌ Erro ao gravar: ' + error.message + '</div>';
                        } finally {
                            isRecording = false;
                            recordBtn.className = 'flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors';
                            recordText.textContent = 'Gravar';
                            recordingStatus.classList.add('hidden');
                        }
                    } else {
                        // Parar gravação
                        window.voiceAPI.stopListening();
                        isRecording = false;

                        recordBtn.className = 'flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors';
                        recordText.textContent = 'Gravar';
                        recordingStatus.classList.add('hidden');
                    }
                }

                // Processar entrada de áudio (Speech-to-Text)
                async function processAudioInput(audioBlob) {
                    const responseArea = document.getElementById('response-area');
                    responseArea.innerHTML = '<div class="text-center py-4"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div><p class="mt-2 text-gray-600 dark:text-gray-400">Processando áudio...</p></div>';

                    try {
                        // Usar API real de Speech-to-Text
                        const result = await window.voiceAPI.listenForSpeech({
                            language: 'en-US',
                            timeout: 15000
                        });

                        const questionInput = document.getElementById('question-input');
                        questionInput.value = result.transcript;

                        responseArea.innerHTML = '<div class="text-green-600 dark:text-green-400 text-center py-4">✅ Áudio transcrito com sucesso! Clique em "Enviar Pergunta" para obter a resposta.</div>';

                    } catch (error) {
                        console.error('Erro ao processar áudio:', error);
                        responseArea.innerHTML = '<div class="text-red-600 dark:text-red-400 text-center py-4">❌ Erro ao processar áudio: ' + error.message + '</div>';
                    }
                }

                // Enviar pergunta para IA
                async function submitQuestion() {
                    const questionInput = document.getElementById('question-input');
                    const question = questionInput.value.trim();

                    if (!question) {
                        alert('Por favor, digite ou grave uma pergunta primeiro.');
                        return;
                    }

                    const responseArea = document.getElementById('response-area');
                    responseArea.innerHTML = '<div class="text-center py-4"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div><p class="mt-2 text-gray-600 dark:text-gray-400">Processando sua pergunta...</p></div>';

                    try {
                        // Usar Puter.js AI para gerar resposta
                        const response = await puter.ai.chat([
                            {
                                role: 'system',
                                content: 'Você é um professor de inglês experiente e amigável. Responda perguntas sobre inglês de forma clara, com exemplos práticos e dicas úteis. Use português para explicar, mas inclua exemplos em inglês.'
                            },
                            {
                                role: 'user',
                                content: question
                            }
                        ]);

                        const aiResponse = response.message || response.content || 'Desculpe, não consegui processar sua pergunta.';

                        responseArea.innerHTML =
                            '<div class="space-y-4">' +
                                '<div class="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded">' +
                                    '<h4 class="font-semibold text-blue-800 dark:text-blue-300 mb-2">Sua pergunta:</h4>' +
                                    '<p class="text-blue-700 dark:text-blue-400">' + question + '</p>' +
                                '</div>' +
                                '<div class="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4 rounded">' +
                                    '<h4 class="font-semibold text-green-800 dark:text-green-300 mb-2">Resposta:</h4>' +
                                    '<div class="text-green-700 dark:text-green-400 whitespace-pre-wrap">' + aiResponse + '</div>' +
                                '</div>' +
                                '<button onclick="clearQuestion()" class="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">' +
                                    '🔄 Fazer nova pergunta' +
                                '</button>' +
                            '</div>';

                        // Salvar no histórico se usuário estiver autenticado
                        if (window.falaComigo && window.falaComigo.isAuthenticated) {
                            const messages = [
                                { sender: 'user', content: question, timestamp: new Date().toISOString() },
                                { sender: 'ai', content: aiResponse, timestamp: new Date().toISOString() }
                            ];
                            window.falaComigo.saveConversationHistory('quick_query', messages);
                        }

                    } catch (error) {
                        console.error('Erro ao obter resposta da IA:', error);
                        responseArea.innerHTML =
                            '<div class="text-red-600 dark:text-red-400 text-center py-4">' +
                                '❌ Erro ao processar pergunta. Tente novamente.<br>' +
                                '<small class="text-gray-500">Erro: ' + error.message + '</small>' +
                            '</div>';
                    }
                }

                // Limpar pergunta para nova consulta
                function clearQuestion() {
                    document.getElementById('question-input').value = '';
                    document.getElementById('response-area').innerHTML =
                        '<div class="text-gray-500 dark:text-gray-400 text-center py-8">' +
                            '<svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>' +
                            '</svg>' +
                            '<p>Faça uma pergunta para receber uma resposta detalhada!</p>' +
                        '</div>';
                }

                // Permitir envio com Enter (Ctrl+Enter para nova linha)
                document.getElementById('question-input').addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' && !e.ctrlKey) {
                        e.preventDefault();
                        submitQuestion();
                    }
                });
            </script>
        `;

        // Criar janela usando Puter.js com conteúdo HTML
        await puter.ui.createWindow({
            title: 'Dúvidas Rápidas - Fala_Comigo',
            width: 700,
            height: 600,
            resizable: true,
            content: windowContent
        });

        console.log('✅ Janela Dúvidas Rápidas criada com sucesso');

    } catch (error) {
        console.error('❌ Erro ao abrir Dúvidas Rápidas:', error);
        alert('Erro ao abrir Dúvidas Rápidas. Tente novamente.');
    }
}

async function openConversation() {
    console.log('💬 Abrindo Prática de Conversação...');

    try {
        const conversationContent = `
            <div class="h-full bg-gradient-to-br from-blue-50 to-green-50 dark:from-slate-900 dark:to-slate-800 p-6">
                <div class="max-w-4xl mx-auto h-full flex flex-col">
                    <!-- Header -->
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                            💬 Prática de Conversação
                        </h2>
                        <p class="text-gray-600 dark:text-gray-400">
                            Converse em inglês com nossa IA. Escolha a voz e sotaque do seu parceiro de conversa!
                        </p>
                    </div>

                    <!-- Voice Settings -->
                    <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-4 mb-4 border border-gray-200 dark:border-slate-700">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Configurações de Voz</h3>
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <!-- Voice Gender -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gênero da Voz:</label>
                                <select id="voice-gender" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100">
                                    <option value="female">Feminina</option>
                                    <option value="male">Masculina</option>
                                </select>
                            </div>

                            <!-- Accent -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sotaque:</label>
                                <select id="voice-accent" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100">
                                    <option value="american">Americano</option>
                                    <option value="british">Britânico</option>
                                    <option value="australian">Australiano</option>
                                </select>
                            </div>

                            <!-- Speed -->
                            <div>
                                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Velocidade:</label>
                                <select id="voice-speed" class="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100">
                                    <option value="0.8">Lenta</option>
                                    <option value="1.0" selected>Normal</option>
                                    <option value="1.2">Rápida</option>
                                </select>
                            </div>
                        </div>
                        <button onclick="testVoice()" class="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
                            🔊 Testar Voz
                        </button>
                    </div>

                    <!-- Chat Area -->
                    <div class="flex-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden">
                        <!-- Chat Messages -->
                        <div id="chat-messages" class="flex-1 p-4 overflow-y-auto space-y-4">
                            <div class="text-center text-gray-500 dark:text-gray-400 py-8">
                                <svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z"></path>
                                </svg>
                                <p>Pressione "Começar Conversa" para iniciar!</p>
                            </div>
                        </div>

                        <!-- Chat Input -->
                        <div class="border-t border-gray-200 dark:border-slate-700 p-4">
                            <div class="flex items-center space-x-3">
                                <button
                                    id="talk-btn"
                                    onclick="toggleTalk()"
                                    class="flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                                    </svg>
                                    <span id="talk-text">Pressione para Falar</span>
                                </button>

                                <button
                                    onclick="startConversation()"
                                    class="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                >
                                    Começar Conversa
                                </button>

                                <button
                                    onclick="clearChat()"
                                    class="px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                                >
                                    Limpar Chat
                                </button>
                            </div>

                            <div id="talk-status" class="mt-2 text-sm text-gray-500 dark:text-gray-400 hidden">
                                🎤 Ouvindo... Fale agora!
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <script>
                let isTalking = false;
                let mediaRecorder = null;
                let audioChunks = [];
                let conversationStarted = false;
                let speechSynthesis = window.speechSynthesis;

                // Configurações de voz
                function getVoiceSettings() {
                    return {
                        gender: document.getElementById('voice-gender').value,
                        accent: document.getElementById('voice-accent').value,
                        speed: parseFloat(document.getElementById('voice-speed').value)
                    };
                }

                // Testar voz selecionada
                async function testVoice() {
                    const settings = getVoiceSettings();
                    const testText = "Hello! I'm your English conversation partner. Let's practice together!";

                    try {
                        // Atualizar configurações da API de voz
                        window.voiceAPI.updateVoiceSettings(settings);
                        await window.voiceAPI.speakText(testText, settings);

                        // Salvar configurações se usuário estiver autenticado
                        if (window.falaComigo && window.falaComigo.isAuthenticated) {
                            await window.falaComigo.saveVoiceSettings(settings);
                        }
                    } catch (error) {
                        console.error('Erro ao testar voz:', error);
                        alert('Erro ao testar voz: ' + error.message);
                    }
                }

                // Função para falar texto usando a API melhorada
                async function speakText(text, settings = null) {
                    if (!settings) settings = getVoiceSettings();

                    try {
                        await window.voiceAPI.speakText(text, settings);
                    } catch (error) {
                        console.error('Erro ao falar texto:', error);
                        // Fallback para síntese básica
                        const utterance = new SpeechSynthesisUtterance(text);
                        utterance.rate = settings.speed;
                        utterance.pitch = 1.0;
                        speechSynthesis.speak(utterance);
                    }
                }

                // Adicionar mensagem ao chat
                function addMessage(sender, text, isCorrection = false) {
                    const chatMessages = document.getElementById('chat-messages');
                    const messageDiv = document.createElement('div');

                    if (sender === 'user') {
                        messageDiv.className = 'flex justify-end';
                        messageDiv.innerHTML =
                            '<div class="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-xs lg:max-w-md">' +
                                '<div class="font-medium text-sm mb-1">Você</div>' +
                                '<div>' + text + '</div>' +
                            '</div>';
                    } else {
                        messageDiv.className = 'flex justify-start';
                        const bgColor = isCorrection ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' : 'bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-gray-200';
                        const label = isCorrection ? '🔧 Correção' : '🤖 IA';
                        messageDiv.innerHTML =
                            '<div class="' + bgColor + ' px-4 py-2 rounded-lg max-w-xs lg:max-w-md">' +
                                '<div class="font-medium text-sm mb-1">' + label + '</div>' +
                                '<div>' + text + '</div>' +
                            '</div>';
                    }

                    chatMessages.appendChild(messageDiv);
                    chatMessages.scrollTop = chatMessages.scrollHeight;

                    // Salvar mensagem no histórico se usuário estiver autenticado
                    if (window.falaComigo && window.falaComigo.isAuthenticated && !isCorrection) {
                        const message = {
                            sender: sender,
                            content: text,
                            timestamp: new Date().toISOString(),
                            isCorrection: isCorrection
                        };

                        // Adicionar à lista de mensagens da sessão atual
                        if (!window.currentConversationMessages) {
                            window.currentConversationMessages = [];
                        }
                        window.currentConversationMessages.push(message);
                    }
                }

                // Iniciar conversa
                async function startConversation() {
                    if (conversationStarted) return;

                    conversationStarted = true;
                    const chatMessages = document.getElementById('chat-messages');
                    chatMessages.innerHTML = '';

                    const welcomeMessage = "Hello! I'm excited to practice English with you today. What would you like to talk about?";
                    addMessage('ai', welcomeMessage);
                    speakText(welcomeMessage);
                }

                // Toggle falar
                async function toggleTalk() {
                    const talkBtn = document.getElementById('talk-btn');
                    const talkText = document.getElementById('talk-text');
                    const talkStatus = document.getElementById('talk-status');

                    if (!conversationStarted) {
                        alert('Por favor, clique em "Começar Conversa" primeiro!');
                        return;
                    }

                    if (!isTalking) {
                        try {
                            isTalking = true;

                            talkBtn.className = 'flex items-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors';
                            talkText.textContent = 'Ouvindo...';
                            talkStatus.classList.remove('hidden');

                            // Usar API de reconhecimento de voz
                            const result = await window.voiceAPI.listenForSpeech({
                                language: 'en-US',
                                timeout: 15000
                            });

                            const userText = result.transcript;
                            addMessage('user', userText);

                            // Gerar resposta da IA
                            await generateAIResponse(userText);

                        } catch (error) {
                            console.error('Erro ao processar fala:', error);
                            addMessage('ai', 'Sorry, I had trouble understanding you. Could you try again?');
                            await speakText('Sorry, I had trouble understanding you. Could you try again?');
                        } finally {
                            isTalking = false;
                            talkBtn.className = 'flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors';
                            talkText.textContent = 'Pressione para Falar';
                            talkStatus.classList.add('hidden');
                        }
                    } else {
                        // Parar reconhecimento
                        window.voiceAPI.stopListening();
                        isTalking = false;

                        talkBtn.className = 'flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors';
                        talkText.textContent = 'Pressione para Falar';
                        talkStatus.classList.add('hidden');
                    }
                }

                // Processar fala do usuário
                async function processUserSpeech(audioBlob) {
                    addMessage('user', '🎤 Processando sua fala...');

                    try {
                        // Usar API real de Speech-to-Text
                        const result = await window.voiceAPI.listenForSpeech({
                            language: 'en-US',
                            timeout: 15000
                        });

                        const userText = result.transcript;

                        // Atualizar última mensagem com texto transcrito
                        const chatMessages = document.getElementById('chat-messages');
                        const lastMessage = chatMessages.lastElementChild;
                        lastMessage.querySelector('div:last-child').textContent = userText;

                        // Gerar resposta da IA
                        await generateAIResponse(userText);

                    } catch (error) {
                        console.error('Erro ao processar fala:', error);
                        addMessage('ai', 'Sorry, I had trouble understanding you. Could you try again?');
                        await speakText('Sorry, I had trouble understanding you. Could you try again?');
                    }
                }

                // Gerar resposta da IA
                async function generateAIResponse(userText) {
                    try {
                        const response = await puter.ai.chat([
                            {
                                role: 'system',
                                content: 'You are a friendly English conversation partner. Respond naturally to continue the conversation. If you notice grammar or pronunciation issues, gently correct them in a separate message. Keep responses conversational and encouraging.'
                            },
                            {
                                role: 'user',
                                content: userText
                            }
                        ]);

                        const aiResponse = response.message || response.content || "That's interesting! Could you tell me more about that?";

                        addMessage('ai', aiResponse);
                        speakText(aiResponse);

                        // Simular correção gentil (se necessário)
                        if (userText.includes('very difficult')) {
                            setTimeout(() => {
                                const correction = 'By the way, instead of "very difficult", you could also say "quite challenging" or "really tough" - both sound very natural!';
                                addMessage('ai', correction, true);
                            }, 3000);
                        }

                    } catch (error) {
                        console.error('Erro ao gerar resposta da IA:', error);
                        const fallbackResponse = "That's really interesting! I'd love to hear more about your thoughts on that.";
                        addMessage('ai', fallbackResponse);
                        speakText(fallbackResponse);
                    }
                }

                // Limpar chat
                function clearChat() {
                    // Salvar conversa atual antes de limpar
                    if (window.currentConversationMessages && window.currentConversationMessages.length > 0 &&
                        window.falaComigo && window.falaComigo.isAuthenticated) {
                        window.falaComigo.saveConversationHistory('conversation', window.currentConversationMessages);
                    }

                    const chatMessages = document.getElementById('chat-messages');
                    chatMessages.innerHTML =
                        '<div class="text-center text-gray-500 dark:text-gray-400 py-8">' +
                            '<svg class="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
                                '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z"></path>' +
                            '</svg>' +
                            '<p>Pressione "Começar Conversa" para iniciar!</p>' +
                        '</div>';
                    conversationStarted = false;
                    window.currentConversationMessages = [];
                }

                // Carregar vozes quando disponíveis
                speechSynthesis.onvoiceschanged = function() {
                    console.log('Vozes carregadas:', speechSynthesis.getVoices().length);
                };
            </script>
        `;

        await puter.ui.createWindow({
            title: 'Prática de Conversação - Fala_Comigo',
            width: 900,
            height: 700,
            resizable: true,
            content: conversationContent
        });

        console.log('✅ Janela Prática de Conversação criada com sucesso');

    } catch (error) {
        console.error('❌ Erro ao abrir Prática de Conversação:', error);
        alert('Erro ao abrir Prática de Conversação. Tente novamente.');
    }
}

async function openCreativeChallenges() {
    console.log('🎭 Abrindo Desafios Criativos...');

    try {
        const creativeChallengesContent = `
            <div class="h-full bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-900 dark:to-purple-900 p-6">
                <div class="max-w-4xl mx-auto h-full flex flex-col">
                    <!-- Header -->
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                            🎭 Desafios Criativos
                        </h2>
                        <p class="text-gray-600 dark:text-gray-400">
                            Pratique inglês de forma divertida com role-playing e storytelling!
                        </p>
                    </div>

                    <!-- Challenge Types -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <!-- Role-Playing -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700 cursor-pointer hover:shadow-lg transition-shadow" onclick="selectChallengeType('roleplay')">
                            <div class="flex items-center mb-4">
                                <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Role-Playing</h3>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Cenários do dia a dia</p>
                                </div>
                            </div>
                            <p class="text-gray-700 dark:text-gray-300">
                                Pratique situações reais como entrevistas de emprego, pedidos em restaurantes, check-in em hotéis e muito mais!
                            </p>
                        </div>

                        <!-- Storytelling -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700 cursor-pointer hover:shadow-lg transition-shadow" onclick="selectChallengeType('storytelling')">
                            <div class="flex items-center mb-4">
                                <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                                    </svg>
                                </div>
                                <div>
                                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Storytelling</h3>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Histórias colaborativas</p>
                                </div>
                            </div>
                            <p class="text-gray-700 dark:text-gray-300">
                                Crie histórias incríveis junto com a IA! Desenvolva criatividade e vocabulário de forma divertida.
                            </p>
                        </div>
                    </div>

                    <!-- Challenge Content Area -->
                    <div id="challenge-content" class="flex-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                        <div class="h-full flex items-center justify-center text-center p-8">
                            <div>
                                <svg class="w-20 h-20 mx-auto mb-4 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                                </svg>
                                <h3 class="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">Escolha um Desafio</h3>
                                <p class="text-gray-500 dark:text-gray-500">Selecione Role-Playing ou Storytelling para começar!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <script>
                let currentChallengeType = null;
                let currentScenario = null;
                let storyParts = [];

                // Cenários de Role-Playing
                const roleplayScenarios = [
                    {
                        id: 'restaurant',
                        title: '🍽️ Restaurante',
                        description: 'Você está em um restaurante e precisa fazer um pedido.',
                        context: 'You are at a nice restaurant for dinner. The waiter approaches your table.',
                        aiRole: 'Waiter',
                        difficulty: 'Beginner'
                    },
                    {
                        id: 'job_interview',
                        title: '💼 Entrevista de Emprego',
                        description: 'Você está em uma entrevista para um emprego dos sonhos.',
                        context: 'You are in a job interview for a marketing position at a tech company.',
                        aiRole: 'Interviewer',
                        difficulty: 'Intermediate'
                    },
                    {
                        id: 'hotel_checkin',
                        title: '🏨 Check-in no Hotel',
                        description: 'Você chegou ao hotel e precisa fazer o check-in.',
                        context: 'You have just arrived at your hotel and need to check in.',
                        aiRole: 'Hotel Receptionist',
                        difficulty: 'Beginner'
                    },
                    {
                        id: 'doctor_appointment',
                        title: '👩‍⚕️ Consulta Médica',
                        description: 'Você está no consultório médico para uma consulta.',
                        context: 'You are at the doctor\\'s office for a routine check-up.',
                        aiRole: 'Doctor',
                        difficulty: 'Intermediate'
                    },
                    {
                        id: 'shopping',
                        title: '🛍️ Compras',
                        description: 'Você está em uma loja procurando roupas.',
                        context: 'You are in a clothing store looking for a new outfit.',
                        aiRole: 'Sales Assistant',
                        difficulty: 'Beginner'
                    }
                ];

                // Prompts para Storytelling
                const storyPrompts = [
                    "Once upon a time, in a magical forest where trees could talk...",
                    "It was a dark and stormy night when Sarah discovered a mysterious door in her basement...",
                    "The year is 2050, and humans have just made contact with an alien civilization...",
                    "Emma found an old diary in her grandmother's attic that contained a shocking secret...",
                    "On the first day of school, Jake realized he had a superpower...",
                    "The last person on Earth sat alone in a room. There was a knock on the door...",
                    "When the time machine finally worked, Maria didn't expect to land in...",
                    "The detective looked at the crime scene and immediately knew something was wrong..."
                ];

                // Selecionar tipo de desafio
                function selectChallengeType(type) {
                    currentChallengeType = type;
                    const contentArea = document.getElementById('challenge-content');

                    if (type === 'roleplay') {
                        showRoleplaySelection();
                    } else if (type === 'storytelling') {
                        showStorytellingStart();
                    }
                }

                // Mostrar seleção de role-play
                function showRoleplaySelection() {
                    const contentArea = document.getElementById('challenge-content');
                    let scenariosHtml = '';

                    roleplayScenarios.forEach(scenario => {
                        const difficultyColor = scenario.difficulty === 'Beginner' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';

                        scenariosHtml +=
                            '<div class="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors" onclick="startRoleplay(\\''+scenario.id+'\\')">'+
                                '<div class="flex items-center justify-between mb-2">'+
                                    '<h4 class="font-semibold text-gray-800 dark:text-gray-200">'+scenario.title+'</h4>'+
                                    '<span class="px-2 py-1 text-xs rounded-full '+difficultyColor+'">'+scenario.difficulty+'</span>'+
                                '</div>'+
                                '<p class="text-sm text-gray-600 dark:text-gray-400">'+scenario.description+'</p>'+
                            '</div>';
                    });

                    contentArea.innerHTML =
                        '<div class="h-full flex flex-col p-6">'+
                            '<div class="flex items-center justify-between mb-4">'+
                                '<h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200">Escolha um Cenário</h3>'+
                                '<button onclick="selectChallengeType(null)" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">'+
                                    '← Voltar'+
                                '</button>'+
                            '</div>'+
                            '<div class="grid grid-cols-1 gap-3 overflow-y-auto">'+
                                scenariosHtml+
                            '</div>'+
                        '</div>';
                }

                // Iniciar role-play
                function startRoleplay(scenarioId) {
                    currentScenario = roleplayScenarios.find(s => s.id === scenarioId);
                    const contentArea = document.getElementById('challenge-content');

                    contentArea.innerHTML =
                        '<div class="h-full flex flex-col">'+
                            '<div class="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 p-4">'+
                                '<div class="flex items-center justify-between">'+
                                    '<div>'+
                                        '<h3 class="text-lg font-semibold text-blue-800 dark:text-blue-300">'+currentScenario.title+'</h3>'+
                                        '<p class="text-sm text-blue-600 dark:text-blue-400">Você está conversando com: '+currentScenario.aiRole+'</p>'+
                                    '</div>'+
                                    '<button onclick="showRoleplaySelection()" class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200">'+
                                        '← Voltar'+
                                    '</button>'+
                                '</div>'+
                            '</div>'+
                            '<div id="roleplay-messages" class="flex-1 p-4 overflow-y-auto space-y-3">'+
                                '<div class="bg-gray-100 dark:bg-slate-700 rounded-lg p-3">'+
                                    '<div class="font-medium text-sm text-gray-600 dark:text-gray-400 mb-1">Cenário</div>'+
                                    '<div class="text-gray-800 dark:text-gray-200">'+currentScenario.context+'</div>'+
                                '</div>'+
                            '</div>'+
                            '<div class="border-t border-gray-200 dark:border-slate-700 p-4">'+
                                '<div class="flex space-x-3">'+
                                    '<button onclick="startRoleplayConversation()" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                        'Começar Conversa'+
                                    '</button>'+
                                    '<button onclick="endRoleplay()" class="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                        'Finalizar'+
                                    '</button>'+
                                '</div>'+
                            '</div>'+
                        '</div>';
                }

                // Iniciar conversa do role-play
                async function startRoleplayConversation() {
                    const messagesArea = document.getElementById('roleplay-messages');

                    try {
                        const response = await puter.ai.chat([
                            {
                                role: 'system',
                                content: 'You are a '+currentScenario.aiRole+'. '+currentScenario.context+' Start the conversation naturally and stay in character. Keep responses conversational and realistic.'
                            },
                            {
                                role: 'user',
                                content: 'Start the roleplay conversation.'
                            }
                        ]);

                        const aiMessage = response.message || response.content || "Hello! How can I help you today?";

                        const messageDiv = document.createElement('div');
                        messageDiv.className = 'flex justify-start';
                        messageDiv.innerHTML =
                            '<div class="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-4 py-2 rounded-lg max-w-md">'+
                                '<div class="font-medium text-sm mb-1">'+currentScenario.aiRole+'</div>'+
                                '<div>'+aiMessage+'</div>'+
                            '</div>';

                        messagesArea.appendChild(messageDiv);
                        messagesArea.scrollTop = messagesArea.scrollHeight;

                    } catch (error) {
                        console.error('Erro ao iniciar roleplay:', error);
                    }
                }

                // Finalizar role-play
                function endRoleplay() {
                    showRoleplaySelection();
                }

                // Mostrar início do storytelling
                function showStorytellingStart() {
                    const contentArea = document.getElementById('challenge-content');
                    const randomPrompt = storyPrompts[Math.floor(Math.random() * storyPrompts.length)];

                    contentArea.innerHTML =
                        '<div class="h-full flex flex-col p-6">'+
                            '<div class="flex items-center justify-between mb-4">'+
                                '<h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200">📚 Storytelling Colaborativo</h3>'+
                                '<button onclick="selectChallengeType(null)" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">'+
                                    '← Voltar'+
                                '</button>'+
                            '</div>'+
                            '<div class="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 mb-4">'+
                                '<h4 class="font-semibold text-purple-800 dark:text-purple-300 mb-2">Como funciona:</h4>'+
                                '<p class="text-purple-700 dark:text-purple-400 text-sm">'+
                                    'A IA começará uma história e você continuará! Cada um adiciona uma parte, criando uma narrativa única e divertida.'+
                                '</p>'+
                            '</div>'+
                            '<div class="flex-1 bg-gray-50 dark:bg-slate-700 rounded-lg p-4 mb-4">'+
                                '<h4 class="font-semibold text-gray-800 dark:text-gray-200 mb-2">Início da História:</h4>'+
                                '<p class="text-gray-700 dark:text-gray-300 italic" id="story-prompt">'+randomPrompt+'</p>'+
                            '</div>'+
                            '<div class="flex space-x-3">'+
                                '<button onclick="startStorytelling()" class="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                    'Começar História'+
                                '</button>'+
                                '<button onclick="showStorytellingStart()" class="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                    '🎲 Nova História'+
                                '</button>'+
                            '</div>'+
                        '</div>';
                }

                // Iniciar storytelling
                function startStorytelling() {
                    const prompt = document.getElementById('story-prompt').textContent;
                    storyParts = [prompt];

                    const contentArea = document.getElementById('challenge-content');
                    contentArea.innerHTML =
                        '<div class="h-full flex flex-col">'+
                            '<div class="bg-purple-50 dark:bg-purple-900/20 border-b border-purple-200 dark:border-purple-800 p-4">'+
                                '<div class="flex items-center justify-between">'+
                                    '<h3 class="text-lg font-semibold text-purple-800 dark:text-purple-300">📚 Nossa História</h3>'+
                                    '<button onclick="showStorytellingStart()" class="text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200">'+
                                        '← Nova História'+
                                    '</button>'+
                                '</div>'+
                            '</div>'+
                            '<div id="story-content" class="flex-1 p-4 overflow-y-auto">'+
                                '<div class="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-3 mb-3">'+
                                    '<div class="font-medium text-sm text-purple-600 dark:text-purple-400 mb-1">Início da História</div>'+
                                    '<div class="text-purple-800 dark:text-purple-300">'+prompt+'</div>'+
                                '</div>'+
                            '</div>'+
                            '<div class="border-t border-gray-200 dark:border-slate-700 p-4">'+
                                '<div class="flex flex-col space-y-3">'+
                                    '<textarea id="story-input" placeholder="Continue a história..." class="w-full h-20 px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 resize-none"></textarea>'+
                                    '<div class="flex space-x-3">'+
                                        '<button onclick="addStoryPart()" class="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                            'Adicionar à História'+
                                        '</button>'+
                                        '<button onclick="finishStory()" class="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors">'+
                                            'Finalizar História'+
                                        '</button>'+
                                    '</div>'+
                                '</div>'+
                            '</div>'+
                        '</div>';
                }

                // Adicionar parte à história
                async function addStoryPart() {
                    const storyInput = document.getElementById('story-input');
                    const userPart = storyInput.value.trim();

                    if (!userPart) {
                        alert('Por favor, escreva algo para continuar a história!');
                        return;
                    }

                    storyParts.push(userPart);
                    storyInput.value = '';

                    // Adicionar parte do usuário
                    const storyContent = document.getElementById('story-content');
                    const userDiv = document.createElement('div');
                    userDiv.className = 'bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3 mb-3';
                    userDiv.innerHTML =
                        '<div class="font-medium text-sm text-blue-600 dark:text-blue-400 mb-1">Você</div>'+
                        '<div class="text-blue-800 dark:text-blue-300">'+userPart+'</div>';
                    storyContent.appendChild(userDiv);

                    // Gerar continuação da IA
                    try {
                        const response = await puter.ai.chat([
                            {
                                role: 'system',
                                content: 'You are helping create a collaborative story. Continue the story naturally based on what has been written so far. Keep it engaging and add interesting plot developments. Write 2-3 sentences.'
                            },
                            {
                                role: 'user',
                                content: 'Story so far: ' + storyParts.join(' ') + '\\n\\nContinue the story:'
                            }
                        ]);

                        const aiPart = response.message || response.content || "And then something unexpected happened...";
                        storyParts.push(aiPart);

                        const aiDiv = document.createElement('div');
                        aiDiv.className = 'bg-green-100 dark:bg-green-900/30 rounded-lg p-3 mb-3';
                        aiDiv.innerHTML =
                            '<div class="font-medium text-sm text-green-600 dark:text-green-400 mb-1">IA</div>'+
                            '<div class="text-green-800 dark:text-green-300">'+aiPart+'</div>';
                        storyContent.appendChild(aiDiv);

                        storyContent.scrollTop = storyContent.scrollHeight;

                    } catch (error) {
                        console.error('Erro ao gerar continuação da história:', error);
                    }
                }

                // Finalizar história
                function finishStory() {
                    const storyContent = document.getElementById('story-content');
                    const finalDiv = document.createElement('div');
                    finalDiv.className = 'bg-yellow-100 dark:bg-yellow-900/30 rounded-lg p-3 mb-3 text-center';
                    finalDiv.innerHTML =
                        '<div class="font-medium text-yellow-800 dark:text-yellow-300">🎉 História Finalizada!</div>'+
                        '<div class="text-sm text-yellow-700 dark:text-yellow-400 mt-1">Parabéns! Vocês criaram uma história incrível juntos!</div>';
                    storyContent.appendChild(finalDiv);
                    storyContent.scrollTop = storyContent.scrollHeight;
                }
            </script>
        `;

        await puter.ui.createWindow({
            title: 'Desafios Criativos - Fala_Comigo',
            width: 800,
            height: 650,
            resizable: true,
            content: creativeChallengesContent
        });

        console.log('✅ Janela Desafios Criativos criada com sucesso');

    } catch (error) {
        console.error('❌ Erro ao abrir Desafios Criativos:', error);
        alert('Erro ao abrir Desafios Criativos. Tente novamente.');
    }
}

// Função global para mostrar estatísticas
async function showStatistics() {
    if (!window.falaComigo || !window.falaComigo.isAuthenticated) {
        alert('Faça login para ver suas estatísticas de uso!');
        return;
    }

    try {
        const stats = await window.falaComigo.getUsageStatistics();

        if (!stats) {
            alert('Nenhuma estatística disponível ainda. Use a aplicação para gerar dados!');
            return;
        }

        const statsContent = `
            <div class="h-full bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-900 dark:to-indigo-900 p-6">
                <div class="max-w-4xl mx-auto h-full">
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                            📊 Suas Estatísticas de Aprendizado
                        </h2>
                        <p class="text-gray-600 dark:text-gray-400">
                            Acompanhe seu progresso no aprendizado de inglês
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <!-- Total de Conversas -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                            <div class="flex items-center">
                                <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">${stats.totalConversations}</p>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Total de Conversas</p>
                                </div>
                            </div>
                        </div>

                        <!-- Dúvidas Rápidas -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                            <div class="flex items-center">
                                <div class="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">${stats.appUsage.quick_query || 0}</p>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Dúvidas Rápidas</p>
                                </div>
                            </div>
                        </div>

                        <!-- Prática de Conversação -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                            <div class="flex items-center">
                                <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">${stats.appUsage.conversation || 0}</p>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Conversações</p>
                                </div>
                            </div>
                        </div>

                        <!-- Desafios Criativos -->
                        <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                            <div class="flex items-center">
                                <div class="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center mr-4">
                                    <svg class="w-6 h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                                    </svg>
                                </div>
                                <div>
                                    <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">${stats.appUsage.creative_challenges || 0}</p>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Desafios Criativos</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Atividade Diária -->
                    <div class="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-slate-700">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">📅 Atividade Recente</h3>
                        <div class="space-y-2">
                            ${Object.entries(stats.dailyUsage).slice(-7).map(([date, count]) => `
                                <div class="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                                    <span class="text-gray-700 dark:text-gray-300">${new Date(date).toLocaleDateString('pt-BR')}</span>
                                    <span class="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-full text-sm">${count} conversas</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

        await puter.ui.createWindow({
            title: 'Estatísticas - Fala_Comigo',
            width: 900,
            height: 600,
            resizable: true,
            content: statsContent
        });

    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        alert('Erro ao carregar estatísticas: ' + error.message);
    }
}

// Inicializar aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Aguardar o Puter.js carregar completamente
    if (typeof puter !== 'undefined') {
        window.falaComigo = new FalaComigo();
    } else {
        // Aguardar o Puter.js carregar
        const checkPuter = setInterval(() => {
            if (typeof puter !== 'undefined') {
                clearInterval(checkPuter);
                window.falaComigo = new FalaComigo();
            }
        }, 100);
    }
});
