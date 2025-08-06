require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json());

// Görseli almak için multer yapılandırması
const upload = multer({ dest: 'uploads/' });

app.post('/analyze-image', upload.single('image'), async (req, res) => {
  try {
    const imagePath = req.file.path;
    const imageBuffer = fs.readFileSync(imagePath);

    // Data URI formatında base64 string oluştur
    const base64Image = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;

    const payload = {
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: req.file.mimetype,
                data: base64Image,
              },
            },
            {
              text: "Bu görselde neler var detaylı açıkla. (Türkçe olarak)",
            },
          ],
        },
      ],
    };

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent?key=${apiKey}`,
      payload,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Geçici dosyayı sil
    fs.unlinkSync(imagePath);

    // API yanıtından açıklamayı al, varsa gönder
    const resultText = response.data?.candidates?.[0]?.content?.parts?.[0] || 'Sonuç alınamadı.';
    res.json({ result: resultText });

  } catch (error) {
    console.error('Hata:', error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data || 'Görsel analiz edilemedi.' });
  }
});

app.listen(port, () => {
  console.log(`Sunucu çalışıyor http://localhost:${port}`);
});
