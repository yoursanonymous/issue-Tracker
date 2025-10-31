import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Upload } from 'lucide-react';

function VoiceRecorder({ issueId }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event) => {
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        setTranscript(transcriptText);
      };
    }
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      if (SpeechRecognition && recognitionRef.current) {
        recognitionRef.current.start();
      }
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Microphone access denied or not available');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      setIsRecording(false);
    }
  };

  const uploadAudio = async () => {
    if (!audioBlob) return;
    
    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    
    try {
      const { data } = await fetch(`/api/issues/${issueId}/attachments`, {
        method: 'POST',
        body: formData,
      }).then(res => res.json());
      
      if (transcript) {
        setSummary(transcript);
      }
      
      alert('Voice recording uploaded successfully!');
      setAudioBlob(null);
      setAudioUrl(null);
      setTranscript('');
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload recording');
    }
  };

  const isSupported = () => {
    return typeof MediaRecorder !== 'undefined';
  };

  if (!isSupported()) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Voice Recorder</h3>
        <p className="text-gray-500 text-center py-4">Voice recording is not supported in your browser.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Voice Recorder</h3>
      
      {!isRecording && !audioBlob && (
        <button
          onClick={startRecording}
          className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
        >
          <Mic className="w-5 h-5" />
          Start Recording
        </button>
      )}

      {isRecording && (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <div className="animate-pulse bg-red-500 w-4 h-4 rounded-full"></div>
            <span className="text-red-600 font-medium">Recording...</span>
          </div>
          
          {transcript && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">{transcript}</p>
            </div>
          )}
          
          <button
            onClick={stopRecording}
            className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition"
          >
            <Square className="w-5 h-5" />
            Stop Recording
          </button>
        </div>
      )}

      {audioUrl && !isRecording && (
        <div className="space-y-4">
          <audio controls src={audioUrl} className="w-full" />
          {transcript && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">{transcript}</p>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={uploadAudio}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              <Upload className="w-5 h-5" />
              Upload Recording
            </button>
            <button
              onClick={() => {
                setAudioBlob(null);
                setAudioUrl(null);
                setTranscript('');
              }}
              className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Discard
            </button>
          </div>
        </div>
      )}

      {summary && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">{summary}</p>
        </div>
      )}
    </div>
  );
}

export default VoiceRecorder;


