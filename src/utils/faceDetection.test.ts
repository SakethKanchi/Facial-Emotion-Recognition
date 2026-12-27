import { formatEmotions } from './faceDetection';

test('ranks expressions by probability and formats them as percentages', () => {
    expect(formatEmotions({ neutral: 0.208, happy: 0.751, sad: 0.041 }))
        .toBe('happy (75.1%), neutral (20.8%), sad (4.1%)');
});
