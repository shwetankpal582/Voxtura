import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Phone, Video, Mic, MicOff, VideoOff, PhoneOff } from 'lucide-react';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const { socket, onlineUsers } = useSocket();
    const [callAccepted, setCallAccepted] = useState(false);
    const [callEnded, setCallEnded] = useState(false);
    const [stream, setStream] = useState<MediaStream | null>(null);

    const [me, setMe] = useState('');
    const [idToCall, setIdToCall] = useState('');
    const [receivingCall, setReceivingCall] = useState(false);
    const [caller, setCaller] = useState('');
    const [callerSignal, setCallerSignal] = useState<any>(null);
    const [callName, setCallName] = useState('');
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    const myVideo = useRef<HTMLVideoElement>(null);
    const userVideo = useRef<HTMLVideoElement>(null);
    const connectionRef = useRef<RTCPeerConnection>();

    useEffect(() => {
        if (socket) {
            setMe(socket.id || '');

            socket.on('call-user', (data) => {
                setReceivingCall(true);
                setCaller(data.from);
                setCallName(data.name);
                setCallerSignal(data.signal);
            });
        }
    }, [socket]);

    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then((currentStream) => {
                setStream(currentStream);
                if (myVideo.current) {
                    myVideo.current.srcObject = currentStream;
                }
            });
    }, []);

    const callUser = (id: string) => {
        const peer = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ]
        });

        connectionRef.current = peer;

        stream?.getTracks().forEach(track => peer.addTrack(track, stream));

        peer.onicecandidate = (event) => {
            if (event.candidate) {
                socket?.emit('ice-candidate', {
                    to: id,
                    candidate: event.candidate
                });
            }
        };

        peer.ontrack = (event) => {
            if (userVideo.current) {
                userVideo.current.srcObject = event.streams[0];
            }
        };

        socket?.on('ice-candidate', ({ candidate }) => {
            peer.addIceCandidate(new RTCIceCandidate(candidate));
        });

        socket?.on('call-accepted', (signal) => {
            setCallAccepted(true);
            peer.setRemoteDescription(new RTCSessionDescription(signal));
        });

        peer.createOffer().then(offer => {
            peer.setLocalDescription(offer);
            socket?.emit('call-user', {
                userToCall: id,
                signalData: offer,
                from: me,
                name: user?.username
            });
        });
    };

    const answerCall = () => {
        setCallAccepted(true);
        const peer = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:global.stun.twilio.com:3478' }
            ]
        });

        connectionRef.current = peer;

        stream?.getTracks().forEach(track => peer.addTrack(track, stream));

        peer.onicecandidate = (event) => {
            if (event.candidate) {
                socket?.emit('ice-candidate', {
                    to: caller,
                    candidate: event.candidate
                });
            }
        };

        peer.ontrack = (event) => {
            if (userVideo.current) {
                userVideo.current.srcObject = event.streams[0];
            }
        };

        socket?.on('ice-candidate', ({ candidate }) => {
            peer.addIceCandidate(new RTCIceCandidate(candidate));
        });

        peer.setRemoteDescription(new RTCSessionDescription(callerSignal));

        peer.createAnswer().then(answer => {
            peer.setLocalDescription(answer);
            socket?.emit('answer-call', { signal: answer, to: caller });
        });
    };

    const leaveCall = () => {
        setCallEnded(true);
        connectionRef.current?.close();
        socket?.emit('end-call', { to: caller || idToCall });
        window.location.reload();
    };

    const toggleMute = () => {
        if (stream) {
            stream.getAudioTracks()[0].enabled = !stream.getAudioTracks()[0].enabled;
            setIsMuted(!stream.getAudioTracks()[0].enabled);
        }
    }

    const toggleVideo = () => {
        if (stream) {
            stream.getVideoTracks()[0].enabled = !stream.getVideoTracks()[0].enabled;
            setIsVideoOff(!stream.getVideoTracks()[0].enabled);
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4">
            <header className="flex justify-between items-center mb-8 p-4 bg-gray-800 rounded-lg">
                <h1 className="text-2xl font-bold">VideoChat</h1>
                <div className="flex items-center gap-4">
                    <span>Welcome, {user?.username}</span>
                    <button
                        onClick={logout}
                        className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Online Users List */}
                <div className="bg-gray-800 p-6 rounded-lg col-span-1">
                    <h2 className="text-xl font-bold mb-4">Online Users</h2>
                    <div className="space-y-2">
                        {onlineUsers.filter(u => u._id !== user?._id).map((u) => (
                            <div key={u._id} className="flex justify-between items-center p-3 bg-gray-700 rounded">
                                <span>{u.username}</span>
                                <button
                                    onClick={() => callUser(u.socketId)}
                                    className="bg-green-600 hover:bg-green-700 p-2 rounded-full"
                                >
                                    <Phone size={20} />
                                </button>
                            </div>
                        ))}
                        {onlineUsers.filter(u => u._id !== user?._id).length === 0 && (
                            <p className="text-gray-400">No other users online.</p>
                        )}
                    </div>
                </div>

                {/* Video Area */}
                <div className="bg-gray-800 p-6 rounded-lg col-span-1 md:col-span-2 flex flex-col items-center justify-center min-h-[400px]">
                    {receivingCall && !callAccepted ? (
                        <div className="text-center">
                            <h2 className="text-2xl mb-4">{callName} is calling...</h2>
                            <button
                                onClick={answerCall}
                                className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg text-xl font-bold animate-pulse"
                            >
                                Answer
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                            {/* My Video */}
                            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                                <video playsInline muted ref={myVideo} autoPlay className="w-full h-full object-cover transform scale-x-[-1]" />
                                <span className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-sm">You</span>
                            </div>
                            {/* User Video */}
                            {callAccepted && !callEnded && (
                                <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                                    <video playsInline ref={userVideo} autoPlay className="w-full h-full object-cover transform scale-x-[-1]" />
                                    <span className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-sm">{callName || 'User'}</span>
                                </div>
                            )}
                        </div>
                    )}

                    {callAccepted && !callEnded && (
                        <div className="mt-8 flex gap-4">
                            <button onClick={toggleMute} className={`p-4 rounded-full hover:bg-gray-600 ${isMuted ? 'bg-red-500' : 'bg-gray-700'}`}>
                                {isMuted ? <MicOff /> : <Mic />}
                            </button>
                            <button onClick={toggleVideo} className={`p-4 rounded-full hover:bg-gray-600 ${isVideoOff ? 'bg-red-500' : 'bg-gray-700'}`}>
                                {isVideoOff ? <VideoOff /> : <Video />}
                            </button>
                            <button onClick={leaveCall} className="p-4 bg-red-600 rounded-full hover:bg-red-700"><PhoneOff /></button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
