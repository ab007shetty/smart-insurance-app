# Smart Insurance Adjudicator

This project is a web-based application that uses a large language model to adjudicate insurance claims based on policy documents. It provides a user-friendly interface for uploading policy documents, entering claim details, and receiving a clear, justified decision.

## Features

-   **Document Upload**: Users can upload multiple policy documents in PDF format.
-   **AI-Powered Adjudication**: Utilizes a powerful language model to analyze the user's query against the provided policy documents.
-   **Structured Output**: The AI returns a detailed and structured JSON object containing:
    -   Claim Status (Approved, Rejected, Pending)
    -   Key Findings
    -   Coverage Summary
    -   Financial Breakdown
    -   Next Steps
    -   Justification with source clauses.
-   **Multi-lingual Support**: The user interface can be switched between English, Hindi, and Kannada.
-   **Dark/Light Mode**: The application supports both dark and light themes for user comfort.
-   **Responsive Design**: The application is designed to work on various screen sizes.

## Tech Stack

-   **Frontend**: React.js, Vite, Tailwind CSS
-   **Language Model**: Google Gemini

## Getting Started

### Prerequisites

-   Node.js and npm (or yarn) installed on your machine.
-   A Google Gemini API key.

### Installation

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/DZ1shetty/smart-insurance-app.git
    cd smart-insurance-app
    ```

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Set up your API Key:**

    Open `src/App.jsx` and replace `""` with your Google Gemini API key:

    ```javascript
    const API_KEY = "YOUR_GEMINI_API_KEY";
    ```

4.  **Run the development server:**

    ```bash
    npm run dev
    ```

    The application will be available at `http://localhost:5173`.

### Building for Production

To create a production build, run:

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

## How It Works

1.  **Upload Documents**: The user uploads their insurance policy documents.
2.  **Enter Query**: The user describes their claim in natural language.
3.  **Adjudicate**: The application sends the user's query and the content of the policy documents to the Gemini API.
4.  **Receive Decision**: The AI processes the information and returns a structured JSON response, which is then displayed to the user in a clear and understandable format.

# Gemini AI Setup Guide

## Current Status
Your app is configured with the API key: ``

## How to Ensure "AI Connected" Status

### 1. Check the Visual Indicators
- **Navbar (top-right)**: Click the status button to test connection
- **Sidebar**: "AI Service Status" section with 🔄 Test button
- **Status Colors**:
  - 🟢 Green = Connected ✅
  - 🔴 Red = Disconnected ❌
  - 🟡 Yellow = Connecting/Testing ⏳

### 2. Automatic Connection Test
The app automatically tests the connection when it loads. Check browser console (F12) for:
- ✅ "Gemini API connection test successful"
- ❌ "Gemini API connection test failed"

### 3. Manual Testing
1. Click the status indicator in the navbar
2. Or click "🔄 Test" button in sidebar
3. Watch the status change from 🟡 (testing) to 🟢/🔴 (result)

### 4. Troubleshooting

#### If Status Shows "🔴 AI Disconnected":

**Check API Key:**
```javascript
// In App.jsx, line ~1007
const API_KEY = "AIzaSyBtah4Dtc9SGp37qkPv8tp6X72NX5j0Fss";
```

**Common Issues:**
1. **Invalid API Key**: Get a new key from Google AI Studio
2. **Network Issues**: Check internet connection
3. **API Quota**: Check if you've exceeded free tier limits
4. **CORS Issues**: Should work in development mode

**Check Browser Console:**
1. Press F12 to open Developer Tools
2. Go to Console tab
3. Look for error messages when testing connection

#### If Status Shows "🟡 AI Connecting...":
- Wait a few seconds for the test to complete
- If stuck, click the test button manually

### 5. API Key Setup (if needed)

**Get a Gemini API Key:**
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Replace the key in `App.jsx`

**Update API Key:**
```javascript
// Line ~1007 in App.jsx
const API_KEY = "YOUR_NEW_API_KEY_HERE";
```

### 6. Testing Different Features

Once connected (🟢), test these features:
1. **Upload documents** → Step 1
2. **Use "Write It For Me"** → Step 2 
3. **Get insurance decision** → Step 2
4. **Request simple explanation** → Step 3

### 7. Debug Information

**Console Logs to Look For:**
- "✅ Gemini API key is configured."
- "🔄 API call attempt 1/3"
- "📡 Making explanation generation to: [URL]"
- "✅ explanation generation result: [response]"

**Error Messages:**
- "API Error: 401" = Invalid API key
- "API Error: 429" = Rate limit exceeded
- "API Error: 403" = Permission denied
- Network errors = Internet connectivity issues

## Current Features

✅ **Retry Mechanism**: Automatically retries failed calls 3 times
✅ **Error Handling**: Detailed error messages for different issues  
✅ **Connection Status**: Real-time visual indicators
✅ **Manual Testing**: Click-to-test buttons
✅ **Debug Logging**: Comprehensive console output


## License

This project is licensed under the MIT License.
