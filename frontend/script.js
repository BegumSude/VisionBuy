const analyzeBtn = document.getElementById('analyzeBtn');
const fileInput = document.getElementById('imageInput');
const resultDiv = document.getElementById('results');

analyzeBtn.addEventListener('click', async () => {
  if (!fileInput.files.length) {
    alert('Lütfen önce görsel seçin!');
    return;
  }

  const file = fileInput.files[0];
  const formData = new FormData();
  formData.append('image', file);

  resultDiv.textContent = 'Analiz ediliyor...';

  try {
    const response = await fetch('http://localhost:3000/analyze-image', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    resultDiv.textContent = data.result || 'Sonuç alınamadı.';
  } catch (error) {
    resultDiv.textContent = 'Bir hata oluştu: ' + error.message;
  }
});
