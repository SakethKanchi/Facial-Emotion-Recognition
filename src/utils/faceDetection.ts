import * as faceapi from 'face-api.js';
import type { WithAge, WithGender, WithFaceExpressions, WithFaceDetection } from 'face-api.js';

type DetectedFace = WithAge<WithGender<WithFaceExpressions<WithFaceDetection<{}>>>>;

export async function detectFaces(input: HTMLImageElement | HTMLVideoElement) {
    return faceapi.detectAllFaces(input, new faceapi.TinyFaceDetectorOptions())
        .withFaceExpressions()
        .withAgeAndGender();
}

export function drawFaces(canvas: HTMLCanvasElement, size: { width: number; height: number }, detections: DetectedFace[]) {
    const dimensions = faceapi.matchDimensions(canvas, size);
    const resized = faceapi.resizeResults(detections, dimensions);
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    faceapi.draw.drawDetections(canvas, resized);
    faceapi.draw.drawFaceExpressions(canvas, resized);
    return resized;
}

export function formatAgeAndGender({ age, gender, genderProbability }: { age: number; gender: string; genderProbability: number }) {
    return `${Math.round(age)} yrs, ${gender} (${(genderProbability * 100).toFixed(1)}%)`;
}

export function formatEmotions(expressions: object) {
    return Object.entries(expressions)
        .sort((a, b) => b[1] - a[1])
        .map(([emotion, probability]) => `${emotion} (${(probability * 100).toFixed(1)}%)`)
        .join(', ');
}
