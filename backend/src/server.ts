import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { startWeatherCollector } from './jobs/weatherCollector.js';
import { env } from './config/env.js';


console.log('🚀 adminRoutes.ts está a ser executado!');
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

startWeatherCollector();

const PORT = env.PORT;
app.listen(PORT, () => {

});