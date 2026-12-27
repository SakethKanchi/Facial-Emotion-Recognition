import React, { useRef, useState } from 'react';
import { detectFaces, drawFaces, formatAgeAndGender, formatEmotions } from '../utils/faceDetection';
import { loadModels } from '../utils/loadModels';

const ImageUpload: React.FC = () => {
    const imageRef = useRef<HTMLImageElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [faceInfo, setFaceInfo] = useState<string[]>([]);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const image = imageRef.current;
        const canvas = canvasRef.current;
        if (!image || !canvas) return;

        const url = URL.createObjectURL(file);
        image.src = url;
        setFaceInfo([]);
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);

        try {
            await image.decode();
            await loadModels();
            if (image.src !== url || imageRef.current !== image) return;

            const detections = await detectFaces(image);
            if (image.src !== url || imageRef.current !== image) return;

            const resized = drawFaces(canvas, image, detections);
            setFaceInfo(resized.map((face, i) =>
                `Face ${i + 1}: ${formatAgeAndGender(face)} — Emotions: ${formatEmotions(face.expressions)}`
            ));
        } catch (error) {
            if (image.src === url) console.error('Could not analyze image:', error);
        } finally {
            URL.revokeObjectURL(url);
        }
    };

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <h2 className="card-title">Upload Image</h2>
                <input type="file" className="form-control mb-3" accept="image/*" onChange={handleImageChange} />

                <div className="position-relative mt-3" style={{ display: 'inline-block' }}>
                    <img
                        ref={imageRef}
                        alt="Uploaded"
                        className="rounded"
                        style={{ maxWidth: '100%', height: 'auto' }}
                    />
                    <canvas
                        ref={canvasRef}
                        className="position-absolute top-0 start-0"
                        style={{ pointerEvents: 'none' }}
                    />
                </div>


                {faceInfo.length > 0 && (
                    <div className="mt-4">
                        <h5>Detected Faces</h5>
                        {faceInfo.map((text, i) => (
                            <p key={i} className="text-muted small">{text}</p>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
export default ImageUpload;