

import express from 'express';
import cors from 'cors';
import multer from 'multer';

const app = express();
const PORT = process.env.UPLOAD_PORT || 3002;

app.use(cors());


app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter(req, file, cb) {
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Недопустимый формат файла. Разрешены: PNG, JPEG, WebP'));
  },
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Файл не получен' });

  const { originalname, mimetype, size, buffer } = req.file;
  const base64 = buffer.toString('base64');
  const dataUrl = `data:${mimetype};base64,${base64}`;
  const mockUrl = `https://cdn.m-social.local/uploads/${Date.now()}_${originalname}`;

  return res.status(200).json({
    url: mockUrl,
    base64: dataUrl,
    filename: originalname,
    size,
    mimetype,
    savedAt: new Date().toISOString(),
  });
});

app.use('/api/upload', (err, _req, res, _next) => {
  if (err) return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Неизвестная ошибка' });
});

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'upload' }));

app.listen(PORT, () => {
  console.log(`Upload server running on http://localhost:${PORT}/api/upload`);
});
