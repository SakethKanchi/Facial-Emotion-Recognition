import React, { useRef, useCallback, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import { loadModels } from '../utils/loadModels';
import { detectFaces, drawFaces, formatAgeAndGender, formatEmotions } from '../utils/faceDetection';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { setDetectedFaces, setStreaming } from '../redux/webcamSlice';

const WebcamFeed: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dispatch = useDispatch();
    const streaming = useSelector((state: RootState) => state.webcam.isStreaming);
    const detectedFaces = useSelector((state: RootState) => state.webcam.detectedFaces);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startWebcam = async () => {
        try {
            await loadModels();

            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                streamRef.current = stream;
                videoRef.current.srcObject = stream;
                dispatch(setStreaming(true));
            } else {
                stream.getTracks().forEach(track => track.stop());
            }
        } catch (err) {
            console.error("Error accessing webcam:", err);
        }
    };

    const stopWebcam = useCallback(() => {
        if (intervalRef.current !== null) clearInterval(intervalRef.current);
        intervalRef.current = null;

        streamRef.current?.getTracks().forEach(track => track.stop());
        streamRef.current = null;

        if (videoRef.current) videoRef.current.srcObject = null;
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext("2d");
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }

        dispatch(setStreaming(false));
        dispatch(setDetectedFaces([]));
    }, [dispatch]);

    const handleVideoPlay = () => {
        if (intervalRef.current !== null) return;
        let detecting = false;

        const id = setInterval(async () => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (!video || !canvas || detecting) return;

            detecting = true;
            try {
                const detections = await detectFaces(video);
                if (intervalRef.current !== id) return;

                const resized = drawFaces(canvas, {
                    width: video.videoWidth,
                    height: video.videoHeight,
                }, detections);

                resized.forEach(result => {
                    new faceapi.draw.DrawBox(result.detection.box, {
                        label: formatAgeAndGender(result)
                    }).draw(canvas);
                });

                dispatch(setDetectedFaces(
                    resized.map(({ age, gender, genderProbability, expressions, detection }) => ({
                        age, gender, genderProbability, expressions, box: detection.box
                    }))
                ));
            } catch (error) {
                console.error('Could not analyze webcam frame:', error);
            } finally {
                detecting = false;
            }
        }, 100);

        intervalRef.current = id;
    };

    useEffect(() => stopWebcam, [stopWebcam]);

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-body">
                <h2 className="card-title">Live Webcam Feed</h2>
                <div className="position-relative">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        width="100%"
                        height="auto"
                        onPlay={handleVideoPlay}
                        className="rounded w-100"
                    />
                    <canvas
                        ref={canvasRef}
                        width="640"
                        height="480"
                        className="position-absolute top-0 start-0 w-100 h-100"
                        style={{ pointerEvents: 'none' }}
                    />
                </div>

                <div className="mt-3">
                    {!streaming ? (
                        <button className="btn btn-primary" onClick={startWebcam}>
                            Start Webcam
                        </button>
                    ) : (
                        <button className="btn btn-danger" onClick={stopWebcam}>
                            Stop Webcam
                        </button>
                    )}
                </div>

                {detectedFaces.length > 0 && (
                    <div className="mt-4">
                        <h5>Detected Faces</h5>
                        {detectedFaces.map((face, i) => (
                            <div key={i} className="mb-2">
                                <strong>Face {i + 1}:</strong> {formatAgeAndGender(face)}<br />
                                <small className="text-muted">
                                    Emotions: {formatEmotions(face.expressions)}
                                </small>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WebcamFeed;
