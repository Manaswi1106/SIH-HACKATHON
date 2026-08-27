# SIH-HACKATHON
# SignBridge AI

## Breaking Communication Barriers with AI

**SignBridge AI** is an AI-powered Indian Sign Language (ISL) interpretation platform designed to bridge the communication gap between people who use sign language and people who do not.

It combines AI, gesture recognition, accessibility, and real-time interpretation to create a more inclusive communication experience.

---

## Features

### Live ISL Interpreter

Real-time interpretation of supported Indian Sign Language gestures.

### AI-Powered Gesture Recognition

Uses AI and machine learning techniques to recognize hand gestures and identify corresponding signs.

### Learn Indian Sign Language

Interactive learning resources to help users understand and practice ISL.

### Gesture Recognition

Detects supported hand gestures and maps them to corresponding ISL signs.

### Translation Support

Converts recognized signs into understandable text for easier communication.

### Analytics Dashboard

Provides useful information about interpretation and user activity.

### History & Transcripts

Allows users to access previous interpretation results and transcripts.

### Emergency Mode

Provides quick access to important emergency-related functionality.

### Accessibility Settings

Accessibility-focused controls designed to make the platform easier to use.

### Custom Gesture Trainer

Allows users to work with and train additional custom gestures.

---

## Project Structure

```text
SIH-HACKATHON/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── package.json
│   ├── vite.config.ts
│   └── index.html
│
├── .gitignore
└── README.md
```

> The `training/` folder and large trained model files are maintained separately and are not included in this GitHub repository.

---

## Technologies Used

### Frontend

* React
* TypeScript
* Vite
* HTML
* CSS
* JavaScript

### AI and Machine Learning

* Python
* Machine Learning
* Hand Gesture Recognition
* Landmark-Based Feature Processing
* TensorFlow-based model components

### Development Tools

* Git
* GitHub
* Visual Studio Code
* npm / Bun

---

## System Workflow

```text
Camera / User Input
        |
        v
Hand Gesture Detection
        |
        v
Landmark / Feature Extraction
        |
        v
Gesture Recognition
        |
        v
ISL Sign Classification
        |
        v
Text / Translation Output
        |
        v
User Interface
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

* Node.js
* npm or Bun
* Git

### Clone the Repository

```bash
git clone https://github.com/Manaswi1106/SIH-HACKATHON.git
```

Enter the project directory:

```bash
cd SIH-HACKATHON
```

### Install Dependencies

Move into the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

### Run the Application

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

---

## Environment Variables

If environment variables are required, create a `.env` file inside the `frontend` directory using the provided example:

```bash
cp .env.example .env
```

Then configure the required values.

> Do not upload API keys, passwords, tokens, or other sensitive credentials to GitHub.

---

## Project Objective

The main objective of **SignBridge AI** is to use artificial intelligence to make Indian Sign Language communication more accessible, convenient, and inclusive.

The project aims to:

* Support Indian Sign Language communication
* Apply AI-based gesture recognition
* Improve accessibility
* Assist communication between sign-language users and non-signers
* Contribute toward a more inclusive digital environment

---

## Future Enhancements

Future versions can include:

* Larger ISL vocabulary
* Improved real-time recognition
* Sentence-level sign interpretation
* Voice output for recognized signs
* Support for additional Indian languages
* Advanced custom gesture training
* Mobile application support
* Offline AI inference
* Improved recognition accuracy
* Larger and more diverse training datasets

---

## Why SignBridge AI?

Communication should be accessible to everyone.

SignBridge AI aims to use modern AI technologies to reduce communication barriers and provide an accessible platform for Indian Sign Language interpretation and learning.

**SignBridge AI — Bridging Communication Through AI.**

---

## Project Information

**Project:** SignBridge AI
**Domain:** Artificial Intelligence and Machine Learning
**Focus:** Indian Sign Language
**Goal:** Accessible and inclusive communication

---

## License

This project is intended for educational and hackathon purposes.

---

## Repository

GitHub Repository:

https://github.com/Manaswi1106/SIH-HACKATHON.git
