import 'dotenv/config';
import 'regenerator-runtime';
import mongoose from 'mongoose';
import moment from 'moment';
import { CronJob } from 'cron';
import { getRealTimeNFTs } from './controllers/nft';

try {
    mongoose.connect(process.env.MONGOURL as string).then(() => {
        try {
            console.log('server on: RealTimeNFTs');
            getRealTimeNFTs();
            const job = new CronJob(process.env.LIVE_TIME as string, () => {
                getRealTimeNFTs();
                console.log(moment().format('YYYY-MM-DD hh:mm:ss'));
            });
            job.start();
        } catch (error) {
            console.log(`RealTimeNFTs server error`, error);
        }
    });
} catch (error) {
    console.log(`RealTimeNFTs`, error);
}
