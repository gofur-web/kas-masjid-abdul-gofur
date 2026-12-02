export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Metode tidak diizinkan.'
    });
  }

  const scriptUrl = process.env.GAS_WEB_APP_URL;

  if (!scriptUrl) {
    return res.status(500).json({
      success: false,
      message: 'GAS_WEB_APP_URL belum diatur di Vercel.'
    });
  }

  try {
    const body = req.body || {};

    const aksiDiizinkan = [
      'loginAdminUtama',
      'tambahMasjid',
      'tesKoneksi'
    ];

    if (!aksiDiizinkan.includes(body.action)) {
      return res.status(400).json({
        success: false,
        message: 'Aksi tidak diizinkan.'
      });
    }

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(body),
      redirect: 'follow'
    });

    const hasilText = await response.text();

    let hasil;

    try {
      hasil = JSON.parse(hasilText);
    } catch (error) {
      throw new Error('Respons Google Apps Script bukan JSON.');
    }

    return res.status(200).json(hasil);

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
}
