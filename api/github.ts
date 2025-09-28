import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { endpoint } = req.query;

  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    let url: string;
    
    if (endpoint === 'user') {
      url = 'https://api.github.com/users/YogeshChopade43';
    } else if (endpoint === 'projects') {
      url = 'https://api.github.com/users/YogeshChopade43/repos?sort=updated&per_page=10';
    } else {
      return res.status(400).json({ message: 'Invalid endpoint' });
    }

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Portfolio-App'
      }
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    console.error('GitHub API error:', error);
    res.status(500).json({ message: 'Failed to fetch GitHub data' });
  }
}