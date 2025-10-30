import 'dotenv/config';
import cors from 'cors';
import path from 'path';
import * as fs from 'fs';
import express from 'express';
import bodyParser from 'body-parser';
import connectDB from '../config/database';
import Routes from './routes';

const app = express();

connectDB();
const port = process.env.PORT || 433;
app.set('port', port);
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'https://yespace-flame.vercel.app',
      'https://space.yenft.io'
    ]
  })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.use('/api', Routes);

app.use(express.static(path.join(__dirname, '..', 'upload')));

app.use(express.static(path.join(__dirname, '../../Yespace/', 'build')));
app.get('*', (req: express.Request, res: express.Response) => {
  res.sendFile(path.join(__dirname, '../../Yespace/', 'build/index.html'));
});

const http = require('http').createServer(app);
http.listen(port);
console.log('server listening on:', port);
