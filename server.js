const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.post('/track-view', async (req, res) => {
  try {
    const { user_id, ad_id, watch_seconds } = req.body;
    if (!user_id || !ad_id || !watch_seconds) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (watch_seconds < 5) {
      return res.status(400).json({ error: 'Watch time too short' });
    }

    const { data, error } = await supabase.rpc('process_ad_view', {
      p_user_id: user_id,
      p_ad_id: ad_id,
      p_watch_seconds: watch_seconds
    });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({ success: true, result: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
