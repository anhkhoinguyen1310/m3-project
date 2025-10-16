import { useEffect, useRef, useState } from 'react';

interface SpeechQueueItem {
    text: string;
    id: number;
}

export function useSpeechSynthesis() {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isSupported] = useState(() => 'speechSynthesis' in window);
    const queueRef = useRef<SpeechQueueItem[]>([]);
    const currentIdRef = useRef(0);

    useEffect(() => {
        if (!isSupported) return;

        const handleEnd = () => {
            setIsSpeaking(false);
            // Process next item in queue
            setTimeout(() => processQueue(), 100);
        };

        const handleStart = () => {
            setIsSpeaking(true);
        };

        // Add event listeners to track speech state
        window.speechSynthesis.addEventListener('end', handleEnd);
        window.speechSynthesis.addEventListener('start', handleStart);

        return () => {
            window.speechSynthesis.cancel();
            window.speechSynthesis.removeEventListener('end', handleEnd);
            window.speechSynthesis.removeEventListener('start', handleStart);
        };
    }, [isSupported]);

    const processQueue = () => {
        if (!isSupported) return;

        // Check if already speaking
        if (window.speechSynthesis.speaking) {
            return;
        }

        // Get next item from queue
        const nextItem = queueRef.current.shift();
        if (!nextItem) {
            setIsSpeaking(false);
            return;
        }

        // Create and speak utterance
        const utterance = new SpeechSynthesisUtterance(nextItem.text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';

        utterance.onend = () => {
            setIsSpeaking(false);
            // Process next after a small delay
            setTimeout(() => processQueue(), 100);
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            setIsSpeaking(false);
            setTimeout(() => processQueue(), 100);
        };

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
    };

    const speak = (text: string) => {
        if (!isSupported || !text) return;

        // Add to queue
        queueRef.current.push({
            text,
            id: currentIdRef.current++,
        });

        // Start processing if not already speaking
        if (!window.speechSynthesis.speaking) {
            processQueue();
        }
    };

    const stop = () => {
        if (!isSupported) return;
        queueRef.current = [];
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    return {
        speak,
        stop,
        isSpeaking,
        isSupported,
    };
}
