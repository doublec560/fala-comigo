// Fala_Comigo - Sistema de APIs de Voz
// Integração com Speech-to-Text e Text-to-Speech

class VoiceAPIManager {
    constructor() {
        this.speechRecognition = null;
        this.speechSynthesis = window.speechSynthesis;
        this.isListening = false;
        this.voices = [];
        this.currentVoiceSettings = {
            gender: 'female',
            accent: 'american',
            speed: 1.0,
            pitch: 1.0
        };
        
        this.init();
    }

    // Inicializar APIs de voz
    init() {
        this.initSpeechRecognition();
        this.loadVoices();
        
        // Recarregar vozes quando disponíveis
        this.speechSynthesis.onvoiceschanged = () => {
            this.loadVoices();
        };
    }

    // Inicializar Speech Recognition (Speech-to-Text)
    initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window) {
            this.speechRecognition = new webkitSpeechRecognition();
        } else if ('SpeechRecognition' in window) {
            this.speechRecognition = new SpeechRecognition();
        } else {
            console.warn('Speech Recognition não suportado neste navegador');
            return;
        }

        // Configurações do Speech Recognition
        this.speechRecognition.continuous = false;
        this.speechRecognition.interimResults = false;
        this.speechRecognition.lang = 'en-US'; // Inglês americano por padrão
        this.speechRecognition.maxAlternatives = 1;

        console.log('✅ Speech Recognition inicializado');
    }

    // Carregar vozes disponíveis
    loadVoices() {
        this.voices = this.speechSynthesis.getVoices();
        console.log(`📢 ${this.voices.length} vozes carregadas`);
        
        // Filtrar vozes em inglês
        this.englishVoices = this.voices.filter(voice => 
            voice.lang.startsWith('en')
        );
        
        console.log(`🇺🇸 ${this.englishVoices.length} vozes em inglês disponíveis`);
    }

    // Obter melhor voz baseada nas configurações
    getBestVoice(settings = null) {
        if (!settings) settings = this.currentVoiceSettings;
        
        let bestVoice = null;
        const { gender, accent } = settings;

        // Prioridades de busca por sotaque
        const accentPriorities = {
            'american': ['US', 'United States'],
            'british': ['GB', 'UK', 'United Kingdom'],
            'australian': ['AU', 'Australia']
        };

        const priorities = accentPriorities[accent] || accentPriorities['american'];

        // Buscar voz ideal
        for (const priority of priorities) {
            const matchingVoices = this.englishVoices.filter(voice => 
                voice.lang.includes(priority) || voice.name.includes(priority)
            );

            if (matchingVoices.length > 0) {
                // Tentar filtrar por gênero (aproximação baseada no nome)
                const genderFiltered = matchingVoices.filter(voice => {
                    const name = voice.name.toLowerCase();
                    if (gender === 'female') {
                        return name.includes('female') || name.includes('woman') || 
                               name.includes('samantha') || name.includes('susan') || 
                               name.includes('karen') || name.includes('moira');
                    } else {
                        return name.includes('male') || name.includes('man') || 
                               name.includes('daniel') || name.includes('alex') || 
                               name.includes('tom') || name.includes('fred');
                    }
                });

                bestVoice = genderFiltered.length > 0 ? genderFiltered[0] : matchingVoices[0];
                break;
            }
        }

        // Fallback para primeira voz em inglês
        if (!bestVoice && this.englishVoices.length > 0) {
            bestVoice = this.englishVoices[0];
        }

        return bestVoice;
    }

    // Converter texto em fala (Text-to-Speech)
    async speakText(text, settings = null) {
        return new Promise((resolve, reject) => {
            if (!text || text.trim() === '') {
                reject(new Error('Texto vazio'));
                return;
            }

            // Parar qualquer fala em andamento
            this.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            const voiceSettings = settings || this.currentVoiceSettings;

            // Configurar voz
            const selectedVoice = this.getBestVoice(voiceSettings);
            if (selectedVoice) {
                utterance.voice = selectedVoice;
                console.log(`🗣️ Usando voz: ${selectedVoice.name} (${selectedVoice.lang})`);
            }

            // Configurar parâmetros
            utterance.rate = voiceSettings.speed;
            utterance.pitch = voiceSettings.pitch;
            utterance.volume = 1.0;

            // Event listeners
            utterance.onstart = () => {
                console.log('🎵 Iniciando síntese de voz');
            };

            utterance.onend = () => {
                console.log('✅ Síntese de voz concluída');
                resolve();
            };

            utterance.onerror = (event) => {
                console.error('❌ Erro na síntese de voz:', event.error);
                reject(new Error(`Erro na síntese de voz: ${event.error}`));
            };

            // Iniciar síntese
            this.speechSynthesis.speak(utterance);
        });
    }

    // Converter fala em texto (Speech-to-Text)
    async listenForSpeech(options = {}) {
        return new Promise((resolve, reject) => {
            if (!this.speechRecognition) {
                reject(new Error('Speech Recognition não disponível'));
                return;
            }

            if (this.isListening) {
                reject(new Error('Já está ouvindo'));
                return;
            }

            // Configurar opções
            const {
                language = 'en-US',
                timeout = 10000,
                continuous = false
            } = options;

            this.speechRecognition.lang = language;
            this.speechRecognition.continuous = continuous;

            // Timeout de segurança
            const timeoutId = setTimeout(() => {
                this.speechRecognition.stop();
                this.isListening = false;
                reject(new Error('Timeout: Nenhuma fala detectada'));
            }, timeout);

            // Event listeners
            this.speechRecognition.onstart = () => {
                this.isListening = true;
                console.log('🎤 Iniciando reconhecimento de voz');
            };

            this.speechRecognition.onresult = (event) => {
                clearTimeout(timeoutId);
                this.isListening = false;

                const result = event.results[0];
                if (result.isFinal) {
                    const transcript = result[0].transcript;
                    const confidence = result[0].confidence;
                    
                    console.log(`🎯 Texto reconhecido: "${transcript}" (confiança: ${confidence})`);
                    
                    resolve({
                        transcript: transcript,
                        confidence: confidence,
                        isFinal: true
                    });
                }
            };

            this.speechRecognition.onerror = (event) => {
                clearTimeout(timeoutId);
                this.isListening = false;
                console.error('❌ Erro no reconhecimento de voz:', event.error);
                reject(new Error(`Erro no reconhecimento de voz: ${event.error}`));
            };

            this.speechRecognition.onend = () => {
                this.isListening = false;
                console.log('🔇 Reconhecimento de voz finalizado');
            };

            // Iniciar reconhecimento
            try {
                this.speechRecognition.start();
            } catch (error) {
                this.isListening = false;
                reject(error);
            }
        });
    }

    // Parar reconhecimento de voz
    stopListening() {
        if (this.speechRecognition && this.isListening) {
            this.speechRecognition.stop();
            this.isListening = false;
            console.log('⏹️ Reconhecimento de voz parado manualmente');
        }
    }

    // Parar síntese de voz
    stopSpeaking() {
        this.speechSynthesis.cancel();
        console.log('🔇 Síntese de voz parada');
    }

    // Atualizar configurações de voz
    updateVoiceSettings(newSettings) {
        this.currentVoiceSettings = { ...this.currentVoiceSettings, ...newSettings };
        console.log('⚙️ Configurações de voz atualizadas:', this.currentVoiceSettings);
    }

    // Testar configurações de voz
    async testVoiceSettings(settings = null) {
        const testText = "Hello! This is a test of the voice settings. How do I sound?";
        try {
            await this.speakText(testText, settings);
            return true;
        } catch (error) {
            console.error('Erro ao testar voz:', error);
            return false;
        }
    }

    // Obter informações sobre vozes disponíveis
    getAvailableVoices() {
        return {
            total: this.voices.length,
            english: this.englishVoices.length,
            voices: this.englishVoices.map(voice => ({
                name: voice.name,
                lang: voice.lang,
                gender: this.guessGender(voice.name),
                accent: this.guessAccent(voice.lang, voice.name)
            }))
        };
    }

    // Adivinhar gênero baseado no nome da voz
    guessGender(voiceName) {
        const name = voiceName.toLowerCase();
        const femaleIndicators = ['female', 'woman', 'samantha', 'susan', 'karen', 'moira', 'victoria', 'allison'];
        const maleIndicators = ['male', 'man', 'daniel', 'alex', 'tom', 'fred', 'david', 'aaron'];
        
        if (femaleIndicators.some(indicator => name.includes(indicator))) {
            return 'female';
        } else if (maleIndicators.some(indicator => name.includes(indicator))) {
            return 'male';
        }
        return 'unknown';
    }

    // Adivinhar sotaque baseado na linguagem e nome
    guessAccent(lang, name) {
        if (lang.includes('US') || name.includes('US')) return 'american';
        if (lang.includes('GB') || lang.includes('UK') || name.includes('UK')) return 'british';
        if (lang.includes('AU') || name.includes('AU')) return 'australian';
        return 'american'; // padrão
    }

    // Verificar suporte do navegador
    static checkBrowserSupport() {
        const support = {
            speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
            speechSynthesis: 'speechSynthesis' in window,
            mediaRecorder: 'MediaRecorder' in window,
            getUserMedia: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices
        };

        console.log('🔍 Suporte do navegador:', support);
        return support;
    }
}

// Instância global do gerenciador de voz
window.voiceAPI = new VoiceAPIManager();

// Verificar suporte ao carregar
VoiceAPIManager.checkBrowserSupport();
