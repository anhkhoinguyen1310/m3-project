import { useEffect, useRef } from 'react';
import { useParticipantWebSocket } from './hooks/useParticipantWebSocket';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import './App.css';

function App() {
    const { status, questions } = useParticipantWebSocket();
    const { speak, stop, isSpeaking, isSupported } = useSpeechSynthesis();
    const processedIdsRef = useRef(new Set<number>());

    // Auto-speak new questions
    useEffect(() => {
        questions.forEach((question) => {
            if (!processedIdsRef.current.has(question.createdAt)) {
                processedIdsRef.current.add(question.createdAt);
                speak(question.text);
            }
        });
    }, [questions, speak]);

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
                return '✓ Ready';
            case 'connecting':
                return 'Connecting...';
            case 'error':
                return 'Error';
            default:
                return 'Disconnected';
        }
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <div className="container">
            <div className="card">
                <div className="header">
                    <h1>🎧 Participant</h1>
                    <div className="status" style={{ backgroundColor: getStatusColor() }}>
                        {getStatusText()}
                    </div>
                </div>

                {!isSupported && (
                    <div className="error-banner">
                        Speech synthesis is not supported in your browser
                    </div>
                )}

                <div className="content">
                    {status === 'connected' && questions.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">👂</div>
                            <p>Listening for questions...</p>
                            <p className="empty-subtitle">
                                Waiting for the reviewer to send items
                            </p>
                        </div>
                    )}

                    {questions.length > 0 && (
                        <div className="questions-feed">
                            <div className="feed-header">
                                <h2>Clarifying Questions</h2>
                                {isSpeaking && (
                                    <div className="speaking-indicator">
                                        <span className="pulse-dot"></span>
                                        Speaking...
                                    </div>
                                )}
                            </div>

                            <div className="messages">
                                {questions.map((question, index) => (
                                    <div key={question.createdAt} className="message">
                                        <div className="message-header">
                                            <span className="message-number">#{index + 1}</span>
                                            <span className="message-time">
                                                {formatTime(question.createdAt)}
                                            </span>
                                        </div>
                                        <div className="message-text">{question.text}</div>
                                    </div>
                                ))}
                            </div>

                            {isSpeaking && (
                                <button className="stop-button" onClick={stop}>
                                    🛑 Stop Speaking
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;
