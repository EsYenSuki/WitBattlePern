import { useRef, useState } from 'react';

/**
 * WebRTC preparation hook (skeleton).
 *
 * This hook defines the intended API and local state placeholders.
 * It does NOT request media permissions, create real offers/answers,
 * or perform SDP/ICE exchange yet.
 */
export function useWebRTC() {
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);

  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const initializePeerConnection = () => {
    console.log('[webrtc] initializePeerConnection() placeholder');
    // Placeholder: create RTCPeerConnection and attach event handlers.
    setConnectionStatus('initialized-placeholder');
  };

  const createOffer = async () => {
    console.log('[webrtc] createOffer() placeholder');
    // Placeholder: create SDP offer and emit via signaling.
    return null;
  };

  const handleOffer = async (_offerPayload) => {
    console.log('[webrtc] handleOffer() placeholder', _offerPayload);
    // Placeholder: set remote description and create answer.
  };

  const handleAnswer = async (_answerPayload) => {
    console.log('[webrtc] handleAnswer() placeholder', _answerPayload);
    // Placeholder: set remote description from answer.
  };

  const handleIceCandidate = async (_candidatePayload) => {
    console.log('[webrtc] handleIceCandidate() placeholder', _candidatePayload);
    // Placeholder: add ICE candidate to peer connection.
  };

  const closeConnection = () => {
    console.log('[webrtc] closeConnection() placeholder');
    // Placeholder: stop tracks, close peer connection, reset refs/state.
    peerConnectionRef.current = null;
    localStreamRef.current = null;
    remoteStreamRef.current = null;
    setConnectionStatus('closed');
  };

  return {
    // State
    connectionStatus,
    errorMessage,

    // Refs (for future attachment to <video> elements / connection management)
    peerConnectionRef,
    localStreamRef,
    remoteStreamRef,

    // Methods (placeholders)
    initializePeerConnection,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    closeConnection,

    // Setter exposed for future use / debugging in skeleton
    setErrorMessage,
  };
}
