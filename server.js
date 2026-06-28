import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Proxy endpoint for Wayback Machine
app.post('/api/save', async (req, res) => {
  const { url, accessKey, secretKey } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    const waybackUrl = `https://web.archive.org/save/${url}`;
    
    const fetchOptions = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `url=${encodeURIComponent(url)}`
    };

    if (accessKey && secretKey) {
      fetchOptions.headers['Authorization'] = `LOW ${accessKey}:${secretKey}`;
      fetchOptions.headers['Accept'] = 'application/json';
    }

    const response = await fetch(waybackUrl, fetchOptions);

    if (response.ok) {
      // Return success with the URL to the archived version
      res.json({
        success: true,
        archivedUrl: `https://web.archive.org/web/*/${url}`,
        message: 'Successfully requested archive.'
      });
    } else {
      res.status(response.status).json({
        success: false,
        error: `Failed to save page. Status: ${response.status}`,
      });
    }
  } catch (error) {
    console.error('Error proxying to Wayback Machine:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error while saving to Wayback Machine',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});
