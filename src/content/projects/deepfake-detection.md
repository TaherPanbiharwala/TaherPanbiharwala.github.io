---
title: Deepfake Detection
kicker: Securing digital identities with Meso-4
summary: A Meso-4 network that labels face images as real or deepfake, fine-tuned from pre-trained weights to 94.43% test accuracy. A five-person team project at the NUS summer school.
date: Jun – Jul 2024
sortDate: 2024-07-01
context: Team project (Team 8, five people) · NUS summer school, Singapore · Keras, TensorFlow and Flask
order: 5
cluster: vision
glyph: meso
skills: [python, computer-vision, keras, tensorflow, flask, jupyter]
# Results as on the résumé and the GitHub README; data sizes from the repo's notebook.
metrics:
  - { value: '94.43%', label: test accuracy }
  - { value: '88.9%', label: validation accuracy }
links:
  - { label: Code, href: 'https://github.com/TaherPanbiharwala/Deepfake-Detection', icon: 'si:github' }
  - { label: NUS summer school, href: '/experience/nus', icon: 'school' }
---

## The problem

A deepfake is an image, video or audio clip made with deep learning to show someone saying or doing something they never did. Deepfakes put digital identities at risk: they spread misinformation and make identity theft and fraud easier, and older detection methods struggle to keep up. Our team set out to build a detector that is both accurate and efficient.

## The model

We used Meso-4 from the [MesoNet paper](https://arxiv.org/abs/1809.00888), a convolutional network built for spotting deepfakes.

- **Four convolutional layers**, each followed by batch normalisation and max-pooling, look at mid-sized ("mesoscopic") detail, where the artefacts of deepfake generation show up.
- **Dropout** keeps the small network from overfitting.
- **Fully connected layers** turn those features into a single real-or-fake score.

Because the network is small, it trains and runs quickly.

## Training

- **Start from pre-trained weights.** We loaded the published Meso-4 weights.
- **Fine-tune.** We unfroze the last four layers and kept dropout in place to prevent overfitting.
- **Augment the data.** Training images were rescaled, sheared, zoomed and flipped horizontally to add variety.
- **Tune.** We tuned the hyperparameters, and training stopped early once the validation loss stopped improving.

The model was fine-tuned on 19,202 real and deepfake face images and checked on 2,200 validation images, all at 256 × 256 pixels.

## Results

With the pre-trained weights and hyperparameter tuning, the model reached 94.43% accuracy on the test set and 88.9% on the validation set. For the demo we used Flask, HTML and CSS to show the model's verdict on an image: real or deepfake.

## Where it could be used

- **Social media platforms:** flag and remove manipulated videos.
- **Banks and other financial institutions:** add it to identity verification to prevent identity theft and fraud.
- **Entertainment:** verify digital likenesses to protect intellectual property.
- **Government and corporate security:** build it into security protocols to help stop cyberattacks.
- **News organisations:** verify photos and videos before publishing them.
- **Law enforcement and courts:** check video evidence during forensic analysis.

## Next steps

- Combine audio, video and text cues instead of looking at images alone.
- Try newer architectures, such as transformers and graph neural networks, for feature extraction.
- Make the model harder to fool with adversarial examples built to slip past it.

This was Team 8's project at the [NUS summer school](/experience/nus) in Singapore, a team of five.
