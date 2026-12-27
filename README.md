<img src="docs/banner.webp" alt="Facial Emotion Recognition banner">

# Facial Emotion Recognition

A React and TypeScript app that detects faces in an uploaded image or webcam feed and displays predicted expressions, ages, and gender labels.

[Live demo](https://facial-emotion-recognition-two.vercel.app/)

![An uploaded image with a face box and expression scores](docs/image-upload.webp)

## Features

- Analyze a photo or start and stop live webcam analysis.
- Draw face boxes and expression labels on the image or video.
- List estimates for each detected face.

## How it works

The browser runs pretrained face-api.js models. The app loads the model weights from `public/models/`, then resizes the results to fit a canvas overlay. Images and webcam frames are processed in the browser.

## Run it

```sh
npm ci
npm start
```

Open `http://localhost:3000`. Upload a sample from `images/` or allow camera access. The models are included; there is nothing else to download. Run `npm run build` to make a production bundle through Create React App.

## Project structure

- `src/components/`: image upload and webcam panels.
- `src/utils/`: model loading, detection, and drawing.
- `public/models/`: pretrained model files.
- `images/`: sample photos and earlier screenshots.

## Limits

Predictions can be wrong, especially for small or obscured faces. Expression scores do not measure how a person feels. Webcam mode needs browser permission and a secure context such as localhost or HTTPS.

## Credits

[face-api.js](https://github.com/justadudewhohacks/face-api.js) supplies the pretrained models. This app does not train a model.
