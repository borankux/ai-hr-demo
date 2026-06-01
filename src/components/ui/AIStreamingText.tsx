import { useState, useEffect, useRef } from 'react';

interface AIStreamingTextProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  isStreaming: boolean;
}

export default function AIStreamingText({
  text,
  speed = 30,
  onComplete,
  isStreaming,
}: AIStreamingTextProps) {
  const [displayed, setDisplayed] = useState('');
  const indexRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Reset when text changes
    if (!isStreaming) {
      setDisplayed(text);
      return;
    }

    setDisplayed('');
    indexRef.current = 0;

    intervalRef.current = setInterval(() => {
      indexRef.current += 1;
      if (indexRef.current >= text.length) {
        setDisplayed(text);
        if (intervalRef.current) clearInterval(intervalRef.current);
        onComplete?.();
        return;
      }
      setDisplayed(text.slice(0, indexRef.current));
    }, speed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text, speed, isStreaming, onComplete]);

  const isComplete = displayed.length === text.length;

  return (
    <span className="font-mono text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
      {displayed}
      {!isComplete && (
        <span className="inline-block w-[2px] h-[1em] ml-0.5 bg-blue-400 animate-pulse align-middle" />
      )}
    </span>
  );
}
