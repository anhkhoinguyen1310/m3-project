import { useState, useEffect } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import './App.css';

function App() {
    const { status, error: wsError, sendFollowUp } = useWebSocket();
    const {
        isListening,
        transcript,
        error: speechError,
        startListening,
        stopListening,
        isSupported,
    } = useSpeechRecognition();

    const [textInput, setTextInput] = useState('');
    const [lastSent, setLastSent] = useState<string[]>([]);
    const [sending, setSending] = useState(false);

    // Auto-send when transcript is available
    useEffect(() => {
        if (transcript && !isListening) {
            handleSend(transcript);
        }
    }, [transcript, isListening]);

    const normalizeInput = (input: string): string[] => {
        return input
            .split(',')
            .map((item) => item.trim())
            .filter((item) => item.length > 0);
    };

    const handleSend = (input: string) => {
        if (!input.trim() || status !== 'connected') return;

        const items = normalizeInput(input);
        if (items.length === 0) return;

        setSending(true);
        sendFollowUp(items);
        setLastSent(items);
        setTextInput('');

        // Reset sending state after a delay
        setTimeout(() => setSending(false), 1000);
    };

    const handleTextSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSend(textInput);
    };

    const getStatusColor = () => {
        switch (status) {
            case 'connected':
                return '#10b981';
            case 'connecting':
                return '#f59e0b';
            case 'error':
                return '#ef4444';
            default:
                return '#6b7280';
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'connected':
                return 'Connected';
            case 'connecting':
                return 'Connecting...';
            case 'error':
                return 'Error';
            default:
                return 'Disconnected';
        }
    };

    return (
        <div className="container">
            <div className="card">
                <div className="header">
                    <h1>👤 Reviewer</h1>
                    <div className="status" style={{ backgroundColor: getStatusColor() }}>
                        {getStatusText()}
                    </div>
                </div>

                {(wsError || speechError) && (
                    <div className="error-banner">
                        {wsError || speechError}
                    </div>
                )}

                <div className="content">
                    <p className="description">
                        Speak a list of items separated by commas, or type them below.
                    </p>

                    {/* Voice Input */}
                    <div className="voice-section">
                        <button
                            className={`mic-button ${isListening ? 'listening' : ''}`}
                            onClick={isListening ? stopListening : startListening}
                            disabled={!isSupported || status !== 'connected'}
                            title={
                                !isSupported
                                    ? 'Speech recognition not supported'
                                    : status !== 'connected'
                                        ? 'Not connected to server'
                                        : isListening
                                            ? 'Stop recording'
                                            : 'Start recording'
                            }
                        >
                            <svg
                                width="32"
                                height="32"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                <line x1="12" y1="19" x2="12" y2="23" />
                                <line x1="8" y1="23" x2="16" y2="23" />
                            </svg>
                        </button>
                        {isListening && <div className="pulse" />}
                    </div>

                    {transcript && (
                        <div className="transcript">
                            <strong>Heard:</strong> {transcript}
                        </div>
                    )}

                    {/* Text Fallback */}
                    <form onSubmit={handleTextSubmit} className="text-form">
                        <input
                            type="text"
                            className="text-input"
                            placeholder="Or type items separated by commas..."
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            disabled={status !== 'connected'}
                        />
                        <button
                            type="submit"
                            className="send-button"
                            disabled={!textInput.trim() || status !== 'connected' || sending}
                        >
                            {sending ? 'Sending...' : 'Send'}
                        </button>
                    </form>

                    {/* Last Sent */}
                    {lastSent.length > 0 && (
                        <div className="last-sent">
                            <strong>✅ Sent:</strong>
                            <ul>
                                {lastSent.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;
