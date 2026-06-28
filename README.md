# Wayback Archiver

**🌟 [Live Demo](https://gleeful-fudge-162541.netlify.app/)**

A modern, fast, and sleek web application to bulk-archive URLs to the Internet Archive's Wayback Machine. Built with React, Vite, and an Express proxy to seamlessly bypass browser CORS limitations, with native support for functioning as a standalone Chrome Extension.

## Features
- **Bulk Archiving**: Paste multiple URLs at once.
- **Premium Aesthetics**: A crisp, light-theme interface built with modern CSS and Apple's native San Francisco typography.
- **Live Status Tracking**: View real-time archiving progress (Pending, Success, Failed) for each URL.
- **Archive.org Authentication**: Supply your S3 Access and Secret Keys to unlock higher API rate limits.
- **CSV Export**: Instantly export a report of your archiving session with one click.
- **Browser Extension Ready**: Can be built and installed directly into Chrome as a standalone extension, natively bypassing CORS.

## Project Structure
- `src/` - React frontend powered by Vite.
- `server.js` - Express backend proxy server.
- `public/manifest.json` - Browser extension configuration.

## Getting Started (Local Web Version)

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1. Clone or download the repository.
2. Install the required dependencies:
   ```bash
   npm install
   ```

### Running the Application
To run both the React frontend and the Express backend concurrently:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`. 
The frontend will automatically proxy `/api` requests to the local Express server running on port `3001`.

## Building as a Browser Extension

You can package this application to run entirely inside your browser without needing the Node.js backend. As an extension, the app natively routes traffic directly to `web.archive.org`.

1. Run the build command to generate the static files:
   ```bash
   npm run build
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the `dist/` directory generated from the build step.
5. The Wayback Archiver is now installed and available in your browser toolbar!

## Authentication (Optional)
To avoid rate limits when bulk-archiving:
1. Obtain your S3 Access Key and Secret Key from your [Archive.org Account Settings](https://archive.org/account/s3.php).
2. Open the Wayback Archiver and click "Authentication Settings (Optional)".
3. Enter your keys. They will be securely saved in your browser's local storage and appended to every archive request.

## License
MIT License
