An AI-powered Chrome extension that helps you organize your browser tabs using the Gemini API.

## Features

*   **AI-Powered Grouping:** Automatically groups your tabs into logical categories.
*   **Organization Preview:** Review the AI's proposed plan before applying changes.
*   **Custom Prompts:** Customize the AI's behavior with your own prompts.
*   **API Key Management:** Securely manage your Gemini API key in the options page.

## How to Build

1.  **Navigate to the project directory:**
    ```bash
    cd organizer
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Build the extension:**
    ```bash
    npm run build
    ```
    This will create a `dist` folder containing the build files.

## How to Run (Load in Chrome)

1.  **Open Chrome Extensions Page:**
    *   Open Google Chrome.
    *   Type `chrome://extensions` in the address bar and press Enter.
2.  **Enable Developer Mode:**
    *   In the top-right corner, toggle on "Developer mode".
3.  **Load Unpacked Extension:**
    *   Click the "Load unpacked" button.
    *   Navigate to the `organizer` project directory, then select the `dist` folder.
4.  **Set API Key:**
    *   Right-click on the "Organizer AI" extension icon in your Chrome toolbar.
    *   Select "Options".
    *   Enter your Gemini API key and save it.

## Author

Nadji Abidi
